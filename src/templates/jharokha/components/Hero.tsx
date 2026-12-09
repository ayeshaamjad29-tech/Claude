import type { CSSProperties } from "react";
import { celebrationDates, countdownEvent, coupleNames } from "@/content/derive";
import type { WeddingSite } from "@/content/schema";
import { formatLongDate } from "@/lib/datetime";
import { ArchPhoto } from "./ArchPhoto";
import { Countdown } from "./Countdown";
import { nameWidthEm } from "../name-width";
import { Urdu } from "./Urdu";

/**
 * Names wider than this stack on phones: on a 320px screen a side-by-side
 * pair would otherwise drop below about 34px, too small for the couple.
 */
const STACK_ABOVE_EM = 3.3;

/**
 * Composed like a shaadi card: invocation, invitation, then the couple. On
 * wide screens the names flank the arch symmetrically, as in Mughal façades.
 */
export function Hero({ site }: { site: WeddingSite }) {
  const [first, second] = site.partners;
  const { invocation, message } = site.invitation;
  const target = countdownEvent(site);
  const hasUrduNames = Boolean(first.urduName && second.urduName);

  // Names are sized from their measured width so they never break mid-word.
  // Both sit in equal columns, so the wider one sets the size. On phones, a
  // pair too wide to share one line is stacked, as on a card.
  const widest = Math.max(nameWidthEm(first.firstName), nameWidthEm(second.firstName));
  const nameSizing = { "--jh-name-em": widest } as CSSProperties;

  return (
    <header
      id="jh-hero"
      data-section="hero"
      className="relative isolate overflow-hidden bg-jh-night pb-16 text-jh-on-night sm:pb-20"
    >
      <div
        aria-hidden
        className="jh-jaali absolute inset-0 -z-10 opacity-[0.13] [mask-image:radial-gradient(ellipse_70%_60%_at_50%_45%,black,transparent)]"
      />
      <div
        aria-hidden
        className="absolute inset-x-0 top-[12%] -z-10 mx-auto aspect-square max-w-3xl rounded-full bg-[radial-gradient(closest-side,rgba(232,137,28,0.22),transparent)]"
      />

      <div className="mx-auto max-w-6xl px-5 pt-8 sm:pt-12">
        {invocation ? (
          <p className="text-center">
            <Urdu className="text-xl text-jh-gold sm:text-2xl">{invocation.text}</Urdu>
            <span className="sr-only"> ({invocation.translation})</span>
          </p>
        ) : null}
        <p className="mx-auto mt-2 max-w-[30ch] text-center text-[0.9375rem] leading-relaxed text-jh-on-night-muted sm:text-base">
          {message}
        </p>

        <h1 className="sr-only">{coupleNames(site)}</h1>

        <div
          className="jh-hero-grid mt-16"
          data-names={widest > STACK_ABOVE_EM ? "stacked" : "row"}
          style={nameSizing}
        >
          <div className="[grid-area:arch] w-[min(76vw,21rem)] justify-self-center lg:w-(--jh-arch-width)">
            <ArchPhoto photo={site.hero.photo} sizes="(min-width: 1024px) 24vw, 76vw" />
          </div>

          <span
            aria-hidden
            className="jh-name [grid-area:one] text-right motion-safe:animate-[jh-rise_0.9s_ease-out_1.2s_both]"
          >
            {first.firstName}
          </span>
          <span
            aria-hidden
            className="jh-amp [grid-area:amp] motion-safe:animate-[jh-rise_0.9s_ease-out_1.35s_both]"
          >
            &amp;
          </span>
          <span
            aria-hidden
            className="jh-name [grid-area:two] text-left motion-safe:animate-[jh-rise_0.9s_ease-out_1.2s_both]"
          >
            {second.firstName}
          </span>

          {[first, second].map((partner, index) => (
            <p
              key={partner.fullName}
              className={`jh-parents ${index === 0 ? "[grid-area:p1] lg:text-right" : "[grid-area:p2] lg:text-left"}`}
            >
              <span className="block text-jh-on-night">{partner.fullName}</span>
              {partner.parents ? (
                <span className="block text-jh-on-night-muted">{partner.parents}</span>
              ) : null}
            </p>
          ))}

          {hasUrduNames ? (
            <Urdu
              as="p"
              className="[grid-area:urdu] text-center text-2xl text-jh-gold sm:text-3xl"
            >
              {first.urduName} اور {second.urduName}
            </Urdu>
          ) : null}
        </div>

        <p className="mt-10 text-center font-jh-display text-xl sm:text-2xl lg:mt-6">
          {site.city}, {celebrationDates(site)}
        </p>
        <div className="mx-auto mt-3 max-w-xl">
          <Countdown
            eventName={target.name}
            startsAt={target.startsAt}
            endsAt={target.endsAt}
            dateLabel={formatLongDate(target.startsAt, site.timeZone)}
          />
        </div>
      </div>
    </header>
  );
}
