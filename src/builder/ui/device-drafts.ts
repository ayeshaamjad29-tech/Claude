import type { SiteDraft } from "../draft";

/**
 * Websites started on this device, so the builder's start page can offer to
 * continue them. Kept in the browser only (localStorage): the edit links are
 * the couple's to share, and ShaadiVerse has no accounts yet.
 */

export interface DeviceDraft {
  key: string;
  /** "Mahnoor & Hamza", or empty before names are entered. */
  names: string;
  updatedAt: string;
}

const STORAGE_KEY = "shaadiverse:drafts";
const listeners = new Set<() => void>();

function read(): DeviceDraft[] {
  try {
    const parsed: unknown = JSON.parse(localStorage.getItem(STORAGE_KEY) ?? "[]");
    return Array.isArray(parsed) ? (parsed as DeviceDraft[]) : [];
  } catch {
    return [];
  }
}

let snapshot: string | null = null;
let cached: DeviceDraft[] = [];

/** For useSyncExternalStore: a stable array until the list changes. */
export function deviceDrafts(): DeviceDraft[] {
  const raw = localStorage.getItem(STORAGE_KEY);
  if (raw !== snapshot) {
    snapshot = raw;
    cached = read();
  }
  return cached;
}

export function subscribeToDeviceDrafts(listener: () => void) {
  listeners.add(listener);
  const onStorage = (event: StorageEvent) => {
    if (event.key === STORAGE_KEY) listener();
  };
  window.addEventListener("storage", onStorage);
  return () => {
    listeners.delete(listener);
    window.removeEventListener("storage", onStorage);
  };
}

export function rememberDraft(key: string, draft: SiteDraft) {
  try {
    const names = draft.couple.partners
      .map((partner) => partner.firstName.trim())
      .filter(Boolean)
      .join(" & ");
    const others = read().filter((entry) => entry.key !== key);
    const next = [{ key, names, updatedAt: new Date().toISOString() }, ...others].slice(
      0,
      6,
    );
    localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
    listeners.forEach((listener) => listener());
  } catch {
    // Private browsing or full storage: the builder works without the list.
  }
}

export function forgetDraft(key: string) {
  try {
    localStorage.setItem(
      STORAGE_KEY,
      JSON.stringify(read().filter((entry) => entry.key !== key)),
    );
    listeners.forEach((listener) => listener());
  } catch {
    // Nothing to forget.
  }
}
