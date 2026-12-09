"use server";

import { redirect } from "next/navigation";
import { createDraft, saveDraftSection } from "./drafts";
import { draftSectionSchemas, type EditableSection } from "./draft";

/*
 * Server Actions are public endpoints: the edit key is the only proof that
 * the caller may change a draft, and every value is validated again here.
 */

const editableSections = ["couple", "events", "words", "rsvp", "design"] as const;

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
  if (typeof key !== "string" || !editableSections.includes(section as EditableSection)) {
    return { ok: false, error: "That change couldn't be saved." };
  }
  const name = section as EditableSection;
  const parsed = draftSectionSchemas[name].safeParse(value);
  if (!parsed.success) {
    return {
      ok: false,
      error:
        "Some of what you entered is too long or couldn't be read. Check and try again.",
    };
  }
  const savedAt = saveDraftSection(key, name, parsed.data);
  if (!savedAt) {
    return {
      ok: false,
      error:
        "This builder link no longer matches a website. Check the link and try again.",
    };
  }
  return { ok: true, savedAt };
}
