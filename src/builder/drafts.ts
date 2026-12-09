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

/**
 * Builder drafts in the database. A draft is a site row with `source =
 * 'builder'`; the couple reaches it through a secret edit link, so there is
 * no account yet. The link's key is never stored, only its hash.
 */

export interface LoadedDraft {
  siteId: string;
  draft: SiteDraft;
  updatedAt: string;
  hasPreviewLink: boolean;
}

interface DraftRow {
  id: string;
  draft: string;
  updated_at: string;
  preview_key_hash: string | null;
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
      "SELECT id, draft, updated_at, preview_key_hash FROM sites WHERE edit_key_hash = ? AND draft IS NOT NULL",
    )
    .get(hashKey(key)) as DraftRow | undefined;
  if (!row) return null;
  return {
    siteId: row.id,
    draft: parseDraft(row.draft),
    updatedAt: row.updated_at,
    hasPreviewLink: row.preview_key_hash !== null,
  };
}

/**
 * Replace one section of a draft. The value must already be validated
 * against its section schema. Returns the new update time, or null when the
 * key matches no draft.
 */
export function saveDraftSection<S extends DraftSection>(
  key: string,
  section: S,
  value: SiteDraft[S],
): string | null {
  if (!SECRET_KEY_PATTERN.test(key)) return null;
  const db = database();
  return transaction(db, () => {
    const row = db
      .prepare(
        "SELECT id, draft FROM sites WHERE edit_key_hash = ? AND draft IS NOT NULL",
      )
      .get(hashKey(key)) as { id: string; draft: string } | undefined;
    if (!row) return null;
    const draft = parseDraft(row.draft);
    const updated = { ...draft, [section]: draftSectionSchemas[section].parse(value) };
    const timestamp = now();
    db.prepare("UPDATE sites SET draft = ?, updated_at = ? WHERE id = ?").run(
      JSON.stringify(updated),
      timestamp,
      row.id,
    );
    return timestamp;
  });
}
