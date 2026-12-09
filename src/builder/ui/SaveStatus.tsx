"use client";

import { useBuilder } from "./BuilderProvider";

/** Whether the couple's changes are safely stored. Errors are also announced. */
export function SaveStatus() {
  const { saveState, saveError, retrySave } = useBuilder();
  return (
    <div className="flex shrink-0 items-center gap-2 text-sm">
      {saveState === "error" ? (
        <>
          <span className="max-w-[14rem] text-sv-error max-sm:sr-only">Not saved</span>
          <button
            type="button"
            onClick={retrySave}
            className="min-h-9 rounded-full border border-sv-error/40 px-3 text-sv-error hover:bg-sv-error/5"
          >
            Try again
          </button>
        </>
      ) : (
        <span className="flex items-center gap-1.5 text-sv-muted">
          <span
            aria-hidden
            className={`size-2 rounded-full ${saveState === "saved" ? "bg-sv-success" : "animate-pulse bg-sv-gold"}`}
          />
          {saveState === "saved" ? "Saved" : "Saving…"}
        </span>
      )}
      <p role="alert" className="sr-only">
        {saveState === "error" ? `Your changes weren't saved. ${saveError ?? ""}` : ""}
      </p>
    </div>
  );
}
