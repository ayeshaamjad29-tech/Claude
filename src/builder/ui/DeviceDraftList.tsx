"use client";

import Link from "next/link";
import { useSyncExternalStore } from "react";
import { stepPath } from "../steps";
import {
  deviceDrafts,
  forgetDraft,
  subscribeToDeviceDrafts,
  type DeviceDraft,
} from "./device-drafts";

const noDrafts: DeviceDraft[] = [];
const edited = new Intl.DateTimeFormat("en-GB", { day: "numeric", month: "long" });

/** Websites started in this browser, read after hydration so the page stays static. */
export function DeviceDraftList() {
  const drafts = useSyncExternalStore(
    subscribeToDeviceDrafts,
    deviceDrafts,
    () => noDrafts,
  );
  if (drafts.length === 0) return null;

  return (
    <section aria-labelledby="device-drafts" className="mt-14">
      <h2 id="device-drafts" className="text-base text-sv-pearl/70">
        Continue on this device
      </h2>
      <ul className="mt-3 divide-y divide-white/10 border-y border-white/10">
        {drafts.map((draft) => (
          <li key={draft.key} className="flex items-center justify-between gap-4 py-3">
            <Link href={stepPath(draft.key, "couple")} className="group min-w-0 py-1">
              <span className="block truncate font-brand text-xl group-hover:text-sv-gold">
                {draft.names || "Untitled wedding website"}
              </span>
              <span className="block text-sm text-sv-pearl/70">
                Last edited {edited.format(new Date(draft.updatedAt))}
              </span>
            </Link>
            <button
              type="button"
              onClick={() => forgetDraft(draft.key)}
              className="min-h-11 shrink-0 rounded-full px-3 text-sm text-sv-pearl/70 underline decoration-white/30 underline-offset-4 hover:text-sv-pearl"
            >
              Remove from this list
              <span className="sr-only">: {draft.names || "untitled website"}</span>
            </button>
          </li>
        ))}
      </ul>
      <p className="mt-3 text-sm text-sv-pearl/60">
        Removing a website from this list doesn&apos;t delete it: its link still opens it.
      </p>
    </section>
  );
}
