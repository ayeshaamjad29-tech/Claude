import { eventsInOrder } from "@/content/derive";
import type { WeddingSite } from "@/content/schema";
import { formatCalendarDate, formatTime } from "@/lib/datetime";
import { Jhalar } from "./Jhalar";
import { RsvpForm, type RsvpFormProps } from "./RsvpForm";
import { SectionHeading } from "./SectionHeading";

export function Rsvp({
  site,
  hangFrom,
  preview = false,
}: {
  site: WeddingSite;
  hangFrom: string;
  /** In the builder's preview there is no guest list yet: show what guests will see. */
  preview?: boolean;
}) {
  const { rsvp } = site;
  if (!rsvp.enabled) return null;

  const weekdayDate = new Intl.DateTimeFormat("en-GB", {
    weekday: "long",
    day: "numeric",
    month: "long",
    timeZone: site.timeZone,
  });
  const [first, second] = site.partners;

  const props: RsvpFormProps = {
    siteSlug: site.slug,
    coupleNames: `${first.firstName} and ${second.firstName}`,
    askDietary: rsvp.askDietaryRequirements,
    events: eventsInOrder(site).map((event) => ({
      id: event.id,
      name: event.name,
      when: `${weekdayDate.format(new Date(event.startsAt))}, ${formatTime(event.startsAt, site.timeZone)}`,
    })),
    contact: rsvp.contact
      ? {
          name: rsvp.contact.name,
          relation: rsvp.contact.relation,
          whatsappUrl: rsvp.contact.whatsapp
            ? `https://wa.me/${rsvp.contact.whatsapp.replace("+", "")}`
            : undefined,
        }
      : undefined,
  };

  return (
    <section
      id="rsvp"
      data-section="rsvp"
      aria-labelledby="jh-rsvp"
      className="relative scroll-mt-2 bg-jh-paper text-jh-ink"
    >
      <Jhalar fill={hangFrom} bead="var(--jh-gold)" />
      <div className="mx-auto max-w-3xl px-5 pt-24 pb-24 sm:pt-28 sm:pb-28">
        <SectionHeading id="jh-rsvp" title="RSVP" urduTitle="شرکت کی تصدیق" />
        {rsvp.note ? (
          <p className="mt-5 max-w-[46ch] text-lg leading-relaxed text-jh-ink-muted">
            {rsvp.note}
          </p>
        ) : null}
        <p className="mt-3 text-lg font-medium">
          Please reply by {formatCalendarDate(rsvp.deadline)}.
        </p>

        <div className="mt-10">
          {preview ? (
            <div className="max-w-md rounded-2xl border border-dashed border-jh-ink/30 bg-white/60 px-6 py-5">
              <p className="text-lg font-medium">
                Guests reply here with their invitation code.
              </p>
              <p className="mt-2 leading-relaxed text-jh-ink-muted">
                Each household sees only the events it is invited to. Replies open once
                your website is published.
              </p>
            </div>
          ) : (
            // The ?invite= code is read in the browser, so the page itself stays static.
            <RsvpForm {...props} />
          )}
        </div>
      </div>
    </section>
  );
}
