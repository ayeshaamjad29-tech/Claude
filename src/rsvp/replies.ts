import "server-only";
import { io } from "next/cache";
import { database } from "@/db/database";
import { now } from "@/db/transaction";
import type { RsvpReply, StoredReply } from "./types";

/**
 * RSVP replies. Every reply a household sends is kept, so the couple can see
 * when answers changed; the latest one is the household's current answer.
 */

export function saveReply(siteId: string, code: string, reply: RsvpReply): StoredReply {
  const submittedAt = now();
  database()
    .prepare(
      "INSERT INTO rsvp_replies (site_id, code, reply, submitted_at) VALUES (?, ?, ?, ?)",
    )
    .run(siteId, code, JSON.stringify(reply), submittedAt);
  return { ...reply, submittedAt };
}

/** The household's current reply, or null if they haven't replied. */
export async function latestReply(
  siteId: string,
  code: string,
): Promise<StoredReply | null> {
  await io();
  const row = database()
    .prepare(
      "SELECT reply, submitted_at FROM rsvp_replies WHERE site_id = ? AND code = ? ORDER BY id DESC LIMIT 1",
    )
    .get(siteId, code) as { reply: string; submitted_at: string } | undefined;
  return row
    ? { ...(JSON.parse(row.reply) as RsvpReply), submittedAt: row.submitted_at }
    : null;
}

/** Every household's current reply for one site, for the couple's own use. */
export async function currentReplies(
  siteId: string,
): Promise<{ code: string; reply: StoredReply; replies: number }[]> {
  await io();
  const rows = database()
    .prepare(
      `SELECT code, reply, submitted_at, total FROM (
         SELECT code, reply, submitted_at,
           COUNT(*) OVER (PARTITION BY code) AS total,
           ROW_NUMBER() OVER (PARTITION BY code ORDER BY id DESC) AS position
         FROM rsvp_replies WHERE site_id = ?
       ) WHERE position = 1 ORDER BY submitted_at`,
    )
    .all(siteId) as {
    code: string;
    reply: string;
    submitted_at: string;
    total: number;
  }[];
  return rows.map((row) => ({
    code: row.code,
    reply: { ...(JSON.parse(row.reply) as RsvpReply), submittedAt: row.submitted_at },
    replies: row.total,
  }));
}
