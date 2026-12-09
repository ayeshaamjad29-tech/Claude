"use client";

import type { StepId } from "../progress";
import { CoupleStep } from "./CoupleStep";
import { EventsStep } from "./EventsStep";
import { RsvpStep } from "./RsvpStep";
import { WordsStep } from "./WordsStep";

const forms: Record<StepId, () => React.ReactNode> = {
  couple: CoupleStep,
  events: EventsStep,
  words: WordsStep,
  rsvp: RsvpStep,
};

export function StepForm({ step }: { step: StepId }) {
  const Form = forms[step];
  return <Form />;
}
