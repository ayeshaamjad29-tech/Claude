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
  /** Whether the step can have things still to add (see progress.ts), shown with a tick when done. */
  tracked: boolean;
}

export const steps: readonly Step[] = [
  { id: "couple", title: "The couple", nav: "Couple", section: "hero", tracked: true },
  { id: "events", title: "Your events", nav: "Events", section: "events", tracked: true },
  {
    id: "words",
    title: "Words and story",
    nav: "Words",
    section: "story",
    tracked: true,
  },
  { id: "rsvp", title: "RSVP", nav: "RSVP", section: "rsvp", tracked: true },
  { id: "design", title: "Design", nav: "Design", section: "hero", tracked: false },
  { id: "photos", title: "Photos", nav: "Photos", section: "hero", tracked: true },
  {
    id: "share",
    title: "Share and publish",
    nav: "Share",
    section: "hero",
    tracked: false,
  },
];

export const isStepId = (value: string): value is StepId =>
  steps.some((step) => step.id === value);

export const stepPath = (editKey: string, step: StepId) => `/build/${editKey}/${step}`;
