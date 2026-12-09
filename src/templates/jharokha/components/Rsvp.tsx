import { Suspense } from "react";
import { eventsInOrder } from "@/content/derive";
import type { WeddingSite } from "@/content/schema";
import { formatCalendarDate, formatTime } from "@/lib/datetime";
import { Jhalar } from "./Jhalar";
import { RsvpForm, RsvpFormFromLink, type RsvpFormProps } from "./RsvpForm";
import { SectionHeading } from "./SectionHeading";

export function Rsvp({ site, hangFrom }: { site: WeddingSite; hangFrom: string }) {
  const { rsvp } = site;
  if (!rsvp.enabled) return null;

  const weekdayDate = new Intl.DateTimeFormat("en-GB", {
    weekday: "long",
    day: "numeric",
    month: "long",
    timeZone: site.timeZone,
  });
  const [first, second] = site.partners;

  const props: Omit<RsvpFormProps, "initialCode"> = {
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
          {/* The ?invite= code is read in the browser, so the page itself stays static. */}
          <Suspense fallback={<RsvpForm {...props} initialCode={null} />}>
            <RsvpFormFromLink {...props} />
          </Suspense>
        </div>
      </div>
    </section>
  );
}
