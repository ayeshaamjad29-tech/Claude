"use client";

import Link from "next/link";
import { useMemo, useState, useSyncExternalStore, useTransition } from "react";
import { makePreviewLink, removePreviewLink } from "../actions";
import { draftIssues } from "../progress";
import { stepPath, steps } from "../steps";
import { useBuilder } from "./BuilderProvider";
import { buttonClass, inputClass } from "./fields";
import { StepFrame } from "./StepFrame";

/** This site's address, such as http://localhost:3000. Empty while rendering on the server. */
function useOrigin() {
  return useSyncExternalStore(
    () => () => {},
    () => window.location.origin,
    () => "",
  );
}

export function ShareStep() {
  return (
    <StepFrame
      stepId="share"
      intro="Check that everything is in, show family a preview, and keep your builder link safe."
    >
      <Readiness />
      <FamilyPreview />
      <BuilderLink />
      <section
        aria-labelledby="share-publish"
        className="rounded-3xl bg-sv-indigo p-5 text-sv-pearl sm:p-7"
      >
        <h2 id="share-publish" className="font-brand text-2xl">
          Publishing
        </h2>
        <p className="mt-2 leading-relaxed text-sv-pearl/85">
          Publishing gives your website its own address, opens RSVPs for your guests and
          sends each household its personal invitation link. It comes with ShaadiVerse
          packages, which are on their way. Everything you add now is kept for then.
        </p>
      </section>
    </StepFrame>
  );
}

function Readiness() {
  const { editKey, draft } = useBuilder();
  const issues = useMemo(() => draftIssues(draft), [draft]);
  const tracked = steps.filter((step) => step.tracked);

  return (
    <section
      aria-labelledby="share-ready"
      className="rounded-3xl border border-sv-ink/10 bg-white/70 p-5 sm:p-7"
    >
      <h2 id="share-ready" className="font-brand text-2xl">
        Is everything in?
      </h2>
      <p className="mt-1 text-sv-muted">
        {issues.length === 0
          ? "Your website has everything it needs to publish."
          : `${issues.length} ${issues.length === 1 ? "thing" : "things"} to add before you publish. You can share a preview now and add them later.`}
      </p>
      <ul className="mt-4 divide-y divide-sv-ink/10">
        {tracked.map((step) => {
          const count = issues.filter((issue) => issue.step === step.id).length;
          return (
            <li key={step.id} className="flex items-center justify-between gap-4 py-3">
              <span className="flex items-center gap-3">
                <span
                  aria-hidden
                  className={`grid size-6 place-items-center rounded-full text-xs ${count === 0 ? "bg-sv-success text-white" : "border border-sv-gold bg-sv-gold/15"}`}
                >
                  {count === 0 ? "✓" : count}
                </span>
                <span>
                  {step.title}
                  <span className="sr-only">
                    : {count === 0 ? "complete" : `${count} to add`}
                  </span>
                </span>
              </span>
              {count === 0 ? (
                <span aria-hidden className="text-sm text-sv-success">
                  Complete
                </span>
              ) : (
                <Link href={stepPath(editKey, step.id)} className={buttonClass.quiet}>
                  {count} to add<span className="sr-only"> in {step.title}</span>
                </Link>
              )}
            </li>
          );
        })}
      </ul>
    </section>
  );
}

/** Copy text, falling back to selecting it where the clipboard isn't available. */
function useCopy() {
  const [copied, setCopied] = useState<string | null>(null);
  const copy = async (text: string, inputId: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopied(inputId);
    } catch {
      const input = document.getElementById(inputId) as HTMLInputElement | null;
      input?.focus();
      input?.select();
    }
  };
  return { copied, copy };
}

function FamilyPreview() {
  const { editKey, draft, previewKey, setPreviewKey } = useBuilder();
  const origin = useOrigin();
  const [pending, startTransition] = useTransition();
  const [error, setError] = useState<string | null>(null);
  const [status, setStatus] = useState("");
  const [confirming, setConfirming] = useState<"new" | "off" | null>(null);
  const { copied, copy } = useCopy();

  const link = previewKey && origin ? `${origin}/p/${previewKey}` : "";
  const names = draft.couple.partners
    .map((partner) => partner.firstName.trim())
    .filter(Boolean)
    .join(" & ");
  const message = `${names ? `${names}'s` : "Our"} wedding website, a first look before it goes live: ${link}`;

  const run = (action: "new" | "off") =>
    startTransition(async () => {
      setConfirming(null);
      const result =
        action === "off"
          ? await removePreviewLink(editKey)
          : await makePreviewLink(editKey);
      if (!result.ok) {
        setError(result.error);
        return;
      }
      setError(null);
      setPreviewKey(result.previewKey);
      setStatus(
        action === "off"
          ? "The preview link is turned off. It no longer opens your website."
          : previewKey
            ? "A new preview link is ready. The old one no longer works."
            : "Your preview link is ready.",
      );
    });

  return (
    <section
      aria-labelledby="share-preview"
      className="rounded-3xl border border-sv-ink/10 bg-white/70 p-5 sm:p-7"
    >
      <h2 id="share-preview" className="font-brand text-2xl">
        Share a preview with family
      </h2>
      <p className="mt-2 leading-relaxed text-sv-muted">
        A private link to show your website before it&apos;s published. Family can look
        but not change anything, and it always shows your latest changes. Anyone with the
        link can open it, so share it with people you trust. You can turn it off at any
        time.
      </p>

      {previewKey ? (
        <div className="mt-5 space-y-4">
          <div>
            <label
              htmlFor="share-preview-link"
              className="block text-[0.9375rem] font-medium"
            >
              Preview link
            </label>
            <input
              id="share-preview-link"
              readOnly
              value={link}
              onFocus={(event) => event.target.select()}
              className={`${inputClass} font-mono text-sm`}
            />
          </div>
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => copy(link, "share-preview-link")}
              className={buttonClass.primary}
            >
              {copied === "share-preview-link" ? "Copied" : "Copy link"}
            </button>
            <a
              href={`https://wa.me/?text=${encodeURIComponent(message)}`}
              target="_blank"
              rel="noopener noreferrer"
              className={buttonClass.secondary}
            >
              Send on WhatsApp<span className="sr-only"> (opens in a new tab)</span>
            </a>
            <a
              href={`/p/${previewKey}`}
              target="_blank"
              rel="noopener"
              className={buttonClass.secondary}
            >
              Open the preview<span className="sr-only"> (opens in a new tab)</span>
            </a>
          </div>
          {confirming ? (
            <div
              role="group"
              aria-label="Confirm"
              className="flex flex-wrap items-center gap-2 rounded-2xl bg-sv-gold/10 p-4"
            >
              <span>
                {confirming === "off"
                  ? "Turn off this link? Anyone who has it will no longer be able to open your website."
                  : "Make a new link? The current one will stop working."}
              </span>
              <button
                type="button"
                disabled={pending}
                onClick={() => run(confirming)}
                className={buttonClass.danger}
              >
                {confirming === "off" ? "Yes, turn it off" : "Yes, make a new link"}
              </button>
              {/* eslint-disable-next-line jsx-a11y/no-autofocus -- focus moves to the choice the couple just opened */}
              <button
                type="button"
                autoFocus
                onClick={() => setConfirming(null)}
                className={buttonClass.secondary}
              >
                Keep this link
              </button>
            </div>
          ) : (
            <div className="flex flex-wrap gap-x-2">
              <button
                type="button"
                onClick={() => setConfirming("new")}
                className={buttonClass.quiet}
              >
                Make a new link
              </button>
              <button
                type="button"
                onClick={() => setConfirming("off")}
                className={buttonClass.danger}
              >
                Turn off this link
              </button>
            </div>
          )}
        </div>
      ) : (
        <button
          type="button"
          disabled={pending}
          onClick={() => run("new")}
          className={`${buttonClass.primary} mt-5`}
        >
          {pending ? "Creating the link…" : "Create a preview link"}
        </button>
      )}
      <p role="status" className="mt-3 text-sm text-sv-muted empty:hidden">
        {status}
      </p>
      {error ? (
        <p role="alert" className="mt-3 text-sv-error">
          {error}
        </p>
      ) : null}
    </section>
  );
}

function BuilderLink() {
  const { editKey } = useBuilder();
  const origin = useOrigin();
  const { copied, copy } = useCopy();
  const link = origin ? `${origin}/build/${editKey}` : "";
  return (
    <section
      aria-labelledby="share-builder-link"
      className="rounded-3xl border border-sv-ink/10 bg-white/70 p-5 sm:p-7"
    >
      <h2 id="share-builder-link" className="font-brand text-2xl">
        Keep your builder link safe
      </h2>
      <p className="mt-2 leading-relaxed text-sv-muted">
        There are no accounts yet, so this link is the way back to editing from another
        phone or computer. Save it somewhere private, such as a note to yourself. Anyone
        with it can change your website, so don&apos;t share it with guests.
      </p>
      <label
        htmlFor="share-builder-link-input"
        className="mt-5 block text-[0.9375rem] font-medium"
      >
        Builder link
      </label>
      <input
        id="share-builder-link-input"
        readOnly
        value={link}
        onFocus={(event) => event.target.select()}
        className={`${inputClass} font-mono text-sm`}
      />
      <button
        type="button"
        onClick={() => copy(link, "share-builder-link-input")}
        className={`${buttonClass.secondary} mt-3`}
      >
        {copied === "share-builder-link-input" ? "Copied" : "Copy builder link"}
      </button>
    </section>
  );
}
