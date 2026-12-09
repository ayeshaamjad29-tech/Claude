"use server";

import { z } from "zod";
import { clientKey, lockedForMs, recordFailedAttempt } from "./attempts";
import { INVITE_CODE_PATTERN, normaliseInviteCode } from "./codes";
import { findInvitation } from "./guest-lists";
import { latestReply, saveReply } from "./replies";
import { rsvpReplySchema, type Invitation } from "./schema";
import type { LookupResult, SendResult } from "./types";

/*
 * Server Actions are public endpoints: every argument is untrusted and is
 * checked here, whatever the form in the browser already enforced.
 */

const slugSchema = z.string().regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/);

const NOT_FOUND =
  "We couldn't find an invitation with that code. Check it against your card or message and try again.";

type Found = { ok: true; siteId: string; invitation: Invitation };

/** The invitation for one code, counting codes that match nothing against the client. */
async function authorise(
  siteSlug: unknown,
  rawCode: unknown,
): Promise<Found | { ok: false; error: string }> {
  const slug = slugSchema.safeParse(siteSlug);
  if (!slug.success || typeof rawCode !== "string")
    return { ok: false, error: NOT_FOUND };

  const code = normaliseInviteCode(rawCode);
  if (!INVITE_CODE_PATTERN.test(code)) {
    return {
      ok: false,
      error:
        "Invitation codes are six letters and numbers. Check the code on your card or message.",
    };
  }

  const client = await clientKey(slug.data);
  const wait = lockedForMs(client);
  if (wait > 0) {
    const minutes = Math.ceil(wait / 60_000);
    return {
      ok: false,
      error: `Too many codes have been tried from this device. Please wait ${minutes} ${minutes === 1 ? "minute" : "minutes"} and try again, or ask the family for your code.`,
    };
  }

  const found = await findInvitation(slug.data, code);
  if (!found) {
    recordFailedAttempt(client);
    return { ok: false, error: NOT_FOUND };
  }
  return { ok: true, ...found };
}

/** Find the invitation for one code, revealing only that household's own details. */
export async function lookupInvitation(
  siteSlug: unknown,
  rawCode: unknown,
): Promise<LookupResult> {
  const found = await authorise(siteSlug, rawCode);
  if (!found.ok) return found;
  const { invitation } = found;

  return {
    ok: true,
    invitation: {
      code: invitation.code,
      household: invitation.household,
      maxGuests: invitation.maxGuests,
      eventIds: invitation.eventIds,
    },
    reply: await latestReply(found.siteId, invitation.code),
  };
}

/** Check a household's reply against their invitation, then save it. */
export async function sendRsvp(
  siteSlug: unknown,
  rawCode: unknown,
  rawReply: unknown,
): Promise<SendResult> {
  const found = await authorise(siteSlug, rawCode);
  if (!found.ok) return found;
  const { invitation } = found;

  const parsed = rsvpReplySchema.safeParse(rawReply);
  if (!parsed.success) {
    return {
      ok: false,
      error: "Some answers couldn't be read. Check the form and try again.",
    };
  }
  const reply = parsed.data;

  const answered = new Set(reply.answers.map((answer) => answer.eventId));
  const invited = new Set(invitation.eventIds);
  const sameEvents =
    answered.size === reply.answers.length &&
    answered.size === invited.size &&
    [...answered].every((id) => invited.has(id));
  if (!sameEvents) {
    return { ok: false, error: "Please answer for each event on your invitation." };
  }

  for (const answer of reply.answers) {
    const guestsValid = answer.attending
      ? answer.guests >= 1 && answer.guests <= invitation.maxGuests
      : answer.guests === 0;
    if (!guestsValid) {
      return {
        ok: false,
        error: `Your invitation is for up to ${invitation.maxGuests} ${invitation.maxGuests === 1 ? "guest" : "guests"} at each event.`,
      };
    }
  }

  return { ok: true, reply: saveReply(found.siteId, invitation.code, reply) };
}
