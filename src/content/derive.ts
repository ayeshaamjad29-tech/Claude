import { formatDateRange } from "@/lib/datetime";
import type { WeddingEvent, WeddingSite } from "./schema";

/**
 * Read-only views over wedding content that every template needs. Keeping
 * them here means templates stay purely presentational.
 */

export function eventsInOrder(site: WeddingSite): WeddingEvent[] {
  return [...site.events].sort((a, b) => Date.parse(a.startsAt) - Date.parse(b.startsAt));
}

export function countdownEvent(site: WeddingSite): WeddingEvent {
  const event = site.events.find((e) => e.id === site.countdownEventId);
  // The schema guarantees the id exists; this guards hand-built objects in tests.
  if (!event) throw new Error(`No event with id "${site.countdownEventId}"`);
  return event;
}

/** "Zara & Rayan" */
export function coupleNames(site: WeddingSite, joiner = "&") {
  const [first, second] = site.partners;
  return `${first.firstName} ${joiner} ${second.firstName}`;
}

/** The span of the celebrations, such as "25–28 February 2027". */
export function celebrationDates(site: WeddingSite) {
  const events = eventsInOrder(site);
  const first = events[0];
  const last = events[events.length - 1];
  return formatDateRange(first.startsAt, last.startsAt, site.timeZone);
}
