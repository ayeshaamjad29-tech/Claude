import "server-only";
import { createHash } from "node:crypto";
import { headers } from "next/headers";
import { database } from "@/db/database";

/**
 * Slows down anyone guessing invitation codes. After MAX_FAILED tries that
 * match no invitation within WINDOW, a client must wait before trying again.
 * With 887 million possible codes, that makes guessing a real one hopeless,
 * while a guest who mistypes a few times is never held up.
 *
 * A client is a hash of its network address and the wedding, so the raw
 * address is never stored and a lock on one wedding doesn't affect another.
 */
export const MAX_FAILED = 10;
export const WINDOW_MS = 15 * 60_000;

/**
 * The client's address as reported by the nearest proxy: the last entry of
 * X-Forwarded-For. `next start` fills it in from the connection when it is
 * missing. Once hosted, the hosting platform's proxy must set or append it,
 * or a client could choose its own address.
 */
export async function clientKey(siteSlug: string) {
  const forwarded = (await headers()).get("x-forwarded-for") ?? "";
  const address = forwarded.split(",").at(-1)?.trim() || "unknown";
  return createHash("sha256")
    .update(`${siteSlug}\n${address}`)
    .digest("hex")
    .slice(0, 32);
}

/** How long the client must wait before trying another code, or 0. */
export function lockedForMs(client: string, at = Date.now()): number {
  const rows = database()
    .prepare(
      "SELECT attempted_at FROM code_attempts WHERE client = ? AND attempted_at > ? ORDER BY attempted_at DESC LIMIT ?",
    )
    .all(client, at - WINDOW_MS, MAX_FAILED) as { attempted_at: number }[];
  if (rows.length < MAX_FAILED) return 0;
  // Locked until the oldest of the last MAX_FAILED tries leaves the window.
  return rows[rows.length - 1].attempted_at + WINDOW_MS - at;
}

export function recordFailedAttempt(client: string, at = Date.now()) {
  const db = database();
  db.prepare("INSERT INTO code_attempts (client, attempted_at) VALUES (?, ?)").run(
    client,
    at,
  );
  // Forget tries that can no longer count, so the table stays small.
  db.prepare("DELETE FROM code_attempts WHERE attempted_at <= ?").run(at - WINDOW_MS);
}
