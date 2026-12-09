import type { TemplateProps } from "../types";
import { Footer } from "./components/Footer";
import { Hero } from "./components/Hero";
import { Story } from "./components/Story";
import { bodoni, gulzar } from "./fonts";

/**
 * Jharokha: an evening under the shaadi lights. Every word and photo comes
 * from `site`; this file only decides how they are arranged and dressed.
 */
export function JharokhaTemplate({ site }: TemplateProps) {
  return (
    <div
      className={`jharokha ${bodoni.variable} ${gulzar.variable} min-h-dvh bg-jh-paper font-sans text-jh-ink`}
      data-palette={site.design.palette}
    >
      <Hero site={site} />
      <main>
        {site.story ? <Story story={site.story} /> : null}
        {/* Batch 2: events programme, RSVP and gallery. */}
      </main>
      <Footer site={site} />
    </div>
  );
}
