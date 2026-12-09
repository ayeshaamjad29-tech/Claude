import "server-only";
import { createHash } from "node:crypto";
import type { DatabaseSync } from "node:sqlite";
import { z } from "zod";
import { mahnoorAndHamza } from "@/content/samples/mahnoor-and-hamza";
import { zaraAndRayan } from "@/content/samples/zara-and-rayan";
import { weddingSiteSchema, type WeddingSiteInput } from "@/content/schema";
import { mahnoorAndHamzaGuests } from "@/rsvp/samples/mahnoor-and-hamza";
import { zaraAndRayanGuests } from "@/rsvp/samples/zara-and-rayan";
import { guestListSchema, type GuestListInput } from "@/rsvp/schema";
import { now, transaction } from "./transaction";

/**
 * The fictional sample weddings and their guest lists live in code
 * (src/content/samples, src/rsvp/samples) so they can be reviewed and edited
 * like any other file. Each time the app starts they are copied into the
 * database, replacing the previous copy. Replies guests sent to the samples
 * are kept, unless their invitation was removed from the file.
 */
const sampleSites: readonly WeddingSiteInput[] = [zaraAndRayan, mahnoorAndHamza];
const sampleGuestLists: readonly GuestListInput[] = [
  zaraAndRayanGuests,
  mahnoorAndHamzaGuests,
];

/** Changes whenever a sample file changes, so development can copy them in again. */
export const samplesVersion = createHash("sha256")
  .update(JSON.stringify([sampleSites, sampleGuestLists]))
  .digest("hex");

export function seedSamples(db: DatabaseSync) {
  const sites = sampleSites.map((input) => {
    const result = weddingSiteSchema.safeParse(input);
    if (!result.success) {
      throw new Error(
        `Sample wedding "${input.slug}" is invalid:\n${z.prettifyError(result.error)}`,
      );
    }
    return { input, site: result.data };
  });

  const lists = sampleGuestLists.map((input) => {
    const result = guestListSchema.safeParse(input);
    if (!result.success) {
      throw new Error(
        `Guest list for "${input.siteSlug}" is invalid:\n${z.prettifyError(result.error)}`,
      );
    }
    const owner = sites.find(({ site }) => site.slug === result.data.siteSlug)?.site;
    if (!owner) {
      throw new Error(`Guest list refers to unknown site "${result.data.siteSlug}"`);
    }
    const eventIds = new Set(owner.events.map((event) => event.id));
    for (const invitation of result.data.invitations) {
      const unknown = invitation.eventIds.filter((id) => !eventIds.has(id));
      if (unknown.length > 0) {
        throw new Error(
          `Invitation ${invitation.code} (${invitation.household}) lists unknown events: ${unknown.join(", ")}`,
        );
      }
    }
    return { siteId: owner.id, invitations: result.data.invitations };
  });

  const upsertSite = db.prepare(`
    INSERT INTO sites (id, slug, source, published, created_at, updated_at)
    VALUES (:id, :slug, 'sample', :published, :now, :now)
    ON CONFLICT (id) DO UPDATE SET
      slug = excluded.slug,
      published = excluded.published,
      updated_at = excluded.updated_at
    WHERE sites.slug IS NOT excluded.slug OR sites.published IS NOT excluded.published
  `);
  const upsertInvitation = db.prepare(`
    INSERT INTO invitations (site_id, code, household, side, max_guests, event_ids)
    VALUES (:siteId, :code, :household, :side, :maxGuests, :eventIds)
    ON CONFLICT (site_id, code) DO UPDATE SET
      household = excluded.household,
      side = excluded.side,
      max_guests = excluded.max_guests,
      event_ids = excluded.event_ids
  `);

  transaction(db, () => {
    const timestamp = now();
    const keepSites = sites.map(({ site }) => site.id);
    db.prepare(
      `DELETE FROM sites WHERE source = 'sample' AND id NOT IN (SELECT value FROM json_each(?))`,
    ).run(JSON.stringify(keepSites));

    for (const { input, site } of sites) {
      upsertSite.run({
        id: site.id,
        slug: site.slug,
        published: JSON.stringify(input),
        now: timestamp,
      });
    }

    for (const { siteId, invitations } of lists) {
      db.prepare(
        `DELETE FROM invitations WHERE site_id = ? AND code NOT IN (SELECT value FROM json_each(?))`,
      ).run(siteId, JSON.stringify(invitations.map((invitation) => invitation.code)));
      for (const invitation of invitations) {
        upsertInvitation.run({
          siteId,
          code: invitation.code,
          household: invitation.household,
          side: invitation.side,
          maxGuests: invitation.maxGuests ?? null,
          eventIds: JSON.stringify(invitation.eventIds),
        });
      }
    }
  });
}
