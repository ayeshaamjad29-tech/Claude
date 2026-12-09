import type { WeddingSite } from "@/content/schema";
import { Jhalar } from "./Jhalar";
import { SectionHeading } from "./SectionHeading";

type Story = NonNullable<WeddingSite["story"]>;

export function Story({ story }: { story: Story }) {
  return (
    <section
      aria-labelledby="jh-story"
      data-section="story"
      className="relative bg-jh-paper text-jh-ink"
    >
      <Jhalar fill="var(--jh-night)" bead="var(--jh-gold)" />

      <div className="mx-auto grid max-w-6xl gap-x-16 gap-y-14 px-5 pt-20 pb-20 sm:pt-28 sm:pb-28 lg:grid-cols-12">
        <div className="lg:col-span-7">
          <SectionHeading
            id="jh-story"
            title={story.title ?? "Our story"}
            urduTitle={story.urduTitle ?? "ہماری کہانی"}
          />
          <p className="mt-8 max-w-[32ch] font-jh-display text-[1.625rem] leading-[1.35] sm:text-[1.875rem]">
            {story.lede}
          </p>
          {story.paragraphs.map((paragraph) => (
            <p
              key={paragraph.slice(0, 32)}
              className="mt-6 max-w-[36rem] text-lg leading-[1.7] text-jh-ink-muted"
            >
              {paragraph}
            </p>
          ))}
        </div>

        {story.milestones.length > 0 ? (
          <ol className="relative self-start border-l border-jh-gold-ink/40 lg:col-span-5 lg:mt-[5.5rem]">
            {story.milestones.map((milestone) => (
              <li
                key={milestone.when + milestone.title}
                className="relative pb-10 pl-8 last:pb-0"
              >
                <span
                  aria-hidden
                  className="absolute top-[0.85rem] -left-[5px] size-[9px] rotate-45 bg-jh-gold-ink"
                />
                <p className="font-jh-display text-[1.75rem] leading-none text-jh-gold-ink italic">
                  {milestone.when}
                </p>
                <h3 className="mt-3 text-lg font-medium">{milestone.title}</h3>
                <p className="mt-1 leading-relaxed text-jh-ink-muted">{milestone.text}</p>
              </li>
            ))}
          </ol>
        ) : null}
      </div>
    </section>
  );
}
