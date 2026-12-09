import { Urdu } from "./Urdu";

/** An English heading paired with its Urdu equivalent, as on a bilingual card. */
export function SectionHeading({
  id,
  title,
  urduTitle,
  tone = "paper",
}: {
  id: string;
  title: string;
  urduTitle?: string;
  tone?: "paper" | "night";
}) {
  return (
    <div className="flex flex-wrap items-end gap-x-5 gap-y-1">
      <h2
        id={id}
        className="font-jh-display text-[2.5rem] leading-[1.1] sm:text-[3.25rem]"
      >
        {title}
      </h2>
      {urduTitle ? (
        <Urdu
          className={`text-2xl sm:text-[1.75rem] ${tone === "paper" ? "text-jh-gold-ink" : "text-jh-gold"}`}
        >
          {urduTitle}
        </Urdu>
      ) : null}
    </div>
  );
}
