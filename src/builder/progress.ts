import type { EventDraft, SiteDraft } from "./draft";

/**
 * What a draft still needs before it can be published, step by step. Plain
 * functions with no dependencies, so the builder runs them in the browser as
 * the couple types, and the server runs the same ones.
 */

export type StepId =
  "couple" | "events" | "words" | "rsvp" | "design" | "photos" | "share";

export interface Issue {
  step: StepId;
  /** The id of the field to take the couple to, when there is one. */
  field?: string;
  message: string;
}

const DATE = /^\d{4}-\d{2}-\d{2}$/;
const TIME = /^([01]\d|2[0-3]):[0-5]\d$/;
const WHATSAPP = /^\+\d{8,15}$/;

/** A real calendar date written YYYY-MM-DD. */
export function isDate(value: string) {
  if (!DATE.test(value)) return false;
  const date = new Date(`${value}T00:00:00Z`);
  return !Number.isNaN(date.getTime()) && date.toISOString().startsWith(value);
}

export const isTime = (value: string) => TIME.test(value);

/**
 * "+92 300 123-4567" → "+923001234567". Pakistani mobiles as people write
 * them at home ("0300 1234567") and the "0092" prefix become +92 too.
 * Anything else is left as typed, without spaces.
 */
export function normaliseWhatsapp(value: string) {
  const compact = value.replace(/[\s\-().]/g, "");
  if (/^03\d{9}$/.test(compact)) return `+92${compact.slice(1)}`;
  if (/^00\d/.test(compact)) return `+${compact.slice(2)}`;
  return compact;
}
export const isWhatsapp = (value: string) => WHATSAPP.test(normaliseWhatsapp(value));

export function isWebLink(value: string) {
  try {
    const url = new URL(value);
    return url.protocol === "https:" || url.protocol === "http:";
  } catch {
    return false;
  }
}

/** How the builder refers to each partner, in the order they appear on the site. */
export const partnerRoles = ["bride", "groom"] as const;

/** The earliest event date, YYYY-MM-DD, or null. */
export function firstEventDate(draft: SiteDraft) {
  const dates = draft.events.list
    .map((event) => event.date)
    .filter(isDate)
    .sort();
  return dates[0] ?? null;
}

export function eventLabel(event: EventDraft) {
  return event.name.trim() || "this event";
}

/** Problems with one field's format, shown next to it once the couple has typed. */
export const formatProblems = {
  mapUrl: (value: string) =>
    value.trim() && !isWebLink(value.trim())
      ? "Paste the whole link, starting with https://"
      : null,
  whatsapp: (value: string) =>
    value.trim() && !isWhatsapp(value)
      ? "Use the country code, such as +44 7700 900123, or a Pakistani mobile such as 0300 1234567"
      : null,
};

export function draftIssues(draft: SiteDraft): Issue[] {
  const issues: Issue[] = [];
  const { couple, events, words, rsvp, photos } = draft;

  couple.partners.forEach((partner, index) => {
    const role = partnerRoles[index];
    if (!partner.firstName.trim()) {
      issues.push({
        step: "couple",
        field: `partner-${index}-firstName`,
        message: `Add the ${role}'s first name`,
      });
    }
    if (!partner.fullName.trim()) {
      issues.push({
        step: "couple",
        field: `partner-${index}-fullName`,
        message: `Add the ${role}'s full name`,
      });
    }
  });
  if (!couple.city.trim()) {
    issues.push({
      step: "couple",
      field: "couple-city",
      message: "Add the wedding city",
    });
  }

  if (events.list.length === 0) {
    issues.push({
      step: "events",
      field: "add-event",
      message: "Add at least one event",
    });
  }
  for (const event of events.list) {
    const label = eventLabel(event);
    const at = (field: string) => `event-${event.id}-${field}`;
    if (!event.name.trim())
      issues.push({ step: "events", field: at("name"), message: "Name each event" });
    if (!isDate(event.date))
      issues.push({
        step: "events",
        field: at("date"),
        message: `Add a date for ${label}`,
      });
    if (!isTime(event.startTime))
      issues.push({
        step: "events",
        field: at("startTime"),
        message: `Add a start time for ${label}`,
      });
    if (!event.venue.name.trim())
      issues.push({
        step: "events",
        field: at("venueName"),
        message: `Add the venue for ${label}`,
      });
    if (!event.venue.address.trim())
      issues.push({
        step: "events",
        field: at("venueAddress"),
        message: `Add the venue's address for ${label}`,
      });
    const mapProblem = formatProblems.mapUrl(event.venue.mapUrl);
    if (mapProblem)
      issues.push({
        step: "events",
        field: at("mapUrl"),
        message: `Check the map link for ${label}`,
      });
  }

  if (!words.message.trim()) {
    issues.push({
      step: "words",
      field: "words-message",
      message: "Add the invitation message",
    });
  }

  if (rsvp.enabled) {
    const first = firstEventDate(draft);
    if (!isDate(rsvp.deadline)) {
      issues.push({
        step: "rsvp",
        field: "rsvp-deadline",
        message: "Choose a reply-by date",
      });
    } else if (first && rsvp.deadline > first) {
      issues.push({
        step: "rsvp",
        field: "rsvp-deadline",
        message: "The reply-by date is after the first event",
      });
    }
    if (formatProblems.whatsapp(rsvp.contactWhatsapp)) {
      issues.push({
        step: "rsvp",
        field: "rsvp-contactWhatsapp",
        message: "Check the WhatsApp number for questions",
      });
    }
  }

  if (!photos.hero) {
    issues.push({ step: "photos", field: "photos-hero", message: "Add your main photo" });
  } else if (!photos.hero.alt.trim()) {
    issues.push({
      step: "photos",
      field: photoFieldId(photos.hero.id, "alt"),
      message: "Describe your main photo for guests who can't see it",
    });
  }
  photos.gallery.forEach((photo, index) => {
    if (!photo.alt.trim()) {
      issues.push({
        step: "photos",
        field: photoFieldId(photo.id, "alt"),
        message: `Describe gallery photo ${index + 1}`,
      });
    }
  });

  return issues;
}

/** The id of a field that edits one photo, such as its description. */
export const photoFieldId = (photoId: string, field: "alt" | "caption") =>
  `photo-${photoId}-${field}`;
