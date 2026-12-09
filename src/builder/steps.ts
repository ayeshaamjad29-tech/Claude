import type { StepId } from "./progress";

/** The builder's steps, in order. Plain data, safe in the browser. */
export interface Step {
  id: StepId;
  /** The page heading. */
  title: string;
  /** The shorter name used in the step list. */
  nav: string;
  /** The section of the site the preview scrolls to (see `data-section` in templates). */
  section: string;
}

export const steps: readonly Step[] = [
  { id: "couple", title: "The couple", nav: "Couple", section: "hero" },
  { id: "events", title: "Your events", nav: "Events", section: "events" },
  { id: "words", title: "Words and story", nav: "Words", section: "story" },
  { id: "rsvp", title: "RSVP", nav: "RSVP", section: "rsvp" },
];

export const isStepId = (value: string): value is StepId =>
  steps.some((step) => step.id === value);

export const stepPath = (editKey: string, step: StepId) => `/build/${editKey}/${step}`;
