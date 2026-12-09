import { notFound } from "next/navigation";
import { Suspense, type ReactNode } from "react";
import { builderCopy } from "@/builder/copy";
import { getDraftByKey } from "@/builder/drafts";
import { BuilderProvider } from "@/builder/ui/BuilderProvider";
import { BuilderShell } from "@/builder/ui/BuilderShell";

/**
 * The builder for one wedding website. The draft is loaded once, when the
 * builder opens; from then on the browser holds it and autosaves changes, so
 * moving between steps is instant.
 */
export default function EditorLayout({ children, params }: LayoutProps<"/build/[key]">) {
  return (
    <Suspense fallback={<Loading />}>
      <Editor params={params}>{children}</Editor>
    </Suspense>
  );
}

async function Editor({
  params,
  children,
}: {
  params: Promise<{ key: string }>;
  children: ReactNode;
}) {
  const { key } = await params;
  const loaded = await getDraftByKey(key);
  if (!loaded) notFound();
  return (
    <BuilderProvider
      editKey={key}
      initialDraft={loaded.draft}
      initialPreviewKey={loaded.previewKey}
      copy={builderCopy()}
    >
      <BuilderShell>{children}</BuilderShell>
    </BuilderProvider>
  );
}

function Loading() {
  return (
    <div className="grid min-h-dvh place-items-center bg-sv-pearl text-sv-muted">
      <p role="status">Opening your website…</p>
    </div>
  );
}
