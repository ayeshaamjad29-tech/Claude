"use client";

import type { StepId } from "../progress";
import { CoupleStep } from "./CoupleStep";
import { DesignStep } from "./DesignStep";
import { EventsStep } from "./EventsStep";
import { PhotosStep } from "./PhotosStep";
import { RsvpStep } from "./RsvpStep";
import { ShareStep } from "./ShareStep";
import { WordsStep } from "./WordsStep";

const forms: Record<StepId, () => React.ReactNode> = {
  couple: CoupleStep,
  events: EventsStep,
  words: WordsStep,
  rsvp: RsvpStep,
  design: DesignStep,
  photos: PhotosStep,
  share: ShareStep,
};

export function StepForm({ step }: { step: StepId }) {
  const Form = forms[step];
  return <Form />;
}
