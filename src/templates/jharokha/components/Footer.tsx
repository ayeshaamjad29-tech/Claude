import { MadeWithShaadiVerse } from "@/components/brand/MadeWithShaadiVerse";
import { celebrationDates, coupleNames } from "@/content/derive";
import type { WeddingSite } from "@/content/schema";
import { Jhalar } from "./Jhalar";
import { Urdu } from "./Urdu";

/** Closes like a shaadi card, with the family's "awaiting your arrival". */
export function Footer({ site, hangFrom }: { site: WeddingSite; hangFrom: string }) {
  return (
    <footer data-section="closing" className="relative bg-jh-night text-jh-on-night">
      <Jhalar fill={hangFrom} bead="var(--jh-gold)" />

      <div className="mx-auto max-w-3xl px-5 pt-24 pb-8 text-center">
        {site.closing ? (
          <>
            {site.closing.urduMessage ? (
              <Urdu as="p" className="text-3xl text-jh-gold sm:text-4xl">
                {site.closing.urduMessage}
              </Urdu>
            ) : null}
            <p className="mt-1 text-jh-on-night-muted">{site.closing.message}</p>
          </>
        ) : null}

        <p className="mt-10 font-jh-display text-4xl sm:text-5xl">{coupleNames(site)}</p>
        <p className="mt-3 text-jh-on-night-muted">
          {site.city}, {celebrationDates(site)}
        </p>

        <div className="mt-20 border-t border-jh-gold/20 pt-6">
          <MadeWithShaadiVerse className="text-jh-on-night-muted hover:text-jh-on-night" />
        </div>
      </div>
    </footer>
  );
}
