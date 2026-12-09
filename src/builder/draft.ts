import { z } from "zod";
import { eventKinds } from "@/content/schema";
import { templateIds } from "@/templates/ids";

/**
 * A wedding website while the couple builds it.
 *
 * A draft is deliberately looser than a published `WeddingSite`: any field may
 * still be empty, and text is kept exactly as typed, so autosave never
 * rejects half-finished work. Times are kept as the couple enters them (a
 * date and a wall-clock time in the wedding's time zone), so changing the
 * time zone never shifts an event. `toSite` (src/builder/to-site.ts) turns a
 * draft into a `WeddingSite` for the preview and, later, for publishing.
 *
 * Limits here bound what the server accepts; the content rules (required
 * fields, formats) are checked by src/builder/progress.ts and the site schema.
 */

const text = (max: number) => z.string().max(max).default("");
const id = z
  .string()
  .regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/)
  .max(40);

const partnerDraft = z.object({
  firstName: text(40),
  fullName: text(80),
  urduName: text(40),
  parents: text(160),
});

const swatchDraft = z.object({
  name: text(30),
  hex: z.string().regex(/^#[0-9a-fA-F]{6}$/),
});

const eventDraft = z.object({
  /** Stable once created, so guest lists keep pointing at the right event after a rename. */
  id,
  kind: z.enum(eventKinds),
  name: text(60),
  urduName: text(60),
  /** YYYY-MM-DD, in the wedding's time zone. */
  date: text(10),
  /** HH:MM, 24-hour. An end time at or before the start means the next day. */
  startTime: text(5),
  endTime: text(5),
  hostedBy: text(120),
  description: text(500),
  venue: z.object({
    name: text(100),
    address: text(160),
    city: text(60),
    mapUrl: text(500),
    directions: text(300),
  }),
  dressCode: z.object({
    summary: text(120),
    details: text(300),
    palette: z.array(swatchDraft).max(6).default([]),
  }),
  notes: z.array(z.string().max(200)).max(8).default([]),
});

export const draftPhotoSchema = z.object({
  id,
  src: z.string().regex(/^\/media\/[A-Za-z0-9_-]+\/[A-Za-z0-9_-]+\.jpg$/),
  width: z.number().int().positive(),
  height: z.number().int().positive(),
  alt: text(300),
  caption: text(160),
  focalPoint: z.object({ x: z.number().min(0).max(100), y: z.number().min(0).max(100) }),
});

/** Each section is saved on its own, so two steps never overwrite each other. */
export const draftSectionSchemas = {
  couple: z.object({
    partners: z.tuple([partnerDraft, partnerDraft]),
    city: text(60),
    timeZone: text(60),
  }),
  events: z.object({
    list: z
      .array(eventDraft)
      .max(12)
      .refine(
        (list) => new Set(list.map((event) => event.id)).size === list.length,
        "Each event needs its own id",
      ),
    countdownEventId: text(40),
  }),
  words: z.object({
    bismillah: z.boolean(),
    message: text(240),
    storyLede: text(300),
    storyBody: text(4000),
    closing: text(120),
    urduClosing: text(120),
  }),
  rsvp: z.object({
    enabled: z.boolean(),
    deadline: text(10),
    maxGuestsPerInvite: z.number().int().min(1).max(20),
    askDietary: z.boolean(),
    note: text(240),
    contactName: text(60),
    contactRelation: text(60),
    contactWhatsapp: text(20),
  }),
  design: z.object({
    templateId: z.enum(templateIds),
    palette: text(30),
  }),
  photos: z.object({
    hero: draftPhotoSchema.nullable(),
    gallery: z.array(draftPhotoSchema).max(30),
  }),
} as const;

export const siteDraftSchema = z.object(draftSectionSchemas);

export type SiteDraft = z.infer<typeof siteDraftSchema>;
export type DraftSection = keyof SiteDraft;
export type EventDraft = SiteDraft["events"]["list"][number];
export type PartnerDraft = SiteDraft["couple"]["partners"][number];
export type DraftPhoto = z.infer<typeof draftPhotoSchema>;

export const draftSections = Object.keys(draftSectionSchemas) as DraftSection[];

/**
 * Sections the couple edits through autosave: all of them. A photo must be
 * uploaded first (src/app/build/[key]/upload), and saving checks that it was.
 */
export type EditableSection = DraftSection;

const emptyPartner = (): PartnerDraft => ({
  firstName: "",
  fullName: "",
  urduName: "",
  parents: "",
});

/** A new draft: empty where only the couple can answer, sensible elsewhere. */
export function newDraft(): SiteDraft {
  return {
    couple: {
      partners: [emptyPartner(), emptyPartner()],
      city: "",
      timeZone: "Asia/Karachi",
    },
    events: { list: [], countdownEventId: "" },
    words: {
      bismillah: true,
      message: "With the duas of our families, we invite you to celebrate our wedding.",
      storyLede: "",
      storyBody: "",
      closing: "Awaiting your arrival",
      urduClosing: "آپ کی آمد کے منتظر",
    },
    rsvp: {
      enabled: true,
      deadline: "",
      maxGuestsPerInvite: 4,
      askDietary: true,
      note: "",
      contactName: "",
      contactRelation: "",
      contactWhatsapp: "",
    },
    design: { templateId: "jharokha", palette: "kattha" },
    photos: { hero: null, gallery: [] },
  };
}
