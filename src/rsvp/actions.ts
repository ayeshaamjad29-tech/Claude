"use server";

import { z } from "zod";
import { INVITE_CODE_PATTERN, normaliseInviteCode } from "./codes";
import { findInvitation } from "./guest-lists";
import { rsvpReplySchema } from "./schema";
import type { LookupResult, SendResult } from "./types";

/*
 * Server Actions are public endpoints: every argument is untrusted and is
 * checked here, whatever the form in the browser already enforced.
 */

const slugSchema = z.string().regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/);

const NOT_FOUND =
  "We couldn't find an invitation with that code. Check it against your card or message and try again.";

/** Find the invitation for one code, revealing only that household's own details. */
export async function lookupInvitation(
  siteSlug: unknown,
  rawCode: unknown,
): Promise<LookupResult> {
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

  const invitation = await findInvitation(slug.data, code);
  if (!invitation) return { ok: false, error: NOT_FOUND };

  return {
    ok: true,
    invitation: {
      code: invitation.code,
      household: invitation.household,
      maxGuests: invitation.maxGuests,
      eventIds: invitation.eventIds,
    },
  };
}

/** Check a household's reply against their invitation, then record it. */
export async function sendRsvp(
  siteSlug: unknown,
  rawCode: unknown,
  rawReply: unknown,
): Promise<SendResult> {
  const lookup = await lookupInvitation(siteSlug, rawCode);
  if (!lookup.ok) return lookup;
  const { invitation } = lookup;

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

  // Replies are not stored yet: that arrives with the database. Log them so
  // they can be seen while developing locally.
  console.info(
    `[rsvp] ${siteSlug} · ${invitation.household} (${invitation.code})`,
    JSON.stringify(reply),
  );
  return { ok: true };
}
