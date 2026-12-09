"use client";

import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import { useBuilder, type PreviewMessage } from "./BuilderProvider";

/** The preview renders at a real phone's width, then is scaled to fit the pane. */
const PHONE = { width: 390, height: 844 };

function usePreviewFrame() {
  const { registerPreview, currentSection } = useBuilder();
  const frame = useRef<HTMLIFrameElement>(null);
  useEffect(
    () => (frame.current ? registerPreview(frame.current) : undefined),
    [registerPreview],
  );
  const onLoad = () => {
    const message: PreviewMessage = {
      type: "shaadiverse:preview",
      action: "show",
      section: currentSection(),
    };
    frame.current?.contentWindow?.postMessage(message, window.location.origin);
  };
  return { frame, onLoad };
}

const previewPath = (editKey: string) => `/build/${editKey}/preview`;

/** Large screens, where the preview sits beside the form (Tailwind's lg). */
const WIDE = "(min-width: 64rem)";

/**
 * Whether the screen is wide enough for the side preview. A hidden iframe
 * still loads, so phones would otherwise fetch the whole site on every save.
 */
function useWideScreen() {
  return useSyncExternalStore(
    (onChange) => {
      const query = window.matchMedia(WIDE);
      query.addEventListener("change", onChange);
      return () => query.removeEventListener("change", onChange);
    },
    () => window.matchMedia(WIDE).matches,
    () => false,
  );
}

/** Beside the form on large screens: the site as a phone shows it. */
export function PreviewPane() {
  const { editKey } = useBuilder();
  const wide = useWideScreen();
  const box = useRef<HTMLDivElement>(null);
  const [scale, setScale] = useState(0.8);

  useEffect(() => {
    const element = box.current;
    if (!element) return;
    const observer = new ResizeObserver(([entry]) => {
      const { width, height } = entry.contentRect;
      setScale(Math.min(width / PHONE.width, height / PHONE.height, 1));
    });
    observer.observe(element);
    return () => observer.disconnect();
  }, []);

  return (
    <aside
      aria-labelledby="builder-preview-title"
      className="sticky top-16 hidden h-[calc(100dvh-4rem)] w-[min(31vw,27rem)] flex-col border-l border-sv-ink/10 bg-sv-indigo/[0.03] px-6 py-5 lg:flex"
    >
      <div className="flex items-baseline justify-between gap-3">
        <h2 id="builder-preview-title" className="font-medium">
          Live preview
        </h2>
        <a
          href={previewPath(editKey)}
          target="_blank"
          rel="noopener"
          className="text-sm text-sv-indigo underline decoration-sv-indigo/30 underline-offset-4 hover:decoration-sv-indigo"
        >
          Open full size<span className="sr-only"> (opens in a new tab)</span>
        </a>
      </div>
      <div ref={box} className="mt-4 min-h-0 flex-1">
        <div
          className="mx-auto overflow-hidden rounded-[2.25rem] border-[6px] border-sv-ink bg-sv-ink shadow-[0_20px_50px_-20px_rgb(26_21_48/0.5)]"
          style={{ width: PHONE.width * scale + 12, height: PHONE.height * scale + 12 }}
        >
          {wide ? <PhoneFrame editKey={editKey} scale={scale} /> : null}
        </div>
      </div>
    </aside>
  );
}

function PhoneFrame({ editKey, scale }: { editKey: string; scale: number }) {
  const { frame, onLoad } = usePreviewFrame();
  return (
    <iframe
      ref={frame}
      src={previewPath(editKey)}
      title="Live preview of your wedding website"
      width={PHONE.width}
      height={PHONE.height}
      onLoad={onLoad}
      className="origin-top-left rounded-[1.9rem] bg-white"
      style={{ transform: `scale(${scale})` }}
    />
  );
}

/** On phones and tablets: a button that opens the preview full screen. */
export function MobilePreview() {
  const { editKey } = useBuilder();
  const dialog = useRef<HTMLDialogElement>(null);
  const [open, setOpen] = useState(false);

  return (
    <div className="lg:hidden">
      <button
        type="button"
        onClick={() => {
          setOpen(true);
          dialog.current?.showModal();
        }}
        className="fixed right-4 bottom-[max(1rem,env(safe-area-inset-bottom))] z-30 inline-flex min-h-12 items-center gap-2 rounded-full bg-sv-indigo px-6 font-medium text-sv-pearl shadow-[0_10px_30px_-10px_rgb(26_21_48/0.7)]"
      >
        <svg aria-hidden viewBox="0 0 20 20" className="size-5">
          <path
            d="M1.5 10S5 3.5 10 3.5 18.5 10 18.5 10 15 16.5 10 16.5 1.5 10 1.5 10Z"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.6"
          />
          <circle
            cx="10"
            cy="10"
            r="2.8"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.6"
          />
        </svg>
        Preview
      </button>
      <dialog
        ref={dialog}
        aria-labelledby="builder-mobile-preview-title"
        onClose={() => setOpen(false)}
        className="m-0 h-dvh max-h-none w-full max-w-none bg-sv-indigo p-0 text-sv-pearl backdrop:bg-sv-ink/60"
      >
        <div className="flex h-full flex-col">
          <div className="flex items-center justify-between gap-4 px-4 py-2 pt-[max(0.5rem,env(safe-area-inset-top))]">
            <h2 id="builder-mobile-preview-title" className="font-medium">
              Preview
            </h2>
            <button
              type="button"
              onClick={() => dialog.current?.close()}
              className="min-h-11 rounded-full border border-sv-pearl/40 px-5 hover:bg-white/10"
            >
              Back to editing
            </button>
          </div>
          {open ? <MobileFrame editKey={editKey} /> : null}
        </div>
      </dialog>
    </div>
  );
}

function MobileFrame({ editKey }: { editKey: string }) {
  const { frame, onLoad } = usePreviewFrame();
  return (
    <iframe
      ref={frame}
      src={previewPath(editKey)}
      title="Preview of your wedding website"
      onLoad={onLoad}
      className="min-h-0 w-full flex-1 bg-white"
    />
  );
}
