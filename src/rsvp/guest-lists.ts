import "server-only";
import { cacheLife, cacheTag, io } from "next/cache";
import { getWeddingSite } from "@/content/repository";
import { database } from "@/db/database";
import type { GuestList, Invitation } from "./schema";

/**
 * Guest lists, read from the database. Like the content repository, only this
 * module changes if guest lists move to a hosted database.
 */

interface InvitationRow {
  code: string;
  household: string;
  side: Invitation["side"];
  max_guests: number | null;
  event_ids: string;
}

const toInvitation = (row: InvitationRow, defaultMaxGuests: number): Invitation => ({
  code: row.code,
  household: row.household,
  side: row.side,
  maxGuests: row.max_guests ?? defaultMaxGuests,
  eventIds: JSON.parse(row.event_ids) as string[],
});

export const guestListCacheTag = (siteSlug: string) => `guest-list:${siteSlug}`;

/** One household's invitation, with the site it belongs to, or null. Never cached. */
export async function findInvitation(
  siteSlug: string,
  code: string,
): Promise<{ siteId: string; invitation: Invitation } | null> {
  await io();
  const site = await getWeddingSite(siteSlug);
  if (!site) return null;
  const row = database()
    .prepare(
      "SELECT code, household, side, max_guests, event_ids FROM invitations WHERE site_id = ? AND code = ?",
    )
    .get(site.id, code) as InvitationRow | undefined;
  if (!row) return null;
  return { siteId: site.id, invitation: toInvitation(row, site.rsvp.maxGuestsPerInvite) };
}

/** A site's whole guest list, or null when the site doesn't exist. Server use only. */
export async function getGuestList(siteSlug: string): Promise<GuestList | null> {
  "use cache";
  cacheLife("max");
  cacheTag(guestListCacheTag(siteSlug));
  const site = await getWeddingSite(siteSlug);
  if (!site) return null;
  const rows = database()
    .prepare(
      "SELECT code, household, side, max_guests, event_ids FROM invitations WHERE site_id = ? ORDER BY rowid",
    )
    .all(site.id) as unknown as InvitationRow[];
  return {
    siteSlug,
    invitations: rows.map((row) => toInvitation(row, site.rsvp.maxGuestsPerInvite)),
  };
}
