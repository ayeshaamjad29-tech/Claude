import { z } from "zod";
import { templateIds, templatePaletteIds } from "@/templates/ids";

/**
 * The wedding content contract.
 *
 * Everything a couple tells ShaadiVerse about their wedding lives in a
 * `WeddingSite` document that matches this schema. Templates only ever read
 * this document; they never hold couple-specific content themselves. That is
 * what lets one website engine render any couple's site in any template, and
 * it is the shape the future onboarding flow and AI builder will write to.
 */

const text = z.string().trim().min(1);

/** Text written in Urdu (Nastaliq) script. Templates render it right-to-left. */
const urduText = text;

const slug = z
  .string()
  .regex(
    /^[a-z0-9]+(?:-[a-z0-9]+)*$/,
    "Use lowercase letters, numbers and single hyphens",
  );

/** A moment in time. The offset is required so a time is never ambiguous for overseas guests. */
const isoDateTime = z.iso.datetime({ offset: true });

const timeZone = text.refine((value) => {
  try {
    new Intl.DateTimeFormat("en", { timeZone: value });
    return true;
  } catch {
    return false;
  }
}, "Use an IANA time zone such as Asia/Karachi");

const hexColor = z
  .string()
  .regex(/^#[0-9a-fA-F]{6}$/, "Use a six-digit hex colour such as #9E1F33");

export const photoSchema = z.object({
  /** Path under /public for now; uploaded media URLs later. */
  src: text,
  alt: text,
  width: z.number().int().positive(),
  height: z.number().int().positive(),
  /** Point of interest as percentages, used to keep faces in frame when cropping. */
  focalPoint: z
    .object({ x: z.number().min(0).max(100), y: z.number().min(0).max(100) })
    .optional(),
  caption: text.optional(),
});

export const partnerSchema = z.object({
  firstName: text,
  fullName: text,
  urduName: urduText.optional(),
  /** Traditional family line, for example "Daughter of Mrs. Nadia & Mr. Imran Siddiqui". */
  parents: text.optional(),
});

export const eventKinds = [
  "dholki",
  "mayun",
  "mehndi",
  "nikkah",
  "baraat",
  "rukhsati",
  "walima",
  "reception",
  "other",
] as const;

export const venueSchema = z.object({
  name: text,
  address: text,
  city: text,
  coordinates: z
    .object({ lat: z.number().min(-90).max(90), lng: z.number().min(-180).max(180) })
    .optional(),
  /** A specific map link, such as a pin the family shared. Overrides coordinates. */
  mapUrl: z.url().optional(),
  /** Practical arrival notes: parking, gates, landmarks. */
  directions: text.optional(),
});

export const dressCodeSchema = z.object({
  summary: text,
  details: text.optional(),
  palette: z
    .array(z.object({ name: text, hex: hexColor }))
    .max(6)
    .default([]),
});

export const weddingEventSchema = z.object({
  id: slug,
  /** The kind lets templates give each function its own traditional colour mood. */
  kind: z.enum(eventKinds),
  name: text,
  urduName: urduText.optional(),
  startsAt: isoDateTime,
  endsAt: isoDateTime.optional(),
  /** Written to follow "Hosted by", e.g. "the Siddiqui family". */
  hostedBy: text.optional(),
  description: text.optional(),
  venue: venueSchema,
  dressCode: dressCodeSchema.optional(),
  notes: z.array(text).default([]),
});

export const storySchema = z.object({
  title: text.optional(),
  urduTitle: urduText.optional(),
  /** The opening line, set large. */
  lede: text,
  paragraphs: z.array(text).default([]),
  milestones: z.array(z.object({ when: text, title: text, text: text })).default([]),
});

export const rsvpSchema = z.object({
  enabled: z.boolean().default(true),
  /** Last day to reply, as a calendar date in the wedding's time zone. */
  deadline: z.iso.date(),
  /** The guest limit for invitations on the guest list that don't set their own. */
  maxGuestsPerInvite: z.number().int().min(1).max(20).default(4),
  askDietaryRequirements: z.boolean().default(true),
  contact: z
    .object({
      name: text,
      relation: text.optional(),
      /** International format, digits only after the plus: +923001234567. */
      whatsapp: z
        .string()
        .regex(/^\+\d{8,15}$/, "Use international format, such as +923001234567")
        .optional(),
    })
    .optional(),
  note: text.optional(),
});

export const gallerySchema = z.object({
  title: text.optional(),
  urduTitle: urduText.optional(),
  photos: z.array(photoSchema).default([]),
});

export const designSchema = z
  .object({
    templateId: z.enum(templateIds),
    /** A colour variant offered by the chosen template. Leave out for its default. */
    palette: text.optional(),
  })
  .superRefine((design, ctx) => {
    const offered: readonly string[] = templatePaletteIds[design.templateId];
    if (design.palette !== undefined && !offered.includes(design.palette)) {
      ctx.addIssue({
        code: "custom",
        message: `The ${design.templateId} template offers these palettes: ${offered.join(", ")}`,
        path: ["palette"],
      });
    }
  });

export const weddingSiteSchema = z
  .object({
    id: text,
    slug,
    /** draft: being edited. preview: shareable but unpaid. published: live. */
    status: z.enum(["draft", "preview", "published"]),
    timeZone: timeZone.default("Asia/Karachi"),
    /** The main wedding city, shown in the hero. */
    city: text,
    partners: z.tuple([partnerSchema, partnerSchema]),
    invitation: z.object({
      /** An opening invocation such as the Bismillah. Optional: not every family uses one. */
      invocation: z.object({ text: urduText, translation: text }).optional(),
      message: text,
    }),
    hero: z.object({ photo: photoSchema }),
    /** Which event the countdown runs to, usually the Baraat or Nikkah. */
    countdownEventId: slug,
    story: storySchema.optional(),
    events: z.array(weddingEventSchema).min(1),
    rsvp: rsvpSchema,
    gallery: gallerySchema.optional(),
    closing: z.object({ message: text, urduMessage: urduText.optional() }).optional(),
    design: designSchema,
  })
  .superRefine((site, ctx) => {
    const ids = new Set<string>();
    site.events.forEach((event, index) => {
      if (ids.has(event.id)) {
        ctx.addIssue({
          code: "custom",
          message: `Event id "${event.id}" is used more than once`,
          path: ["events", index, "id"],
        });
      }
      ids.add(event.id);
      if (event.endsAt && Date.parse(event.endsAt) <= Date.parse(event.startsAt)) {
        ctx.addIssue({
          code: "custom",
          message: "An event must end after it starts",
          path: ["events", index, "endsAt"],
        });
      }
    });
    if (!ids.has(site.countdownEventId)) {
      ctx.addIssue({
        code: "custom",
        message: `countdownEventId "${site.countdownEventId}" does not match any event`,
        path: ["countdownEventId"],
      });
    }
  });

/** A validated wedding website, with defaults applied. What templates receive. */
export type WeddingSite = z.infer<typeof weddingSiteSchema>;
/** What authors write: optional fields with defaults may be left out. */
export type WeddingSiteInput = z.input<typeof weddingSiteSchema>;

export type Partner = WeddingSite["partners"][number];
export type WeddingEvent = WeddingSite["events"][number];
export type EventKind = WeddingEvent["kind"];
export type Photo = z.infer<typeof photoSchema>;
