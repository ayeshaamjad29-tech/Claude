import "server-only";
import { z } from "zod";
import { getWeddingSite } from "@/content/repository";
import {
  guestListSchema,
  type GuestList,
  type GuestListInput,
  type Invitation,
} from "./schema";
import { mahnoorAndHamzaGuests } from "./samples/mahnoor-and-hamza";
import { zaraAndRayanGuests } from "./samples/zara-and-rayan";

/**
 * Where guest lists come from. Like the content repository, only this module
 * changes when guest lists move into a database.
 */
const sources: readonly GuestListInput[] = [zaraAndRayanGuests, mahnoorAndHamzaGuests];

async function load(input: GuestListInput): Promise<GuestList> {
  const result = guestListSchema.safeParse(input);
  if (!result.success) {
    throw new Error(
      `Guest list for "${input.siteSlug}" is invalid:\n${z.prettifyError(result.error)}`,
    );
  }
  const site = await getWeddingSite(result.data.siteSlug);
  if (!site)
    throw new Error(`Guest list refers to unknown site "${result.data.siteSlug}"`);

  const eventIds = new Set(site.events.map((event) => event.id));
  for (const invitation of result.data.invitations) {
    const unknown = invitation.eventIds.filter((id) => !eventIds.has(id));
    if (unknown.length > 0) {
      throw new Error(
        `Invitation ${invitation.code} (${invitation.household}) lists unknown events: ${unknown.join(", ")}`,
      );
    }
  }
  return {
    siteSlug: result.data.siteSlug,
    invitations: result.data.invitations.map((invitation) => ({
      ...invitation,
      maxGuests: invitation.maxGuests ?? site.rsvp.maxGuestsPerInvite,
    })),
  };
}

export async function getGuestList(siteSlug: string): Promise<GuestList | null> {
  const input = sources.find((list) => list.siteSlug === siteSlug);
  return input ? load(input) : null;
}

export async function findInvitation(
  siteSlug: string,
  code: string,
): Promise<Invitation | null> {
  const list = await getGuestList(siteSlug);
  return list?.invitations.find((invitation) => invitation.code === code) ?? null;
}
