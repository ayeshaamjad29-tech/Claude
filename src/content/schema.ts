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
 *
 * Each field's `title` and `description` are written for the people filling
 * it in: they become the labels and help text of the builder form, the field
 * reference in docs/reference (npm run docs:content) and the JSON Schema an AI
 * builder is given. Keep them plain, short and specific.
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

export const photoSchema = z
  .object({
    /** Path under /public for now; uploaded media URLs later. */
    src: text.meta({
      title: "Image file",
      description:
        "Where the photo is stored. For now a path under /public, such as /samples/zara-and-rayan/hero.jpg.",
    }),
    alt: text.meta({
      title: "Description for screen readers",
      description:
        "What the photo shows, in one sentence, for guests who can't see it. For example: Strings of wedding lights over the Siddiqui family home at night.",
    }),
    width: z.number().int().positive().meta({
      title: "Width in pixels",
      description:
        "The image's real width, so the page can reserve space and doesn't jump as the photo loads.",
    }),
    height: z.number().int().positive().meta({
      title: "Height in pixels",
      description: "The image's real height.",
    }),
    focalPoint: z
      .object({
        x: z.number().min(0).max(100).meta({ title: "From the left (%)" }),
        y: z.number().min(0).max(100).meta({ title: "From the top (%)" }),
      })
      .optional()
      .meta({
        title: "Focus point",
        description:
          "The part of the photo to keep in view when it is cropped, as percentages from the left and top. Use it to keep faces in frame.",
      }),
    caption: text.optional().meta({
      title: "Caption",
      description: "A short line shown with the photo in the gallery viewer.",
    }),
  })
  .meta({ title: "Photo" });

export const partnerSchema = z
  .object({
    firstName: text.meta({
      title: "First name",
      description: "Shown large at the top of the site: the name family and friends use.",
    }),
    fullName: text.meta({
      title: "Full name",
      description: "Shown with the family line, as on a printed card.",
    }),
    urduName: urduText.optional().meta({
      title: "Name in Urdu",
      description:
        "Written in Urdu script and shown under the names. Appears only when both partners have one.",
    }),
    parents: text.optional().meta({
      title: "Family line",
      description:
        "As on a card, for example: Daughter of Mrs. Nadia & Mr. Imran Siddiqui.",
    }),
  })
  .meta({ title: "Partner" });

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

export const venueSchema = z
  .object({
    name: text.meta({
      title: "Venue name",
      description: "For example: Haveli Gulnar, or The Siddiqui residence.",
    }),
    address: text.meta({
      title: "Street address",
      description: "Without the city, which has its own field.",
    }),
    city: text.meta({ title: "City" }),
    coordinates: z
      .object({
        lat: z.number().min(-90).max(90).meta({ title: "Latitude" }),
        lng: z.number().min(-180).max(180).meta({ title: "Longitude" }),
      })
      .optional()
      .meta({
        title: "Map pin",
        description:
          "Latitude and longitude, so Open in Google Maps points at the exact spot rather than searching for the address.",
      }),
    mapUrl: z.url().optional().meta({
      title: "Map link",
      description:
        "A specific map link, such as a pin the venue shared. Used instead of the map pin when both are given.",
    }),
    directions: text.optional().meta({
      title: "Arrival notes",
      description: "Parking, gates and landmarks: anything that helps guests arrive.",
    }),
  })
  .meta({ title: "Venue" });

export const dressCodeSchema = z
  .object({
    summary: text.meta({
      title: "Dress code",
      description: "One line, for example: Haldi yellows, mehndi greens and marigold.",
    }),
    details: text.optional().meta({
      title: "More detail",
      description: "For example: Please bring a dupatta for the Nikkah.",
    }),
    palette: z
      .array(
        z
          .object({
            name: text.meta({
              title: "Colour name",
              description: "A name guests will recognise, such as Haldi or Rani pink.",
            }),
            hex: hexColor.meta({
              title: "Colour",
              description: "A six-digit hex colour such as #E7B322.",
            }),
          })
          .meta({ title: "Colour swatch" }),
      )
      .max(6)
      .default([])
      .meta({
        title: "Colour swatches",
        description: "Up to six colours, shown as swatches beside the dress code.",
      }),
  })
  .meta({ title: "Dress code" });

export const weddingEventSchema = z
  .object({
    id: slug.meta({
      title: "Event id",
      description:
        "A short name for the event, unique on the site, used by the countdown and the guest list. For example: mehndi.",
    }),
    /** The kind lets templates give each function its own traditional colour mood. */
    kind: z.enum(eventKinds).meta({
      title: "Kind of event",
      description:
        "Which function this is. Templates use it to give each event its traditional colours. Use other for anything not listed.",
    }),
    name: text.meta({
      title: "Event name",
      description: "As guests know it, for example: Mehndi, or Nikkah & Rukhsati.",
    }),
    urduName: urduText.optional().meta({ title: "Event name in Urdu" }),
    startsAt: isoDateTime.meta({
      title: "Starts",
      description:
        "Date and time with the UTC offset, so the time is never ambiguous: 2027-01-21T19:30:00+05:00 is 7:30 PM in Pakistan.",
    }),
    endsAt: isoDateTime.optional().meta({
      title: "Ends",
      description: "Same format as the start, and after it. May be after midnight.",
    }),
    hostedBy: text.optional().meta({
      title: "Hosted by",
      description:
        "Written to follow the words Hosted by, for example: the Siddiqui family, or Mrs. Farah & Mr. Tariq Qureshi.",
    }),
    description: text.optional().meta({
      title: "Description",
      description: "A sentence or two about what happens.",
    }),
    venue: venueSchema,
    dressCode: dressCodeSchema.optional(),
    notes: z.array(text).default([]).meta({
      title: "Notes",
      description:
        "Short practical lines, for example: Henna artists are on hand from 8 PM.",
    }),
  })
  .meta({ title: "Event" });

export const storySchema = z
  .object({
    title: text.optional().meta({
      title: "Section title",
      description: "Leave out to use the template's own, such as Our story.",
    }),
    urduTitle: urduText.optional().meta({
      title: "Section title in Urdu",
      description: "Leave out to use the template's own.",
    }),
    lede: text.meta({
      title: "Opening line",
      description: "Shown large: one or two sentences that set the scene.",
    }),
    paragraphs: z
      .array(text)
      .default([])
      .meta({ title: "Paragraphs", description: "The rest of the story." }),
    milestones: z
      .array(
        z
          .object({
            when: text.meta({
              title: "When",
              description: "A year or date, written as it should appear: 2019.",
            }),
            title: text.meta({ title: "Title", description: "For example: The rishta." }),
            text: text.meta({
              title: "Text",
              description: "A sentence about the moment.",
            }),
          })
          .meta({ title: "Milestone" }),
      )
      .default([])
      .meta({
        title: "Milestones",
        description: "Moments along the way, shown as a timeline.",
      }),
  })
  .meta({ title: "Story" });

export const rsvpSchema = z
  .object({
    enabled: z.boolean().default(true).meta({
      title: "Collect RSVPs",
      description: "Turn off to hide the RSVP section.",
    }),
    /** A calendar date in the wedding's time zone. */
    deadline: z.iso.date().meta({
      title: "Reply by",
      description: "The last day to reply, as a date: 2027-01-07.",
    }),
    maxGuestsPerInvite: z.number().int().min(1).max(20).default(4).meta({
      title: "Usual guest limit",
      description:
        "How many people an invitation covers, the household included, unless the guest list sets a different number for that household.",
    }),
    askDietaryRequirements: z.boolean().default(true).meta({
      title: "Ask about dietary needs",
    }),
    contact: z
      .object({
        name: text.meta({ title: "Name" }),
        relation: text.optional().meta({
          title: "Relation",
          description: "For example: Zara's sister.",
        }),
        whatsapp: z
          .string()
          .regex(/^\+\d{8,15}$/, "Use international format, such as +923001234567")
          .optional()
          .meta({
            title: "WhatsApp number",
            description: "International format with no spaces, such as +923001234567.",
          }),
      })
      .optional()
      .meta({
        title: "Contact for questions",
        description: "Offered to guests who can't find their invitation code.",
      }),
    note: text.optional().meta({
      title: "Note",
      description: "A line above the form, for example why replies matter.",
    }),
  })
  .meta({ title: "RSVP settings" });

export const gallerySchema = z
  .object({
    title: text.optional().meta({
      title: "Section title",
      description: "Leave out to use the template's own, such as Photos.",
    }),
    urduTitle: urduText.optional().meta({
      title: "Section title in Urdu",
      description: "Leave out to use the template's own.",
    }),
    photos: z
      .array(photoSchema)
      .default([])
      .meta({ title: "Photos", description: "In the order they should appear." }),
  })
  .meta({ title: "Photo gallery" });

export const designSchema = z
  .object({
    templateId: z.enum(templateIds).meta({
      title: "Template",
      description: "The design the site uses.",
    }),
    palette: text.optional().meta({
      title: "Colour palette",
      description: "One of the template's palettes. Leave out for its default.",
    }),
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
  })
  .meta({ title: "Design" });

export const weddingSiteSchema = z
  .object({
    id: text.meta({
      title: "Site id",
      description: "An internal identifier, never shown to guests.",
    }),
    slug: slug.meta({
      title: "Web address",
      description:
        "The end of the site's address, usually the couple's names: zara-and-rayan gives /w/zara-and-rayan.",
    }),
    status: z.enum(["draft", "preview", "published"]).meta({
      title: "Status",
      description:
        "draft while being edited, preview when it can be shared before payment, published once live. Only published sites can appear in search engines.",
    }),
    timeZone: timeZone.default("Asia/Karachi").meta({
      title: "Time zone",
      description:
        "Where the wedding takes place, as an IANA time zone such as Asia/Karachi or Asia/Dubai. Every time on the site is shown in it.",
    }),
    city: text.meta({
      title: "City",
      description: "The main wedding city, shown under the names.",
    }),
    partners: z.tuple([partnerSchema, partnerSchema]).meta({
      title: "The couple",
      description: "Both partners, in the order their names should appear.",
    }),
    invitation: z
      .object({
        invocation: z
          .object({
            text: urduText.meta({
              title: "Invocation",
              description: "In Urdu or Arabic script, such as بسم اللہ الرحمن الرحیم.",
            }),
            translation: text.meta({
              title: "Translation",
              description: "Read to screen-reader users after the invocation.",
            }),
          })
          .optional()
          .meta({
            title: "Invocation",
            description:
              "An opening invocation such as the Bismillah. Leave out if the family doesn't use one.",
          }),
        message: text.meta({
          title: "Invitation message",
          description:
            "One sentence, for example: With the duas of our families, we invite you to celebrate our wedding.",
        }),
      })
      .meta({ title: "Invitation", description: "The opening lines above the names." }),
    hero: z
      .object({
        photo: photoSchema.meta({
          title: "Main photo",
          description:
            "Shown in the frame at the top of the site. Portrait works best, at least 1600 × 2000 pixels.",
        }),
      })
      .meta({ title: "Hero" }),
    countdownEventId: slug.meta({
      title: "Count down to",
      description:
        "The id of the event the countdown runs to, usually the Baraat or the Nikkah.",
    }),
    story: storySchema.optional(),
    events: z.array(weddingEventSchema).min(1).meta({
      title: "Events",
      description:
        "Every function guests may be invited to. Any order: the site sorts them by time.",
    }),
    rsvp: rsvpSchema,
    gallery: gallerySchema.optional(),
    closing: z
      .object({
        message: text.meta({
          title: "Closing message",
          description: "For example: Awaiting your arrival.",
        }),
        urduMessage: urduText.optional().meta({
          title: "Closing message in Urdu",
          description: "For example: آپ کی آمد کے منتظر.",
        }),
      })
      .optional()
      .meta({ title: "Closing", description: "Words at the foot of the site." }),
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
  })
  .meta({
    title: "Wedding website",
    description:
      "Everything a couple tells ShaadiVerse about their wedding. Templates render a site from this alone.",
  });

/** A validated wedding website, with defaults applied. What templates receive. */
export type WeddingSite = z.infer<typeof weddingSiteSchema>;
/** What authors write: optional fields with defaults may be left out. */
export type WeddingSiteInput = z.input<typeof weddingSiteSchema>;

export type Partner = WeddingSite["partners"][number];
export type WeddingEvent = WeddingSite["events"][number];
export type EventKind = WeddingEvent["kind"];
export type Photo = z.infer<typeof photoSchema>;
