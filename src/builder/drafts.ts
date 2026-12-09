import "server-only";
import { io } from "next/cache";
import { database } from "@/db/database";
import { SECRET_KEY_PATTERN, hashKey, newId, newSecretKey } from "@/db/keys";
import { now, transaction } from "@/db/transaction";
import {
  draftSectionSchemas,
  newDraft,
  siteDraftSchema,
  type DraftSection,
  type SiteDraft,
} from "./draft";
import { resolvePhotos } from "./media";
import { previewKeyFor } from "./preview-links";

/**
 * Builder drafts in the database. A draft is a site row with `source =
 * 'builder'`; the couple reaches it through a secret edit link, so there is
 * no account yet. The link's key is never stored, only its hash.
 */

export interface LoadedDraft {
  siteId: string;
  draft: SiteDraft;
  updatedAt: string;
  /** The key of the family preview link, or null while there is none. */
  previewKey: string | null;
}

interface DraftRow {
  id: string;
  draft: string;
  updated_at: string;
  preview_key_hash: string | null;
  preview_version: number;
}

function parseDraft(json: string): SiteDraft {
  // Fill any section added since the draft was saved with its starting value.
  const stored = JSON.parse(json) as Partial<SiteDraft>;
  return siteDraftSchema.parse({ ...newDraft(), ...stored });
}

/** Start a new draft. Returns the secret key for the couple's edit link. */
export function createDraft(): { key: string; siteId: string } {
  const key = newSecretKey();
  const siteId = `site_${newId()}`;
  const timestamp = now();
  database()
    .prepare(
      `INSERT INTO sites (id, source, draft, edit_key_hash, created_at, updated_at)
       VALUES (?, 'builder', ?, ?, ?, ?)`,
    )
    .run(siteId, JSON.stringify(newDraft()), hashKey(key), timestamp, timestamp);
  return { key, siteId };
}

/** The draft an edit link opens, or null for a link that doesn't match one. */
export async function getDraftByKey(key: string): Promise<LoadedDraft | null> {
  await io();
  if (!SECRET_KEY_PATTERN.test(key)) return null;
  const row = database()
    .prepare(
      `SELECT id, draft, updated_at, preview_key_hash, preview_version
       FROM sites WHERE edit_key_hash = ? AND draft IS NOT NULL`,
    )
    .get(hashKey(key)) as DraftRow | undefined;
  if (!row) return null;
  const previewKey = previewKeyFor(key, row.preview_version);
  return {
    siteId: row.id,
    draft: parseDraft(row.draft),
    updatedAt: row.updated_at,
    previewKey: row.preview_key_hash === hashKey(previewKey) ? previewKey : null,
  };
}

/** The id of the site an edit link opens, or null. For requests that don't need the draft. */
export function findDraftSite(key: string): string | null {
  if (!SECRET_KEY_PATTERN.test(key)) return null;
  const row = database()
    .prepare("SELECT id FROM sites WHERE edit_key_hash = ? AND draft IS NOT NULL")
    .get(hashKey(key)) as { id: string } | undefined;
  return row?.id ?? null;
}

/** The draft a family preview link opens, or null if the link is unknown or turned off. */
export async function getDraftByPreviewKey(
  previewKey: string,
): Promise<Omit<LoadedDraft, "previewKey"> | null> {
  await io();
  if (!SECRET_KEY_PATTERN.test(previewKey)) return null;
  const row = database()
    .prepare(
      "SELECT id, draft, updated_at FROM sites WHERE preview_key_hash = ? AND draft IS NOT NULL",
    )
    .get(hashKey(previewKey)) as Omit<DraftRow, "preview_key_hash"> | undefined;
  if (!row) return null;
  return { siteId: row.id, draft: parseDraft(row.draft), updatedAt: row.updated_at };
}

export type SaveOutcome =
  { ok: true; savedAt: string } | { ok: false; reason: "no-draft" | "unknown-photo" };

/**
 * Replace one section of a draft. The value must already be validated
 * against its section schema. Photos must be ones uploaded to this website;
 * their file, width and height are taken from the upload, never the browser.
 */
export function saveDraftSection<S extends DraftSection>(
  key: string,
  section: S,
  value: SiteDraft[S],
): SaveOutcome {
  if (!SECRET_KEY_PATTERN.test(key)) return { ok: false, reason: "no-draft" };
  const db = database();
  return transaction(db, () => {
    const row = db
      .prepare(
        "SELECT id, draft FROM sites WHERE edit_key_hash = ? AND draft IS NOT NULL",
      )
      .get(hashKey(key)) as { id: string; draft: string } | undefined;
    if (!row) return { ok: false, reason: "no-draft" } as const;
    let sectionValue: SiteDraft[DraftSection] = draftSectionSchemas[section].parse(value);
    if (section === "photos") {
      const photos = resolvePhotos(row.id, sectionValue as SiteDraft["photos"]);
      if (!photos) return { ok: false, reason: "unknown-photo" } as const;
      sectionValue = photos;
    }
    const updated = { ...parseDraft(row.draft), [section]: sectionValue };
    const timestamp = now();
    db.prepare("UPDATE sites SET draft = ?, updated_at = ? WHERE id = ?").run(
      JSON.stringify(updated),
      timestamp,
      row.id,
    );
    return { ok: true, savedAt: timestamp } as const;
  });
}
