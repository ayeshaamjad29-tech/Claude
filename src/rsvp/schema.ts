import { z } from "zod";
import { INVITE_CODE_PATTERN } from "./codes";

/**
 * The private guest list behind a wedding site. Never sent to the browser as
 * a whole: guests only ever see the invitation matching their own code.
 */

const text = z.string().trim().min(1);
const slug = z.string().regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/);

export const invitationSchema = z
  .object({
    code: z
      .string()
      .regex(INVITE_CODE_PATTERN, "Codes are six characters from the code alphabet")
      .meta({
        title: "Invitation code",
        description:
          "Six characters from ABCDEFGHJKMNPQRSTUVWXYZ23456789, which leaves out look-alikes such as 0 and O, or 1, I and L. Unique within the wedding.",
      }),
    household: text.meta({
      title: "Addressed to",
      description:
        "How the household is greeted, for example: Malik family, or Mrs. Shahnaz Butt.",
    }),
    side: z.enum(["bride", "groom", "both"]).meta({
      title: "Side",
      description:
        "Whose guests they are, for the families' own planning. Never shown to guests.",
    }),
    maxGuests: z.number().int().min(1).max(20).optional().meta({
      title: "Guest limit",
      description:
        "How many people may come, the household included. Leave out to use the site's usual guest limit.",
    }),
    eventIds: z.array(slug).min(1).meta({
      title: "Invited to",
      description: "The ids of the events this household is invited to.",
    }),
  })
  .meta({ title: "Invitation" });

export const guestListSchema = z
  .object({
    siteSlug: slug.meta({
      title: "Wedding website",
      description: "The web address (slug) of the site this guest list belongs to.",
    }),
    invitations: z
      .array(invitationSchema)
      .meta({ title: "Invitations", description: "One per household." }),
  })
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
  })
  .meta({
    title: "Guest list",
    description:
      "The private guest list behind a wedding site: one invitation per household. Never sent to the browser as a whole.",
  });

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
