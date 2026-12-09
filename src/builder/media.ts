import "server-only";
import { randomBytes } from "node:crypto";
import { mkdir, readFile, rename, writeFile } from "node:fs/promises";
import path from "node:path";
import sharp, { type OutputInfo } from "sharp";
import { dataDir, database } from "@/db/database";
import { now } from "@/db/transaction";
import type { DraftPhoto, SiteDraft } from "./draft";

/*
 * Photos the couple uploads in the builder. Each is made upright, scaled to
 * at most 2400 pixels on its longest side and saved as a JPEG in sRGB with
 * every bit of metadata removed: no GPS location, camera details or the
 * original file name. Files live in .data/uploads/<site id>/<photo id>.jpg
 * and are served by src/app/media/[site]/[file]/route.ts.
 */

export const uploadsDir = path.join(dataDir, "uploads");

/** Phones save large photos; the browser shrinks them first, so this is only a backstop. */
export const MAX_UPLOAD_BYTES = 25 * 1024 * 1024;
const LONGEST_EDGE = 2400;
/** Smaller than this, a photo looks soft even on a phone. */
const MIN_SHORT_EDGE = 400;
/** Generous for one site's hero and 30-photo gallery, with replacements. */
const MAX_PHOTOS_PER_SITE = 150;
const ACCEPTED_FORMATS = new Set(["jpeg", "png", "webp", "heif", "tiff"]);

export const SITE_ID_PATTERN = /^site_[A-Za-z0-9_-]{12}$/;
export const MEDIA_ID_PATTERN = /^[a-f0-9]{16}$/;

export const mediaSrc = (siteId: string, mediaId: string) =>
  `/media/${siteId}/${mediaId}.jpg`;
const mediaFile = (siteId: string, mediaId: string) =>
  path.join(uploadsDir, siteId, `${mediaId}.jpg`);

export type UploadResult =
  { ok: true; photo: DraftPhoto } | { ok: false; status: number; error: string };

/** Process an uploaded image and keep it for this site. Not yet part of the draft. */
export async function saveUpload(
  siteId: string,
  input: Uint8Array,
): Promise<UploadResult> {
  const { count } = database()
    .prepare("SELECT count(*) AS count FROM media WHERE site_id = ?")
    .get(siteId) as { count: number };
  if (count >= MAX_PHOTOS_PER_SITE) {
    return {
      ok: false,
      status: 409,
      error: "This website has reached its limit of uploaded photos.",
    };
  }

  let output: { data: Buffer; info: OutputInfo };
  try {
    const image = sharp(input, { failOn: "error", limitInputPixels: 100_000_000 });
    const { format } = await image.metadata();
    if (!format || !ACCEPTED_FORMATS.has(format)) {
      return {
        ok: false,
        status: 415,
        error: "This file isn't a photo we can use. Choose a JPEG, PNG or WebP photo.",
      };
    }
    output = await image
      .autoOrient()
      .resize({
        width: LONGEST_EDGE,
        height: LONGEST_EDGE,
        fit: "inside",
        withoutEnlargement: true,
      })
      .jpeg({ quality: 82, mozjpeg: true })
      .toBuffer({ resolveWithObject: true });
  } catch {
    return {
      ok: false,
      status: 422,
      error: "We couldn't read this photo. Try saving it as a JPEG and adding it again.",
    };
  }

  const { data, info } = output;
  if (Math.min(info.width, info.height) < MIN_SHORT_EDGE) {
    return {
      ok: false,
      status: 422,
      error:
        "This photo is too small to look good. Choose one at least 1200 pixels wide.",
    };
  }

  const id = randomBytes(8).toString("hex");
  const file = mediaFile(siteId, id);
  await mkdir(path.dirname(file), { recursive: true });
  // Write then rename, so a half-written file is never served.
  await writeFile(`${file}.part`, data);
  await rename(`${file}.part`, file);
  database()
    .prepare(
      `INSERT INTO media (id, site_id, width, height, bytes, created_at)
       VALUES (?, ?, ?, ?, ?, ?)`,
    )
    .run(id, siteId, info.width, info.height, data.length, now());

  return {
    ok: true,
    photo: {
      id,
      src: mediaSrc(siteId, id),
      width: info.width,
      height: info.height,
      alt: "",
      caption: "",
      focalPoint: { x: 50, y: 50 },
    },
  };
}

/**
 * Check that every photo in a draft was uploaded to this site, taking each
 * one's file and size from the upload. Null if any photo is unknown.
 */
export function resolvePhotos(
  siteId: string,
  photos: SiteDraft["photos"],
): SiteDraft["photos"] | null {
  const ids = [
    ...(photos.hero ? [photos.hero.id] : []),
    ...photos.gallery.map((p) => p.id),
  ];
  const rows = database()
    .prepare(
      `SELECT id, width, height FROM media
       WHERE site_id = ? AND id IN (SELECT value FROM json_each(?))`,
    )
    .all(siteId, JSON.stringify(ids)) as { id: string; width: number; height: number }[];
  const known = new Map(rows.map((row) => [row.id, row]));

  const resolve = (photo: DraftPhoto): DraftPhoto | null => {
    const row = known.get(photo.id);
    return row
      ? { ...photo, src: mediaSrc(siteId, row.id), width: row.width, height: row.height }
      : null;
  };

  const hero = photos.hero ? resolve(photos.hero) : null;
  if (photos.hero && !hero) return null;
  const seen = new Set<string>();
  const gallery: DraftPhoto[] = [];
  for (const photo of photos.gallery) {
    const resolved = resolve(photo);
    if (!resolved) return null;
    if (!seen.has(resolved.id)) gallery.push(resolved);
    seen.add(resolved.id);
  }
  return { hero, gallery };
}

/** An uploaded photo's file, or null if there is no such photo. */
export async function readMedia(siteId: string, mediaId: string) {
  if (!SITE_ID_PATTERN.test(siteId) || !MEDIA_ID_PATTERN.test(mediaId)) return null;
  const row = database()
    .prepare("SELECT 1 FROM media WHERE site_id = ? AND id = ?")
    .get(siteId, mediaId);
  if (!row) return null;
  try {
    return await readFile(mediaFile(siteId, mediaId));
  } catch {
    return null;
  }
}
