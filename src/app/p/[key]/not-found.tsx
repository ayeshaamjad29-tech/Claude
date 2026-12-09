import { ShaadiVerseMark } from "@/components/brand/ShaadiVerseMark";

export default function PreviewLinkNotFound() {
  return (
    <main className="grid min-h-dvh place-items-center bg-sv-indigo px-6 text-sv-pearl">
      <div className="max-w-md text-center">
        <ShaadiVerseMark className="mx-auto size-10 text-sv-gold" />
        <h1 className="mt-8 font-brand text-3xl">This preview link isn&apos;t open</h1>
        <p className="mt-4 leading-relaxed text-sv-pearl/75">
          The couple may have turned it off or made a new one. Ask them to send you the
          latest link.
        </p>
      </div>
    </main>
  );
}
