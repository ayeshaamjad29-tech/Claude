import Link from "next/link";
import { ShaadiVerseMark } from "@/components/brand/ShaadiVerseMark";

export default function BuilderLinkNotFound() {
  return (
    <main className="grid min-h-dvh place-items-center bg-sv-indigo px-6 text-sv-pearl">
      <div className="max-w-md text-center">
        <ShaadiVerseMark className="mx-auto size-10 text-sv-gold" />
        <h1 className="mt-8 font-brand text-3xl">
          This builder link doesn&apos;t open a website
        </h1>
        <p className="mt-4 leading-relaxed text-sv-pearl/75">
          Check that you copied the whole link. If you started your website on this
          device, you&apos;ll find it on the builder&apos;s start page.
        </p>
        <Link
          href="/build"
          className="mt-8 inline-block rounded-full bg-sv-gold px-6 py-3 font-medium text-sv-ink"
        >
          Go to the builder
        </Link>
      </div>
    </main>
  );
}
