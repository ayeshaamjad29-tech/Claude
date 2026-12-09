"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from "react";
import { saveSection } from "../actions";
import type { BuilderCopy, BuilderFieldPath, FieldCopy } from "../copy";
import type { EditableSection, SiteDraft } from "../draft";
import { rememberDraft } from "./device-drafts";

/**
 * The builder's state in the browser: the draft being edited, autosave, and
 * the live preview. Every step reads and changes the draft through here.
 *
 * Changes are saved a moment after the couple stops typing, one section per
 * request and one request at a time, so saves arrive in order. When a save
 * lands, every open preview is told to refresh.
 */

export type SaveState = "saved" | "waiting" | "saving" | "error";

interface BuilderContextValue {
  editKey: string;
  draft: SiteDraft;
  copy: (path: BuilderFieldPath) => FieldCopy;
  update: <S extends EditableSection>(
    section: S,
    change: (current: SiteDraft[S]) => SiteDraft[S],
  ) => void;
  saveState: SaveState;
  saveError: string | null;
  retrySave: () => void;
  /** Register a preview iframe for refreshes; returns the unregister function. */
  registerPreview: (frame: HTMLIFrameElement) => () => void;
  /** Scroll every preview to a section of the site, such as "events". */
  showInPreview: (section: string) => void;
  /** The section the current step is about, for previews that load later. */
  currentSection: () => string;
  /** The family preview link's key, or null while there is none. */
  previewKey: string | null;
  setPreviewKey: (key: string | null) => void;
}

const BuilderContext = createContext<BuilderContextValue | null>(null);

export function useBuilder() {
  const value = useContext(BuilderContext);
  if (!value) throw new Error("useBuilder must be used inside <BuilderProvider>");
  return value;
}

const SAVE_DELAY_MS = 700;

export type PreviewMessage =
  | { type: "shaadiverse:preview"; action: "refresh" }
  | { type: "shaadiverse:preview"; action: "show"; section: string };

export function BuilderProvider({
  editKey,
  initialDraft,
  initialPreviewKey,
  copy,
  children,
}: {
  editKey: string;
  initialDraft: SiteDraft;
  initialPreviewKey: string | null;
  copy: BuilderCopy;
  children: ReactNode;
}) {
  const [draft, setDraft] = useState(initialDraft);
  const [previewKey, setPreviewKey] = useState(initialPreviewKey);
  const [saveState, setSaveState] = useState<SaveState>("saved");
  const [saveError, setSaveError] = useState<string | null>(null);

  const latest = useRef(initialDraft);
  const dirty = useRef(new Set<EditableSection>());
  const saving = useRef(false);
  const timer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  const frames = useRef(new Set<HTMLIFrameElement>());
  const section = useRef("hero");

  const post = useCallback((message: PreviewMessage) => {
    for (const frame of frames.current) {
      frame.contentWindow?.postMessage(message, window.location.origin);
    }
  }, []);

  const flush = useCallback(async () => {
    if (saving.current || dirty.current.size === 0) return;
    clearTimeout(timer.current);
    saving.current = true;
    setSaveState("saving");
    let failed: string | null = null;
    // Keep going until nothing is left: the couple may type while a save is in flight.
    while (dirty.current.size > 0 && !failed) {
      const sections = [...dirty.current];
      dirty.current.clear();
      for (const [index, name] of sections.entries()) {
        try {
          const result = await saveSection(editKey, name, latest.current[name]);
          if (!result.ok) failed = result.error;
        } catch {
          failed =
            "Couldn't reach ShaadiVerse. Check your connection: your changes are kept on this page.";
        }
        if (failed) {
          // Keep this section and the ones after it for the next try.
          sections.slice(index).forEach((section) => dirty.current.add(section));
          break;
        }
      }
      if (!failed) {
        post({ type: "shaadiverse:preview", action: "refresh" });
        rememberDraft(editKey, latest.current);
      }
    }
    saving.current = false;
    setSaveError(failed);
    setSaveState(failed ? "error" : "saved");
  }, [editKey, post]);

  const update = useCallback<BuilderContextValue["update"]>(
    (name, change) => {
      const next = { ...latest.current, [name]: change(latest.current[name]) };
      latest.current = next;
      setDraft(next);
      dirty.current.add(name);
      if (!saving.current) setSaveState("waiting");
      clearTimeout(timer.current);
      timer.current = setTimeout(() => void flush(), SAVE_DELAY_MS);
    },
    [flush],
  );

  // Warn before leaving with changes that haven't reached the server.
  useEffect(() => {
    const onBeforeUnload = (event: BeforeUnloadEvent) => {
      if (dirty.current.size > 0 || saving.current) event.preventDefault();
    };
    window.addEventListener("beforeunload", onBeforeUnload);
    return () => window.removeEventListener("beforeunload", onBeforeUnload);
  }, []);

  useEffect(() => {
    rememberDraft(editKey, initialDraft);
    const pending = timer;
    return () => clearTimeout(pending.current);
  }, [editKey, initialDraft]);

  // Stable functions, so effects that use them run once rather than on every keystroke.
  const registerPreview = useCallback((frame: HTMLIFrameElement) => {
    frames.current.add(frame);
    return () => {
      frames.current.delete(frame);
    };
  }, []);
  const showInPreview = useCallback(
    (name: string) => {
      section.current = name;
      post({ type: "shaadiverse:preview", action: "show", section: name });
    },
    [post],
  );
  const currentSection = useCallback(() => section.current, []);
  const retrySave = useCallback(() => void flush(), [flush]);
  const copyFor = useCallback((path: BuilderFieldPath) => copy[path], [copy]);

  const value = useMemo<BuilderContextValue>(
    () => ({
      editKey,
      draft,
      copy: copyFor,
      update,
      saveState,
      saveError,
      retrySave,
      registerPreview,
      showInPreview,
      currentSection,
      previewKey,
      setPreviewKey,
    }),
    [
      editKey,
      draft,
      copyFor,
      update,
      saveState,
      saveError,
      retrySave,
      registerPreview,
      showInPreview,
      currentSection,
      previewKey,
    ],
  );

  return <BuilderContext.Provider value={value}>{children}</BuilderContext.Provider>;
}
