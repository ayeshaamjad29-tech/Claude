import { notFound } from "next/navigation";
import { Suspense } from "react";
import { getDraftByKey } from "@/builder/drafts";
import { previewSite } from "@/builder/to-site";
import { PreviewBridge } from "@/builder/ui/PreviewBridge";
import { todayIn } from "@/lib/datetime";
import { getTemplate } from "@/templates/registry";

/**
 * The couple's website exactly as guests will see it, rendered from the
 * draft with stand-ins for anything not filled in yet. Shown in the builder's
 * preview pane and in a tab of its own. Always fresh: never cached.
 */
export default function DraftPreviewPage({ params }: PageProps<"/build/[key]/preview">) {
  return (
    <Suspense
      fallback={<p className="p-8 text-center text-sv-muted">Loading preview…</p>}
    >
      <Preview params={params} />
    </Suspense>
  );
}

async function Preview({ params }: { params: Promise<{ key: string }> }) {
  const { key } = await params;
  const loaded = await getDraftByKey(key);
  if (!loaded) notFound();

  const timeZone = loaded.draft.couple.timeZone || "Asia/Karachi";
  const result = previewSite(loaded.draft, {
    siteId: loaded.siteId,
    today: todayIn(timeZone),
  });
  if (!result.ok) {
    return (
      <main className="mx-auto max-w-lg p-8">
        <h1 className="font-brand text-2xl">The preview can&apos;t show this yet</h1>
        <p className="mt-3 text-sv-muted">
          Something in the builder doesn&apos;t fit a website yet. Your changes are saved;
          this is what needs a look:
        </p>
        <pre className="mt-4 overflow-auto rounded-xl bg-white p-4 text-sm whitespace-pre-wrap">
          {result.problem}
        </pre>
        <PreviewBridge />
      </main>
    );
  }

  const Template = getTemplate(result.site.design.templateId).render;
  return (
    <>
      <Template site={result.site} mode="preview" />
      <PreviewBridge />
    </>
  );
}
