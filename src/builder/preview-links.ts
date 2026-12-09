import "server-only";
import { createHmac } from "node:crypto";
import { database } from "@/db/database";
import { SECRET_KEY_PATTERN, hashKey } from "@/db/keys";
import { transaction } from "@/db/transaction";

/*
 * Family preview links: a read-only link to the draft, to share before the
 * site is published. The link's key is derived from the couple's edit key
 * and a version number, so the builder can always show the current link
 * without the database storing it; only its hash is stored, as for edit
 * links. Making a new link raises the version, which retires the old one.
 */

/** The preview key for an edit key at a version: 22 URL-safe characters, like an edit key. */
export function previewKeyFor(editKey: string, version: number) {
  return createHmac("sha256", editKey)
    .update(`shaadiverse:family-preview:${version}`)
    .digest("base64url")
    .slice(0, 22);
}

/** Make a new preview link, turning off any earlier one. Null if the edit key matches no draft. */
export function createPreviewLink(editKey: string): string | null {
  if (!SECRET_KEY_PATTERN.test(editKey)) return null;
  const db = database();
  return transaction(db, () => {
    const row = db
      .prepare(
        "SELECT id, preview_version FROM sites WHERE edit_key_hash = ? AND draft IS NOT NULL",
      )
      .get(hashKey(editKey)) as { id: string; preview_version: number } | undefined;
    if (!row) return null;
    const version = row.preview_version + 1;
    const previewKey = previewKeyFor(editKey, version);
    db.prepare(
      "UPDATE sites SET preview_key_hash = ?, preview_version = ? WHERE id = ?",
    ).run(hashKey(previewKey), version, row.id);
    return previewKey;
  });
}

/** Turn the preview link off. Returns false if the edit key matches no draft. */
export function turnOffPreviewLink(editKey: string): boolean {
  if (!SECRET_KEY_PATTERN.test(editKey)) return false;
  const { changes } = database()
    .prepare(
      "UPDATE sites SET preview_key_hash = NULL WHERE edit_key_hash = ? AND draft IS NOT NULL",
    )
    .run(hashKey(editKey));
  return Number(changes) > 0;
}
