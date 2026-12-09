"use server";

import { redirect } from "next/navigation";
import { createDraft, saveDraftSection } from "./drafts";
import { draftSectionSchemas, draftSections, type DraftSection } from "./draft";
import { createPreviewLink, turnOffPreviewLink } from "./preview-links";

/*
 * Server Actions are public endpoints: the edit key is the only proof that
 * the caller may change a draft, and every value is validated again here.
 */

const NO_DRAFT =
  "This builder link no longer matches a website. Check the link and try again.";

/** Start a wedding website and open the builder on it. */
export async function startWebsite() {
  const { key } = createDraft();
  redirect(`/build/${key}/couple`);
}

export type SaveResult = { ok: true; savedAt: string } | { ok: false; error: string };

/** Autosave: replace one section of the draft. */
export async function saveSection(
  key: unknown,
  section: unknown,
  value: unknown,
): Promise<SaveResult> {
  if (typeof key !== "string" || !draftSections.includes(section as DraftSection)) {
    return { ok: false, error: "That change couldn't be saved." };
  }
  const name = section as DraftSection;
  const parsed = draftSectionSchemas[name].safeParse(value);
  if (!parsed.success) {
    return {
      ok: false,
      error:
        "Some of what you entered is too long or couldn't be read. Check and try again.",
    };
  }
  const outcome = saveDraftSection(key, name, parsed.data);
  if (outcome.ok) return outcome;
  return {
    ok: false,
    error:
      outcome.reason === "unknown-photo"
        ? "A photo couldn't be found. Reload the page and try again."
        : NO_DRAFT,
  };
}

export type PreviewLinkResult =
  { ok: true; previewKey: string | null } | { ok: false; error: string };

/** Make a family preview link, replacing any earlier one. */
export async function makePreviewLink(key: unknown): Promise<PreviewLinkResult> {
  const previewKey = typeof key === "string" ? createPreviewLink(key) : null;
  return previewKey ? { ok: true, previewKey } : { ok: false, error: NO_DRAFT };
}

/** Turn the family preview link off: it stops opening the website at once. */
export async function removePreviewLink(key: unknown): Promise<PreviewLinkResult> {
  return typeof key === "string" && turnOffPreviewLink(key)
    ? { ok: true, previewKey: null }
    : { ok: false, error: NO_DRAFT };
}
