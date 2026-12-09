import "server-only";
import { cacheLife, cacheTag } from "next/cache";
import { z } from "zod";
import { database } from "@/db/database";
import { weddingSiteSchema, type WeddingSite } from "./schema";

/**
 * Where published wedding content comes from: the `published` document of
 * each site in the database. Sample weddings are copied in from
 * src/content/samples when the app starts (see src/db/seed.ts); customers'
 * sites will arrive there when they publish from the builder.
 *
 * Reads are cached, so wedding pages stay static and fast. Anything that
 * changes a published site must call updateTag(siteCacheTag(slug)) and
 * updateTag(SITES_CACHE_TAG) so the next visit sees the change.
 */
export const SITES_CACHE_TAG = "sites";
export const siteCacheTag = (slug: string) => `site:${slug}`;

function parse(json: string): WeddingSite {
  const input: unknown = JSON.parse(json);
  const result = weddingSiteSchema.safeParse(input);
  if (!result.success) {
    const slug = (input as { slug?: unknown })?.slug;
    throw new Error(
      `Wedding content "${String(slug)}" is invalid:\n${z.prettifyError(result.error)}`,
    );
  }
  return result.data;
}

/** The published site at this address, or null. */
export async function getWeddingSite(slug: string): Promise<WeddingSite | null> {
  "use cache";
  cacheLife("max");
  cacheTag(siteCacheTag(slug));
  const row = database()
    .prepare("SELECT published FROM sites WHERE slug = ? AND published IS NOT NULL")
    .get(slug) as { published: string } | undefined;
  return row ? parse(row.published) : null;
}

/** Every published site, oldest first. */
export async function listWeddingSites(): Promise<WeddingSite[]> {
  "use cache";
  cacheLife("max");
  cacheTag(SITES_CACHE_TAG);
  const rows = database()
    .prepare("SELECT published FROM sites WHERE published IS NOT NULL ORDER BY rowid")
    .all() as { published: string }[];
  return rows.map((row) => parse(row.published));
}

/** The fictional sample weddings, for the development home page. */
export async function listSampleSites(): Promise<WeddingSite[]> {
  "use cache";
  cacheLife("max");
  cacheTag(SITES_CACHE_TAG);
  const rows = database()
    .prepare(
      "SELECT published FROM sites WHERE source = 'sample' AND published IS NOT NULL ORDER BY rowid",
    )
    .all() as { published: string }[];
  return rows.map((row) => parse(row.published));
}
