import { celebrationDaySpan, countInWords, eventsInOrder } from "@/content/derive";
import type { EventKind, WeddingEvent, WeddingSite } from "@/content/schema";
import { dateParts, formatTimeSpan, gmtOffset } from "@/lib/datetime";
import { mapLink } from "@/lib/maps";
import { Jhalar } from "./Jhalar";
import { SectionHeading } from "./SectionHeading";
import { Urdu } from "./Urdu";

const capitalise = (s: string) => s.charAt(0).toUpperCase() + s.slice(1);

function summary(site: WeddingSite) {
  const events = site.events.length;
  const days = celebrationDaySpan(site);
  const offset = gmtOffset(site.events[0].startsAt, site.timeZone);
  const span = days > 1 ? ` over ${countInWords(days)} days` : "";
  return `${capitalise(countInWords(events))} ${events === 1 ? "celebration" : "celebrations"}${span}. All times are ${site.city} time (${offset}).`;
}

/**
 * The programme, as a run of shamiana panels: each event is a full-width band
 * in its own traditional colours, hanging from the band before it.
 */
export function Events({
  site,
  hangFrom,
}: {
  site: WeddingSite;
  /** The ground above, when the programme hangs from it rather than following on from paper. */
  hangFrom?: string;
}) {
  const events = eventsInOrder(site);

  return (
    <section
      aria-labelledby="jh-events"
      data-section="events"
      className="relative bg-jh-paper text-jh-ink"
    >
      {hangFrom ? <Jhalar fill={hangFrom} bead="var(--jh-gold)" /> : null}
      <div className="mx-auto max-w-6xl px-5 pb-14 sm:pb-16">
        <div
          className={
            hangFrom ? "pt-24 sm:pt-28" : "border-t border-jh-gold-ink/25 pt-16 sm:pt-20"
          }
        >
          <SectionHeading id="jh-events" title="The celebrations" urduTitle="تقریبات" />
          <p className="mt-5 max-w-[42ch] text-lg leading-relaxed text-jh-ink-muted">
            {summary(site)}
          </p>
        </div>
      </div>

      <ol>
        {events.map((event, index) => (
          <EventBand
            key={event.id}
            event={event}
            previousKind={index === 0 ? null : events[index - 1].kind}
            timeZone={site.timeZone}
          />
        ))}
      </ol>
    </section>
  );
}

function EventBand({
  event,
  previousKind,
  timeZone,
}: {
  event: WeddingEvent;
  previousKind: EventKind | null;
  timeZone: string;
}) {
  const date = dateParts(event.startsAt, timeZone);
  const { venue, dressCode } = event;

  return (
    <li
      id={`event-${event.id}`}
      data-kind={event.kind}
      className="jh-mood relative scroll-mt-4 bg-(--mood-ground) text-(--mood-text)"
    >
      <Jhalar
        fill={previousKind ? `var(--jh-mood-${previousKind})` : "var(--jh-paper)"}
        bead="var(--jh-gold)"
      />

      <article className="mx-auto grid max-w-6xl gap-x-12 gap-y-10 px-5 pt-20 pb-16 sm:pt-24 sm:pb-20 lg:grid-cols-12">
        <time
          dateTime={event.startsAt}
          className="flex items-end gap-4 lg:col-span-3 lg:block"
        >
          <span className="font-jh-display text-[5.5rem] leading-[0.78] text-(--mood-accent) tabular-nums lg:text-[8.5rem]">
            {date.day}
          </span>
          <span className="pb-1 lg:mt-5 lg:block lg:pb-0">
            <span className="block text-lg">{date.weekday}</span>
            <span className="block text-(--mood-muted)">
              {date.month} {date.year}
            </span>
          </span>
        </time>

        <div className="lg:col-span-5">
          <div className="flex flex-wrap items-end gap-x-4">
            <h3 className="font-jh-display text-5xl leading-none sm:text-6xl">
              {event.name}
            </h3>
            {event.urduName ? (
              <Urdu className="text-3xl text-(--mood-accent) sm:text-4xl">
                {event.urduName}
              </Urdu>
            ) : null}
          </div>
          <p className="mt-4 font-jh-display text-2xl">
            {formatTimeSpan(event.startsAt, event.endsAt, timeZone)}
          </p>
          {event.hostedBy ? (
            <p className="mt-1 text-(--mood-muted)">Hosted by {event.hostedBy}</p>
          ) : null}
          {event.description ? (
            <p className="mt-6 max-w-[40ch] text-lg leading-relaxed">
              {event.description}
            </p>
          ) : null}
          {event.notes.length > 0 ? (
            <ul className="mt-4 space-y-1 text-(--mood-muted)">
              {event.notes.map((note) => (
                <li key={note}>{note}</li>
              ))}
            </ul>
          ) : null}
        </div>

        <dl className="space-y-9 border-t border-(--mood-rule) pt-9 lg:col-span-4 lg:border-t-0 lg:border-l lg:pt-0 lg:pl-10">
          <div>
            <dt className="text-sm text-(--mood-muted)">Venue</dt>
            <dd className="mt-2">
              <p className="text-lg font-medium">{venue.name}</p>
              <p className="text-(--mood-muted)">
                {venue.address}, {venue.city}
              </p>
              {venue.directions ? (
                <p className="mt-2 text-sm leading-relaxed text-(--mood-muted)">
                  {venue.directions}
                </p>
              ) : null}
              <a
                href={mapLink(venue)}
                target="_blank"
                rel="noopener noreferrer"
                className="mt-4 inline-flex min-h-11 items-center gap-2 rounded-full border border-(--mood-rule) px-4 text-sm font-medium transition-colors hover:bg-(--mood-wash)"
              >
                <svg viewBox="0 0 16 16" aria-hidden className="size-4 fill-current">
                  <path d="M8 1a5 5 0 0 0-5 5c0 3.6 4.3 8.4 4.5 8.6a.7.7 0 0 0 1 0C8.7 14.4 13 9.6 13 6a5 5 0 0 0-5-5Zm0 7a2 2 0 1 1 0-4 2 2 0 0 1 0 4Z" />
                </svg>
                Open in Google Maps
                <span className="sr-only">: {venue.name} (opens in a new tab)</span>
              </a>
            </dd>
          </div>

          {dressCode ? (
            <div>
              <dt className="text-sm text-(--mood-muted)">Dress code</dt>
              <dd className="mt-2">
                <p className="text-lg font-medium">{dressCode.summary}</p>
                {dressCode.palette.length > 0 ? (
                  <ul className="mt-4 flex flex-wrap gap-x-5 gap-y-3">
                    {dressCode.palette.map((swatch) => (
                      <li key={swatch.name} className="flex items-center gap-2 text-sm">
                        <span
                          aria-hidden
                          className="size-6 rounded-full ring-1 ring-(--mood-rule)"
                          style={{ backgroundColor: swatch.hex }}
                        />
                        {swatch.name}
                      </li>
                    ))}
                  </ul>
                ) : null}
                {dressCode.details ? (
                  <p className="mt-4 text-sm leading-relaxed text-(--mood-muted)">
                    {dressCode.details}
                  </p>
                ) : null}
              </dd>
            </div>
          ) : null}
        </dl>
      </article>
    </li>
  );
}
