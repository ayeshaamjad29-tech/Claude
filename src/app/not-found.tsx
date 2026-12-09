import Link from "next/link";
import { ShaadiVerseMark } from "@/components/brand/ShaadiVerseMark";

export default function NotFound() {
  return (
    <main className="grid min-h-dvh place-items-center bg-sv-indigo px-6 text-sv-pearl">
      <div className="max-w-md text-center">
        <ShaadiVerseMark className="mx-auto size-10 text-sv-gold" />
        <h1 className="mt-8 font-brand text-3xl">
          We couldn&apos;t find that wedding website
        </h1>
        <p className="mt-4 leading-relaxed text-sv-pearl/75">
          Check the link the couple shared with you. The end of the address is usually the
          couple&apos;s names, such as /w/zara-and-rayan.
        </p>
        <Link
          href="/"
          className="mt-8 inline-block rounded-full bg-sv-gold px-6 py-3 font-medium text-sv-ink"
        >
          Go to ShaadiVerse
        </Link>
      </div>
    </main>
  );
}
