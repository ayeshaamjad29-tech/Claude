/**
 * Date and time formatting, always in the wedding's own time zone so that a
 * guest opening the site in Toronto still reads "8:00 PM" for an 8 PM Baraat
 * in Lahore.
 */

type DateInput = string | Date;

const toDate = (value: DateInput) =>
  typeof value === "string" ? new Date(value) : value;

/** "Saturday 27 February 2027" */
export function formatLongDate(value: DateInput, timeZone: string) {
  return new Intl.DateTimeFormat("en-GB", {
    weekday: "long",
    day: "numeric",
    month: "long",
    year: "numeric",
    timeZone,
  }).format(toDate(value));
}

/** "25–28 February 2027", collapsing shared months and years. */
export function formatDateRange(start: DateInput, end: DateInput, timeZone: string) {
  return new Intl.DateTimeFormat("en-GB", {
    day: "numeric",
    month: "long",
    year: "numeric",
    timeZone,
  }).formatRange(toDate(start), toDate(end));
}

/** "8:00 PM" */
export function formatTime(value: DateInput, timeZone: string) {
  return new Intl.DateTimeFormat("en-US", {
    hour: "numeric",
    minute: "2-digit",
    timeZone,
  }).format(toDate(value));
}

/** A calendar date such as "2027-01-31" written out: "31 January 2027". */
export function formatCalendarDate(isoDate: string) {
  return new Intl.DateTimeFormat("en-GB", {
    day: "numeric",
    month: "long",
    year: "numeric",
    timeZone: "UTC",
  }).format(new Date(`${isoDate}T00:00:00Z`));
}
