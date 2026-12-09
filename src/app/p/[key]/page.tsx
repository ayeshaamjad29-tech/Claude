import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { ShaadiVerseMark } from "@/components/brand/ShaadiVerseMark";
import { getDraftByPreviewKey } from "@/builder/drafts";
import { previewSite } from "@/builder/to-site";
import { todayIn } from "@/lib/datetime";
import { getTemplate } from "@/templates/registry";

/*
 * A couple's family preview link: their website before it is published,
 * always showing the latest draft. Private to whoever has the link, so it is
 * never indexed and its address is never sent to other sites.
 */
export const metadata: Metadata = {
  title: "Wedding website preview",
  robots: { index: false, follow: false },
  referrer: "no-referrer",
};

export default function FamilyPreviewPage({ params }: PageProps<"/p/[key]">) {
  return (
    <Suspense
      fallback={<p className="p-8 text-center text-sv-muted">Opening the preview…</p>}
    >
      <FamilyPreview params={params} />
    </Suspense>
  );
}

async function FamilyPreview({ params }: { params: Promise<{ key: string }> }) {
  const { key } = await params;
  const loaded = await getDraftByPreviewKey(key);
  if (!loaded) notFound();

  const result = previewSite(loaded.draft, {
    siteId: loaded.siteId,
    today: todayIn(loaded.draft.couple.timeZone || "Asia/Karachi"),
  });
  if (!result.ok) notFound();

  const Template = getTemplate(result.site.design.templateId).render;
  return (
    <>
      <aside
        aria-label="About this preview"
        className="flex items-center justify-center gap-3 bg-sv-indigo px-4 py-2.5 text-center text-sm text-sv-pearl"
      >
        <ShaadiVerseMark className="size-5 shrink-0 text-sv-gold" />
        <p>
          <strong className="font-medium">A preview for family.</strong> This website
          isn&apos;t published yet, so some details may still change.
        </p>
      </aside>
      <Template site={result.site} mode="preview" />
    </>
  );
}
