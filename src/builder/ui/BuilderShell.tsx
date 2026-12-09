"use client";

import Link from "next/link";
import { useSelectedLayoutSegment } from "next/navigation";
import { useEffect, useMemo, useRef, type ReactNode } from "react";
import { ShaadiVerseMark } from "@/components/brand/ShaadiVerseMark";
import { draftIssues } from "../progress";
import { isStepId, stepPath, steps } from "../steps";
import { useBuilder } from "./BuilderProvider";
import { MobilePreview, PreviewPane } from "./PreviewPane";
import { SaveStatus } from "./SaveStatus";

/**
 * The builder's frame: brand and save status on top, the steps, the form,
 * and the live preview beside it on large screens (behind a button on phones).
 */
export function BuilderShell({ children }: { children: ReactNode }) {
  const { draft } = useBuilder();
  const names = draft.couple.partners
    .map((partner) => partner.firstName.trim())
    .filter(Boolean)
    .join(" & ");

  return (
    <div className="min-h-dvh bg-sv-pearl text-sv-ink">
      <a
        href="#builder-main"
        className="sr-only z-50 rounded-full bg-sv-indigo px-5 py-3 text-sv-pearl focus:not-sr-only focus:fixed focus:top-3 focus:left-3"
      >
        Skip to the form
      </a>
      <header className="sticky top-0 z-30 border-b border-sv-ink/10 bg-sv-pearl/95 backdrop-blur supports-[backdrop-filter]:bg-sv-pearl/80">
        <div className="mx-auto flex h-16 max-w-[100rem] items-center gap-4 px-4 sm:px-6">
          <Link href="/build" className="flex shrink-0 items-center gap-2">
            <ShaadiVerseMark className="size-7 text-sv-indigo" />
            <span className="font-brand text-2xl leading-none max-sm:sr-only">
              ShaadiVerse
            </span>
          </Link>
          <p className="min-w-0 flex-1 truncate border-l border-sv-ink/15 pl-4 text-sv-muted">
            {names ? (
              <>
                <span className="sr-only">Wedding website of </span>
                <span className="font-medium text-sv-ink">{names}</span>
              </>
            ) : (
              "Your wedding website"
            )}
          </p>
          <SaveStatus />
        </div>
      </header>

      <div className="mx-auto max-w-[100rem] lg:grid lg:grid-cols-[13rem_minmax(0,1fr)_auto]">
        <StepNav />
        <main id="builder-main" tabIndex={-1} className="min-w-0 outline-none">
          {children}
        </main>
        <PreviewPane />
      </div>
      <MobilePreview />
    </div>
  );
}

function StepNav() {
  const { editKey, draft } = useBuilder();
  const segment = useSelectedLayoutSegment();
  const current = segment && isStepId(segment) ? segment : null;
  const counts = useMemo(() => {
    const issues = draftIssues(draft);
    return Object.fromEntries(
      steps.map((step) => [
        step.id,
        issues.filter((issue) => issue.step === step.id).length,
      ]),
    );
  }, [draft]);

  // On phones the steps scroll sideways: keep the current one in view.
  const list = useRef<HTMLOListElement>(null);
  useEffect(() => {
    const element = list.current;
    const active = element?.querySelector<HTMLElement>("[aria-current=step]");
    if (!element || !active || element.scrollWidth <= element.clientWidth) return;
    const left = active.offsetLeft - (element.clientWidth - active.offsetWidth) / 2;
    element.scrollTo({ left, behavior: "instant" });
  }, [current]);

  return (
    <nav
      aria-label="Builder steps"
      className="sticky top-16 z-20 border-b border-sv-ink/10 bg-sv-pearl lg:top-16 lg:h-[calc(100dvh-4rem)] lg:border-r lg:border-b-0"
    >
      <ol
        ref={list}
        className="relative flex gap-0.5 overflow-x-auto px-2 py-2 [scrollbar-width:none] lg:flex-col lg:gap-1 lg:px-4 lg:py-8"
      >
        {steps.map((step, index) => {
          const isCurrent = step.id === current;
          const done = step.tracked && counts[step.id] === 0;
          return (
            <li key={step.id} className="shrink-0">
              <Link
                href={stepPath(editKey, step.id)}
                aria-current={isCurrent ? "step" : undefined}
                className="group flex min-h-11 items-center gap-2 rounded-full px-2.5 text-[0.9375rem] lg:gap-3 lg:px-3 whitespace-nowrap transition-colors hover:bg-sv-indigo/5 aria-[current=step]:bg-sv-indigo aria-[current=step]:text-sv-pearl lg:rounded-xl"
              >
                <span
                  aria-hidden
                  className="grid size-6 shrink-0 place-items-center rounded-full border border-current/30 text-xs group-aria-[current=step]:border-sv-pearl/50"
                >
                  {done ? (
                    <svg viewBox="0 0 16 16" className="size-3.5">
                      <path
                        d="M3 8.5 6.5 12 13 4.5"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="2.2"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                      />
                    </svg>
                  ) : (
                    index + 1
                  )}
                </span>
                {step.nav}
                {step.tracked ? (
                  <span className="sr-only">
                    {done
                      ? ", complete"
                      : `, ${counts[step.id]} ${counts[step.id] === 1 ? "thing" : "things"} to add`}
                  </span>
                ) : null}
              </Link>
            </li>
          );
        })}
      </ol>
    </nav>
  );
}
