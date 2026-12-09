"use client";

import type { SiteDraft } from "../draft";
import { firstEventDate, formatProblems, isDate } from "../progress";
import { useBuilder } from "./BuilderProvider";
import { CheckboxField, FieldGroup, NumberField, TextField } from "./fields";
import { StepFrame } from "./StepFrame";

const longDate = new Intl.DateTimeFormat("en-GB", {
  day: "numeric",
  month: "long",
  year: "numeric",
  timeZone: "UTC",
});

export function RsvpStep() {
  const { draft, update, copy } = useBuilder();
  const rsvp = draft.rsvp;
  const set = <K extends keyof SiteDraft["rsvp"]>(
    field: K,
    value: SiteDraft["rsvp"][K],
  ) => update("rsvp", (current) => ({ ...current, [field]: value }));

  const first = firstEventDate(draft);
  const deadlineHint = first
    ? `Your first event is on ${longDate.format(new Date(`${first}T00:00:00Z`))}. Two to three weeks before gives you time to confirm numbers with caterers.`
    : "Two to three weeks before your first event gives you time to confirm numbers with caterers.";
  const lateDeadline =
    first && isDate(rsvp.deadline) && rsvp.deadline > first
      ? "This is after your first event."
      : null;

  return (
    <StepFrame
      stepId="rsvp"
      intro="Each household replies with its own invitation code, for just the events it is invited to and up to its own number of guests."
    >
      <FieldGroup title="Replies">
        <CheckboxField
          id="rsvp-enabled"
          label={copy("rsvp.enabled").title}
          hint={copy("rsvp.enabled").description}
          checked={rsvp.enabled}
          onChange={(value) => set("enabled", value)}
        />
        {rsvp.enabled ? (
          <>
            <TextField
              id="rsvp-deadline"
              label={copy("rsvp.deadline").title}
              hint={deadlineHint}
              type="date"
              value={rsvp.deadline}
              onChange={(value) => set("deadline", value)}
              validate={() => lateDeadline}
            />
            <NumberField
              id="rsvp-maxGuests"
              label={copy("rsvp.maxGuestsPerInvite").title}
              hint={copy("rsvp.maxGuestsPerInvite").description}
              value={rsvp.maxGuestsPerInvite}
              onChange={(value) => set("maxGuestsPerInvite", value)}
              min={1}
              max={20}
            />
            <CheckboxField
              id="rsvp-askDietary"
              label={copy("rsvp.askDietaryRequirements").title}
              hint="Adds an optional question for allergies and other needs."
              checked={rsvp.askDietary}
              onChange={(value) => set("askDietary", value)}
            />
            <TextField
              id="rsvp-note"
              label="A line above the form"
              hint={copy("rsvp.note").description}
              value={rsvp.note}
              onChange={(value) => set("note", value)}
              maxLength={240}
              optional
              multiline
              rows={2}
            />
          </>
        ) : null}
      </FieldGroup>

      {rsvp.enabled ? (
        <FieldGroup
          title={copy("rsvp.contact").title}
          description={copy("rsvp.contact").description}
        >
          <TextField
            id="rsvp-contactName"
            label={copy("rsvp.contact.name").title}
            value={rsvp.contactName}
            onChange={(value) => set("contactName", value)}
            maxLength={60}
            optional
            autoComplete="off"
          />
          <TextField
            id="rsvp-contactRelation"
            label={copy("rsvp.contact.relation").title}
            hint={copy("rsvp.contact.relation").description}
            value={rsvp.contactRelation}
            onChange={(value) => set("contactRelation", value)}
            maxLength={60}
            optional
            autoComplete="off"
          />
          <TextField
            id="rsvp-contactWhatsapp"
            label={copy("rsvp.contact.whatsapp").title}
            hint="A Pakistani mobile such as 0300 1234567, or any number with its country code. Guests get a button that opens a WhatsApp chat."
            type="tel"
            inputMode="tel"
            value={rsvp.contactWhatsapp}
            onChange={(value) => set("contactWhatsapp", value)}
            validate={formatProblems.whatsapp}
            maxLength={20}
            optional
            autoComplete="off"
          />
        </FieldGroup>
      ) : null}

      <aside className="rounded-3xl bg-sv-indigo/5 p-5 text-sv-muted sm:p-6">
        <h2 className="font-medium text-sv-ink">Your guest list</h2>
        <p className="mt-1 leading-relaxed">
          Adding households, choosing which events each is invited to and sending their
          personal links comes in the next part of the builder.
        </p>
      </aside>
    </StepFrame>
  );
}
