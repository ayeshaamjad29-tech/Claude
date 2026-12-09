"use client";

import { Fragment, useSyncExternalStore, type ReactNode } from "react";

const MINUTE = 60_000;
const HOUR = 60 * MINUTE;
const DAY = 24 * HOUR;
/** How long to say an event "is happening now" when no end time is given. */
const DEFAULT_DURATION = 5 * HOUR;

// The clock is an external store, read only on the client: the server render
// and the first client render show the event date, then the live countdown
// takes over without a hydration mismatch.
function subscribe(onChange: () => void) {
  const timer = setInterval(onChange, 1000);
  return () => clearInterval(timer);
}
/** The current minute. Stable between calls, so React only re-renders when it changes. */
const getMinute = () => Math.floor(Date.now() / MINUTE);
const getServerMinute = () => null;

const plural = (n: number, unit: string) => `${unit}${n === 1 ? "" : "s"}`;

type Part = { value: number; unit: string };

function remaining(ms: number): Part[] {
  const days = Math.floor(ms / DAY);
  const hours = Math.floor((ms % DAY) / HOUR);
  const minutes = Math.floor((ms % HOUR) / MINUTE);
  const parts: Part[] = [];
  if (days > 0) parts.push({ value: days, unit: plural(days, "day") });
  if (days > 0 || hours > 0) parts.push({ value: hours, unit: plural(hours, "hour") });
  parts.push({ value: minutes, unit: plural(minutes, "minute") });
  return parts;
}

export function Countdown({
  eventName,
  startsAt,
  endsAt,
  dateLabel,
}: {
  eventName: string;
  startsAt: string;
  endsAt?: string;
  /** Pre-formatted in the wedding's time zone, e.g. "Saturday 27 February 2027". */
  dateLabel: string;
}) {
  const minute = useSyncExternalStore(subscribe, getMinute, getServerMinute);
  const start = Date.parse(startsAt);
  const end = endsAt ? Date.parse(endsAt) : start + DEFAULT_DURATION;

  let content: ReactNode;
  if (minute === null) {
    content = (
      <>
        {eventName} on {dateLabel}
      </>
    );
  } else {
    // `now` is floored to the minute, so the sentence changes once a minute.
    const now = minute * MINUTE;
    if (now >= end) {
      content = <>Thank you for celebrating with us.</>;
    } else if (now >= start) {
      content = <>The {eventName} is happening now.</>;
    } else {
      const parts = remaining(start - now);
      content = (
        <>
          {parts.map((part, index) => (
            <Fragment key={part.unit}>
              <span className="whitespace-nowrap">
                <span className="font-jh-display text-[2.25rem] leading-none text-jh-gold tabular-nums sm:text-5xl">
                  {part.value}
                </span>{" "}
                {part.unit}
              </span>
              {index < parts.length - 2
                ? ", "
                : index === parts.length - 2
                  ? " and "
                  : " "}
            </Fragment>
          ))}
          <span className="whitespace-nowrap">until the {eventName}</span>
        </>
      );
    }
  }

  return (
    <p className="min-h-[3.5rem] text-center text-lg leading-[1.9] text-balance text-jh-on-night sm:min-h-16 sm:text-xl">
      {content}
    </p>
  );
}
