/**
 * Date and time formatting, always in the wedding's own time zone so that a
 * guest opening the site in Toronto still reads "8:00 PM" for an 8 PM Baraat
 * in Lahore.
 */

type DateInput = string | Date;

const toDate = (value: DateInput) =>
  typeof value === "string" ? new Date(value) : value;

/** "Saturday 23 January 2027" */
export function formatLongDate(value: DateInput, timeZone: string) {
  return new Intl.DateTimeFormat("en-GB", {
    weekday: "long",
    day: "numeric",
    month: "long",
    year: "numeric",
    timeZone,
  }).format(toDate(value));
}

/** "21–24 January 2027", collapsing shared months and years. */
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

/** "7:30 PM to 12:30 AM", or just the start time when there is no end. */
export function formatTimeSpan(
  start: DateInput,
  end: DateInput | undefined,
  timeZone: string,
) {
  const from = formatTime(start, timeZone);
  return end ? `${from} to ${formatTime(end, timeZone)}` : from;
}

/** The parts of a date a template may want to set separately. */
export function dateParts(value: DateInput, timeZone: string) {
  const parts = new Intl.DateTimeFormat("en-GB", {
    weekday: "long",
    day: "numeric",
    month: "long",
    year: "numeric",
    timeZone,
  }).formatToParts(toDate(value));
  const get = (type: Intl.DateTimeFormatPartTypes) =>
    parts.find((part) => part.type === type)?.value ?? "";
  return {
    weekday: get("weekday"),
    day: get("day"),
    month: get("month"),
    year: get("year"),
  };
}

/** The zone's offset from GMT on a given date, such as "GMT+5". */
export function gmtOffset(value: DateInput, timeZone: string) {
  return (
    new Intl.DateTimeFormat("en-US", { timeZone, timeZoneName: "shortOffset" })
      .formatToParts(toDate(value))
      .find((part) => part.type === "timeZoneName")?.value ?? timeZone
  );
}

/** Minutes the zone is ahead of UTC at an instant (300 for Pakistan). */
function offsetMinutes(instant: number, timeZone: string) {
  const parts = new Intl.DateTimeFormat("en-US", {
    timeZone,
    hourCycle: "h23",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
  }).formatToParts(new Date(instant));
  const get = (type: Intl.DateTimeFormatPartTypes) =>
    Number(parts.find((part) => part.type === type)?.value);
  const wall = Date.UTC(
    get("year"),
    get("month") - 1,
    get("day"),
    get("hour"),
    get("minute"),
  );
  return Math.round((wall - instant) / 60_000);
}

/**
 * A wall-clock date and time in a time zone, as an ISO 8601 string with that
 * zone's offset on the day: ("2027-03-19", "17:00", "Asia/Karachi") →
 * "2027-03-19T17:00:00+05:00". Daylight saving is accounted for.
 */
export function zonedDateTimeToIso(date: string, time: string, timeZone: string) {
  const [year, month, day] = date.split("-").map(Number);
  const [hour, minute] = time.split(":").map(Number);
  const wall = Date.UTC(year, month - 1, day, hour, minute);
  let offset = offsetMinutes(wall, timeZone);
  // Near a daylight-saving change the first guess can be an hour out.
  const corrected = offsetMinutes(wall - offset * 60_000, timeZone);
  if (corrected !== offset) offset = corrected;
  const sign = offset < 0 ? "-" : "+";
  const pad = (n: number) => String(n).padStart(2, "0");
  const abs = Math.abs(offset);
  return `${date}T${time}:00${sign}${pad(Math.floor(abs / 60))}:${pad(abs % 60)}`;
}

/** A calendar date moved by whole days: ("2027-01-31", 1) → "2027-02-01". */
export function addDays(date: string, days: number) {
  const moved = new Date(`${date}T00:00:00Z`);
  moved.setUTCDate(moved.getUTCDate() + days);
  return moved.toISOString().slice(0, 10);
}

/** Today's date in a time zone, YYYY-MM-DD. */
export function todayIn(timeZone: string, now = new Date()) {
  return new Intl.DateTimeFormat("en-CA", { timeZone }).format(now);
}
