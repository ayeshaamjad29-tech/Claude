"use client";

import { useRouter } from "next/navigation";
import { useEffect } from "react";
import type { PreviewMessage } from "./BuilderProvider";

/**
 * Runs inside the preview iframe. The builder tells it when a change has been
 * saved (refresh the content in place, keeping the scroll position) and which
 * part of the site the couple is editing (scroll to that section).
 */
export function PreviewBridge() {
  const router = useRouter();
  useEffect(() => {
    const onMessage = (event: MessageEvent<PreviewMessage>) => {
      if (event.origin !== window.location.origin) return;
      const message = event.data;
      if (message?.type !== "shaadiverse:preview") return;
      if (message.action === "refresh") router.refresh();
      if (message.action === "show") {
        const target =
          document.querySelector(`[data-section="${CSS.escape(message.section)}"]`) ??
          document.querySelector('[data-section="hero"]');
        target?.scrollIntoView({ block: "start" });
      }
    };
    window.addEventListener("message", onMessage);
    return () => window.removeEventListener("message", onMessage);
  }, [router]);
  return null;
}
