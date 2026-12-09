import { z } from "zod";
import { INVITE_CODE_PATTERN } from "./codes";

/**
 * The private guest list behind a wedding site. Never sent to the browser as
 * a whole: guests only ever see the invitation matching their own code.
 */

const text = z.string().trim().min(1);
const slug = z.string().regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/);

export const invitationSchema = z.object({
  code: z
    .string()
    .regex(INVITE_CODE_PATTERN, "Codes are six characters from the code alphabet"),
  /** How the household is addressed: "Malik family", "Mrs. Shahnaz Butt". */
  household: text,
  /** Whose guests they are, for the families' own planning. */
  side: z.enum(["bride", "groom", "both"]),
  /** How many people may come, the household included. Defaults to the site's rsvp.maxGuestsPerInvite. */
  maxGuests: z.number().int().min(1).max(20).optional(),
  eventIds: z.array(slug).min(1),
});

export const guestListSchema = z
  .object({ siteSlug: slug, invitations: z.array(invitationSchema) })
  .superRefine((list, ctx) => {
    const codes = new Set<string>();
    list.invitations.forEach((invitation, index) => {
      if (codes.has(invitation.code)) {
        ctx.addIssue({
          code: "custom",
          message: `Code ${invitation.code} is used by more than one household`,
          path: ["invitations", index, "code"],
        });
      }
      codes.add(invitation.code);
    });
  });

/** An invitation with the site's defaults applied: every field is settled. */
export type Invitation = z.infer<typeof invitationSchema> & { maxGuests: number };
export interface GuestList {
  siteSlug: string;
  invitations: Invitation[];
}
export type GuestListInput = z.input<typeof guestListSchema>;

/** A guest's reply as it arrives from the browser: untrusted until parsed. */
export const rsvpReplySchema = z.object({
  answers: z
    .array(
      z.object({
        eventId: slug,
        attending: z.boolean(),
        guests: z.number().int().min(0).max(20),
      }),
    )
    .min(1),
  whatsapp: z
    .string()
    .trim()
    .max(20)
    .regex(/^\+?[\d\s-]*$/, "Use digits only, with an optional + at the start")
    .optional(),
  dietary: z.string().trim().max(300).optional(),
  message: z.string().trim().max(1000).optional(),
});
