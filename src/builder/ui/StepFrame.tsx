"use client";

import Link from "next/link";
import { useEffect, useMemo, useRef, type ReactNode } from "react";
import { draftIssues, type StepId } from "../progress";
import { stepPath, steps } from "../steps";
import { useBuilder } from "./BuilderProvider";
import { buttonClass } from "./fields";
import { revealField } from "./reveal";

/** True once any step has been shown, so later steps know they were navigated to. */
let shownBefore = false;

/** The frame every builder step shares: heading, intro, what's still needed, back and next. */
export function StepFrame({
  stepId,
  intro,
  children,
}: {
  stepId: StepId;
  intro: ReactNode;
  children: ReactNode;
}) {
  const { editKey, showInPreview } = useBuilder();
  const index = steps.findIndex((step) => step.id === stepId);
  const step = steps[index];
  const previous = steps[index - 1];
  const next = steps[index + 1];
  const heading = useRef<HTMLHeadingElement>(null);

  useEffect(() => {
    showInPreview(step.section);
    // Moving between steps takes keyboard and screen-reader users to the new heading.
    if (shownBefore) heading.current?.focus();
    shownBefore = true;
  }, [showInPreview, step.section]);

  return (
    <div className="mx-auto max-w-2xl px-5 pt-8 pb-28 sm:px-8 sm:pt-12 lg:pb-16">
      <p className="text-sm font-medium tracking-wide text-sv-muted uppercase">
        Step {index + 1} of {steps.length}
      </p>
      <h1
        ref={heading}
        tabIndex={-1}
        className="mt-2 font-brand text-4xl leading-tight outline-none sm:text-5xl"
      >
        {step.title}
      </h1>
      <div className="mt-4 max-w-[60ch] text-lg leading-relaxed text-sv-muted">
        {intro}
      </div>

      <div className="mt-10 space-y-8">{children}</div>

      {step.tracked ? <StepIssues stepId={stepId} /> : null}

      <nav
        aria-label="Previous and next step"
        className="mt-12 flex flex-wrap items-center justify-between gap-4 border-t border-sv-ink/10 pt-6"
      >
        {previous ? (
          <Link href={stepPath(editKey, previous.id)} className={buttonClass.secondary}>
            <span aria-hidden>←</span> {previous.nav}
          </Link>
        ) : (
          <span />
        )}
        {next ? (
          <Link href={stepPath(editKey, next.id)} className={buttonClass.primary}>
            Next: {next.nav} <span aria-hidden>→</span>
          </Link>
        ) : null}
      </nav>
    </div>
  );
}

/** What this step still needs before the site can be published. */
function StepIssues({ stepId }: { stepId: StepId }) {
  const { draft } = useBuilder();
  const issues = useMemo(
    () => draftIssues(draft).filter((issue) => issue.step === stepId),
    [draft, stepId],
  );

  if (issues.length === 0) {
    return (
      <p className="mt-10 flex items-center gap-2 text-sv-success">
        <svg aria-hidden viewBox="0 0 16 16" className="size-5">
          <path
            d="M3 8.5 6.5 12 13 4.5"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
        This step has everything your website needs.
      </p>
    );
  }

  return (
    <section
      aria-labelledby={`${stepId}-issues`}
      className="mt-10 rounded-3xl border border-sv-gold/60 bg-sv-gold/10 p-5 sm:p-6"
    >
      <h2 id={`${stepId}-issues`} className="font-medium">
        Still to add before you publish
      </h2>
      <ul className="mt-2 space-y-1">
        {issues.map((issue) => (
          <li key={`${issue.field}-${issue.message}`}>
            {issue.field ? (
              <button
                type="button"
                onClick={() => revealField(issue.field!)}
                className="min-h-8 text-left underline decoration-sv-ink/30 underline-offset-4 hover:decoration-sv-ink"
              >
                {issue.message}
              </button>
            ) : (
              issue.message
            )}
          </li>
        ))}
      </ul>
    </section>
  );
}
