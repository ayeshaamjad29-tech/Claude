import type { Metadata } from "next";
import Link from "next/link";
import { startWebsite } from "@/builder/actions";
import { DeviceDraftList } from "@/builder/ui/DeviceDraftList";
import { ShaadiVerseMark } from "@/components/brand/ShaadiVerseMark";

export const metadata: Metadata = {
  title: "Create your wedding website",
  description:
    "Build a wedding website for your Mehndi, Nikkah, Baraat and Walima, with RSVPs by family invitation code.",
};

const outline = [
  ["The couple", "Your names, families and city"],
  ["Events", "Every function, its venue, map link and dress code"],
  ["Words", "Your invitation, your story and a closing line"],
  ["RSVP", "Reply-by date, guest limits and who to ask"],
] as const;

export default function BuildStartPage() {
  return (
    <main className="min-h-dvh bg-sv-indigo text-sv-pearl">
      <div className="mx-auto max-w-3xl px-6 py-12 sm:py-20">
        <Link href="/" className="inline-flex items-center gap-3">
          <ShaadiVerseMark className="size-9 text-sv-gold" />
          <span className="font-brand text-3xl leading-none">ShaadiVerse</span>
        </Link>

        <h1 className="mt-14 max-w-[18ch] font-brand text-4xl leading-[1.15] sm:text-5xl">
          Create your wedding website
        </h1>
        <p className="mt-6 max-w-xl text-lg leading-relaxed text-sv-pearl/75">
          Fill in your wedding step by step and watch your website take shape beside you,
          exactly as guests will see it.
        </p>

        <ol className="mt-10 grid gap-3 sm:grid-cols-2">
          {outline.map(([title, text], index) => (
            <li
              key={title}
              className="flex gap-4 rounded-2xl border border-white/10 bg-white/5 p-4"
            >
              <span
                aria-hidden
                className="grid size-8 shrink-0 place-items-center rounded-full border border-sv-gold/60 text-sm text-sv-gold"
              >
                {index + 1}
              </span>
              <span>
                <span className="block font-medium">{title}</span>
                <span className="block text-sm text-sv-pearl/70">{text}</span>
              </span>
            </li>
          ))}
        </ol>

        <form action={startWebsite} className="mt-10">
          <button
            type="submit"
            className="inline-flex min-h-13 items-center rounded-full bg-sv-gold px-8 text-lg font-medium text-sv-ink transition-colors hover:bg-[#ecc576]"
          >
            Start your website
          </button>
        </form>
        <p className="mt-4 max-w-xl text-sm leading-relaxed text-sv-pearl/70">
          No account needed. Everything is saved as you go, and the builder&apos;s address
          is your private link back to it, so bookmark it.
        </p>

        <DeviceDraftList />
      </div>
    </main>
  );
}
