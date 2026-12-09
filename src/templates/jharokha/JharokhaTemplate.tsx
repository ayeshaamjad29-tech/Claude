import { eventsInOrder } from "@/content/derive";
import type { TemplateProps } from "../types";
import { Events } from "./components/Events";
import { Footer } from "./components/Footer";
import { Gallery } from "./components/Gallery";
import { Hero } from "./components/Hero";
import { Rsvp } from "./components/Rsvp";
import { RsvpLink } from "./components/RsvpLink";
import { Story } from "./components/Story";
import { bodoni, gulzar } from "./fonts";

const NIGHT = "var(--jh-night)";
const PAPER = "var(--jh-paper)";

/**
 * Jharokha: an evening under the shaadi lights. Every word and photo comes
 * from `site`; this file only decides how they are arranged and dressed.
 *
 * Sections alternate between night and paper grounds, and each one hangs
 * from the section above it on a scalloped jhalar in that section's colour.
 * Story, gallery and RSVP are optional, so the order is worked out here.
 */
export function JharokhaTemplate({ site, mode = "live" }: TemplateProps) {
  const events = eventsInOrder(site);
  const lastEventGround = `var(--jh-mood-${events[events.length - 1].kind})`;
  const gallery = site.gallery && site.gallery.photos.length > 0 ? site.gallery : null;
  const aboveRsvp = gallery ? NIGHT : lastEventGround;
  const aboveFooter = site.rsvp.enabled ? PAPER : aboveRsvp;

  return (
    <div
      className={`jharokha ${bodoni.variable} ${gulzar.variable} min-h-dvh bg-jh-paper font-sans text-jh-ink`}
      data-palette={site.design.palette}
    >
      <Hero site={site} />
      <main>
        {site.story ? <Story story={site.story} /> : null}
        <Events site={site} hangFrom={site.story ? undefined : NIGHT} />
        {gallery ? <Gallery gallery={gallery} hangFrom={lastEventGround} /> : null}
        <Rsvp site={site} hangFrom={aboveRsvp} preview={mode === "preview"} />
      </main>
      <Footer site={site} hangFrom={aboveFooter} />
      {site.rsvp.enabled ? <RsvpLink /> : null}
    </div>
  );
}
