import { z } from "zod";
import {
  weddingSiteSchema,
  type EventKind,
  type WeddingSite,
  type WeddingSiteInput,
} from "@/content/schema";
import { addDays, zonedDateTimeToIso } from "@/lib/datetime";
import { templatePaletteIds } from "@/templates/ids";
import type { DraftPhoto, SiteDraft } from "./draft";
import { BISMILLAH, eventPresets } from "./presets";
import { isDate, isTime, isWebLink, isWhatsapp, normaliseWhatsapp } from "./progress";

/**
 * Turns a builder draft into a `WeddingSite` document.
 *
 * With `placeholders`, anything still missing is filled with a stand-in
 * ("Bride", "Venue to be announced", a sample photo) so the live preview
 * always renders and shows the couple where their words will go. Without,
 * missing fields stay empty and the site schema reports them: that is the
 * check a draft must pass before it can be published.
 */

export interface ToSiteOptions {
  siteId: string;
  placeholders: boolean;
  /** Today in the wedding's time zone, YYYY-MM-DD: anchors stand-in dates. */
  today: string;
}

/** A sample photo shown until the couple adds their own. */
export const PLACEHOLDER_HERO = {
  src: "/samples/zara-and-rayan/hero.jpg",
  alt: "A sample photo of wedding lights at night. Your own photo will appear here.",
  width: 1600,
  height: 2000,
  focalPoint: { x: 50, y: 55 },
};

const optional = (value: string) => value.trim() || undefined;

const countdownPreference: EventKind[] = ["baraat", "nikkah", "walima", "mehndi"];

function photo(draftPhoto: DraftPhoto, placeholders: boolean) {
  return {
    src: draftPhoto.src,
    alt: draftPhoto.alt.trim() || (placeholders ? "A wedding photo" : ""),
    width: draftPhoto.width,
    height: draftPhoto.height,
    focalPoint: draftPhoto.focalPoint,
    caption: optional(draftPhoto.caption),
  };
}

function paragraphsOf(text: string) {
  return text
    .split(/\n\s*\n/)
    .map((paragraph) => paragraph.replace(/\s+/g, " ").trim())
    .filter(Boolean);
}

export function draftToSite(
  draft: SiteDraft,
  { siteId, placeholders, today }: ToSiteOptions,
): WeddingSiteInput {
  const { couple, events, words, rsvp, design, photos } = draft;
  const stand = (value: string, standIn: string) =>
    value.trim() || (placeholders ? standIn : "");
  const city = stand(couple.city, "Your city");
  const timeZone = couple.timeZone || "Asia/Karachi";

  // Stand-in dates follow the events before them, starting four months out.
  let previousDate = addDays(today, 120);
  const siteEvents = events.list.map((event) => {
    const preset = eventPresets[event.kind];
    const date = isDate(event.date) ? event.date : placeholders ? previousDate : "";
    previousDate = date || previousDate;
    const start = isTime(event.startTime)
      ? event.startTime
      : placeholders
        ? preset.startTime
        : "";
    const startsAt = date && start ? zonedDateTimeToIso(date, start, timeZone) : "";
    let endsAt: string | undefined;
    if (startsAt && isTime(event.endTime)) {
      // An end at or before the start is after midnight.
      const endDate = event.endTime <= start ? addDays(date, 1) : date;
      endsAt = zonedDateTimeToIso(endDate, event.endTime, timeZone);
    }
    const dress = event.dressCode;
    const mapUrl = event.venue.mapUrl.trim();
    return {
      id: event.id,
      kind: event.kind,
      name: stand(event.name, preset.name || "Your event"),
      urduName: optional(event.urduName),
      startsAt,
      endsAt,
      hostedBy: optional(event.hostedBy),
      description: optional(event.description),
      venue: {
        name: stand(event.venue.name, "Venue to be announced"),
        address: stand(event.venue.address, "Address to follow"),
        city: optional(event.venue.city) ?? city,
        mapUrl: isWebLink(mapUrl) ? mapUrl : undefined,
        directions: optional(event.venue.directions),
      },
      dressCode: dress.summary.trim()
        ? {
            summary: dress.summary.trim(),
            details: optional(dress.details),
            palette: dress.palette
              .filter((swatch) => swatch.name.trim())
              .map((swatch) => ({ name: swatch.name.trim(), hex: swatch.hex })),
          }
        : undefined,
      notes: event.notes.map((note) => note.trim()).filter(Boolean),
    };
  });

  if (siteEvents.length === 0 && placeholders) {
    const date = addDays(today, 120);
    siteEvents.push({
      id: "your-first-event",
      kind: "other",
      name: "Your first event",
      urduName: undefined,
      startsAt: zonedDateTimeToIso(date, "19:00", timeZone),
      endsAt: undefined,
      hostedBy: undefined,
      description: "Add your events in the builder and they will appear here.",
      venue: {
        name: "Venue to be announced",
        address: "Address to follow",
        city,
        mapUrl: undefined,
        directions: undefined,
      },
      dressCode: undefined,
      notes: [],
    });
  }

  const byTime = [...siteEvents].sort((a, b) => a.startsAt.localeCompare(b.startsAt));
  const countdownEventId =
    siteEvents.find((event) => event.id === events.countdownEventId)?.id ??
    countdownPreference
      .map((kind) => siteEvents.find((event) => event.kind === kind)?.id)
      .find(Boolean) ??
    byTime[0]?.id ??
    "";

  const paragraphs = paragraphsOf(words.storyBody);
  const lede = words.storyLede.trim() || paragraphs.shift();

  const firstDate = byTime[0]?.startsAt.slice(0, 10);
  const deadline = isDate(rsvp.deadline)
    ? rsvp.deadline
    : placeholders
      ? addDays(firstDate ?? addDays(today, 120), -14)
      : "";
  const whatsapp = normaliseWhatsapp(rsvp.contactWhatsapp);

  const palettes: readonly string[] = templatePaletteIds[design.templateId];

  return {
    id: siteId,
    slug: "preview",
    status: "draft",
    timeZone,
    city,
    partners: couple.partners.map((partner, index) => {
      const firstName = stand(partner.firstName, index === 0 ? "Bride" : "Groom");
      return {
        firstName,
        fullName: partner.fullName.trim() || firstName,
        // The template shows Urdu names only when both are given.
        urduName: optional(partner.urduName),
        parents: optional(partner.parents),
      };
    }) as WeddingSiteInput["partners"],
    invitation: {
      invocation: words.bismillah ? BISMILLAH : undefined,
      message: stand(
        words.message,
        "With the duas of our families, we invite you to celebrate our wedding.",
      ),
    },
    hero: {
      photo: photos.hero
        ? photo(photos.hero, placeholders)
        : placeholders
          ? PLACEHOLDER_HERO
          : { src: "", alt: "", width: 1, height: 1 },
    },
    countdownEventId,
    story: lede ? { lede, paragraphs, milestones: [] } : undefined,
    events: siteEvents,
    rsvp: {
      enabled: rsvp.enabled,
      deadline,
      maxGuestsPerInvite: rsvp.maxGuestsPerInvite,
      askDietaryRequirements: rsvp.askDietary,
      note: optional(rsvp.note),
      contact: rsvp.contactName.trim()
        ? {
            name: rsvp.contactName.trim(),
            relation: optional(rsvp.contactRelation),
            whatsapp: isWhatsapp(whatsapp) ? whatsapp : undefined,
          }
        : undefined,
    },
    gallery:
      photos.gallery.length > 0
        ? { photos: photos.gallery.map((item) => photo(item, placeholders)) }
        : undefined,
    closing: words.closing.trim()
      ? { message: words.closing.trim(), urduMessage: optional(words.urduClosing) }
      : undefined,
    design: {
      templateId: design.templateId,
      palette: palettes.includes(design.palette) ? design.palette : undefined,
    },
  };
}

/** The site the live preview shows: the draft with stand-ins, validated. */
export function previewSite(
  draft: SiteDraft,
  options: Omit<ToSiteOptions, "placeholders">,
): { ok: true; site: WeddingSite } | { ok: false; problem: string } {
  const result = weddingSiteSchema.safeParse(
    draftToSite(draft, { ...options, placeholders: true }),
  );
  return result.success
    ? { ok: true, site: result.data }
    : { ok: false, problem: z.prettifyError(result.error) };
}
