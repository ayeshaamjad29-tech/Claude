"use client";

import { useEffect, useRef, useState } from "react";
import { eventKinds, type EventKind } from "@/content/schema";
import type { EventDraft } from "../draft";
import { eventPresets, quickAddKinds } from "../presets";
import { eventLabel, formatProblems, isDate, isTime, isWebLink } from "../progress";
import { useBuilder } from "./BuilderProvider";
import { FieldGroup, SelectField, TextField, buttonClass, inputClass } from "./fields";
import { REVEAL_EVENT } from "./reveal";
import { StepFrame } from "./StepFrame";

const MAX_EVENTS = 12;

const weekdayDate = new Intl.DateTimeFormat("en-GB", {
  weekday: "long",
  day: "numeric",
  month: "long",
  year: "numeric",
  timeZone: "UTC",
});
const clock = new Intl.DateTimeFormat("en-US", {
  hour: "numeric",
  minute: "2-digit",
  timeZone: "UTC",
});

/** "Friday 19 March 2027, 5:00 PM", from the draft's own date and time. */
function describeWhen(event: EventDraft) {
  if (!isDate(event.date)) return "No date yet";
  const day = weekdayDate.format(new Date(`${event.date}T00:00:00Z`));
  if (!isTime(event.startTime)) return day;
  return `${day}, ${clock.format(new Date(`1970-01-01T${event.startTime}:00Z`))}`;
}

function newEvent(kind: EventKind, takenIds: string[]): EventDraft {
  const preset = eventPresets[kind];
  const base = kind === "other" ? "event" : kind;
  let id = base;
  for (let n = 2; takenIds.includes(id); n++) id = `${base}-${n}`;
  return {
    id,
    kind,
    name: preset.name,
    urduName: preset.urduName,
    date: "",
    startTime: "",
    endTime: "",
    hostedBy: "",
    description: "",
    venue: { name: "", address: "", city: "", mapUrl: "", directions: "" },
    dressCode: { summary: "", details: "", palette: [] },
    notes: [],
  };
}

export function EventsStep() {
  const { draft, update, copy } = useBuilder();
  const { list, countdownEventId } = draft.events;
  const [open, setOpen] = useState<string | null>(null);
  const focusAfterAdd = useRef<string | null>(null);

  // A newly added event opens with its name field focused.
  useEffect(() => {
    if (focusAfterAdd.current && open === focusAfterAdd.current) {
      document.getElementById(`event-${open}-name`)?.focus();
      focusAfterAdd.current = null;
    }
  }, [open]);

  // Links in "Still to add" open the event that holds the field.
  useEffect(() => {
    const onReveal = (event: Event) => {
      const id = (event as CustomEvent<string>).detail;
      const owner = list.find((item) => id.startsWith(`event-${item.id}-`));
      if (owner) setOpen(owner.id);
    };
    window.addEventListener(REVEAL_EVENT, onReveal);
    return () => window.removeEventListener(REVEAL_EVENT, onReveal);
  }, [list]);

  const setList = (change: (current: EventDraft[]) => EventDraft[]) =>
    update("events", (events) => ({ ...events, list: change(events.list) }));

  const add = (kind: EventKind) => {
    const event = newEvent(
      kind,
      list.map((item) => item.id),
    );
    setList((current) => [...current, event]);
    focusAfterAdd.current = event.id;
    setOpen(event.id);
  };

  const remove = (id: string) => {
    update("events", (events) => ({
      list: events.list.filter((item) => item.id !== id),
      countdownEventId: events.countdownEventId === id ? "" : events.countdownEventId,
    }));
    document.getElementById("add-event")?.focus();
  };

  const sorted = [...list].sort((a, b) =>
    `${a.date || "9"}${a.startTime}`.localeCompare(`${b.date || "9"}${b.startTime}`),
  );

  return (
    <StepFrame
      stepId="events"
      intro="Add every function guests may be invited to, from the Dholki to the Walima. Your website sorts them by date, and each guest's invitation can include only some of them."
    >
      {list.length > 0 ? (
        <ul className="space-y-4" aria-label="Your events">
          {list.map((event) => (
            <li key={event.id}>
              <EventCard
                event={event}
                open={open === event.id}
                onToggle={() => setOpen(open === event.id ? null : event.id)}
                onChange={(next) =>
                  setList((current) =>
                    current.map((item) => (item.id === event.id ? next : item)),
                  )
                }
                onRemove={() => remove(event.id)}
                siteCity={draft.couple.city}
              />
            </li>
          ))}
        </ul>
      ) : null}

      <section
        aria-labelledby="add-event"
        className="rounded-3xl bg-sv-indigo/5 p-5 sm:p-6"
      >
        <h2 id="add-event" tabIndex={-1} className="font-brand text-2xl outline-none">
          {list.length === 0 ? "Add your first event" : "Add another event"}
        </h2>
        {list.length >= MAX_EVENTS ? (
          <p className="mt-2 text-sv-muted">You can add up to {MAX_EVENTS} events.</p>
        ) : (
          <ul className="mt-4 flex flex-wrap gap-2">
            {quickAddKinds.map((kind) => (
              <li key={kind}>
                <button
                  type="button"
                  onClick={() => add(kind)}
                  className={buttonClass.secondary}
                >
                  <span aria-hidden>+</span> {eventPresets[kind].label}
                </button>
              </li>
            ))}
          </ul>
        )}
      </section>

      {list.length > 1 ? (
        <fieldset className="rounded-3xl border border-sv-ink/10 bg-white/70 p-5 sm:p-7">
          <legend className="float-left w-full font-brand text-2xl">
            {copy("countdownEventId").title}
          </legend>
          <p className="clear-both pt-1 text-sm text-sv-muted">
            The countdown at the top of your website runs to this event. Most families
            choose the Baraat or the Nikkah.
          </p>
          <div className="clear-both space-y-2 pt-4">
            {sorted.map((event) => (
              <label
                key={event.id}
                className="flex min-h-11 cursor-pointer items-center gap-3 rounded-xl px-2 hover:bg-sv-indigo/5"
              >
                <input
                  type="radio"
                  name="countdown"
                  value={event.id}
                  checked={countdownEventId === event.id}
                  onChange={() =>
                    update("events", (events) => ({
                      ...events,
                      countdownEventId: event.id,
                    }))
                  }
                  className="size-5 accent-sv-indigo"
                />
                <span>
                  {eventLabel(event)}
                  <span className="text-sv-muted"> · {describeWhen(event)}</span>
                </span>
              </label>
            ))}
          </div>
        </fieldset>
      ) : null}
    </StepFrame>
  );
}

function EventCard({
  event,
  open,
  onToggle,
  onChange,
  onRemove,
  siteCity,
}: {
  event: EventDraft;
  open: boolean;
  onToggle: () => void;
  onChange: (next: EventDraft) => void;
  onRemove: () => void;
  siteCity: string;
}) {
  const { copy } = useBuilder();
  const [confirming, setConfirming] = useState(false);
  const id = (field: string) => `event-${event.id}-${field}`;
  const panelId = id("details");
  const preset = eventPresets[event.kind];

  const set = <K extends keyof EventDraft>(field: K, value: EventDraft[K]) =>
    onChange({ ...event, [field]: value });
  const setVenue = (field: keyof EventDraft["venue"], value: string) =>
    onChange({ ...event, venue: { ...event.venue, [field]: value } });
  const setDress = (dressCode: EventDraft["dressCode"]) =>
    onChange({ ...event, dressCode });

  const changeKind = (kind: EventKind) => {
    // Rename an event still called by its old kind's name; keep anything the couple typed.
    const previous = eventPresets[event.kind];
    const next = eventPresets[kind];
    onChange({
      ...event,
      kind,
      name: !event.name || event.name === previous.name ? next.name : event.name,
      urduName:
        !event.urduName || event.urduName === previous.urduName
          ? next.urduName
          : event.urduName,
    });
  };

  const mapUrl = event.venue.mapUrl.trim();
  const endsNextDay =
    isTime(event.startTime) && isTime(event.endTime) && event.endTime <= event.startTime;

  return (
    <article
      aria-labelledby={id("title")}
      className="rounded-3xl border border-sv-ink/10 bg-white shadow-[0_1px_3px_rgb(26_21_48/0.06)]"
    >
      <div className="flex flex-wrap items-start justify-between gap-x-4 gap-y-2 p-5 sm:p-6">
        <div className="min-w-0">
          <h2 id={id("title")} className="font-brand text-2xl leading-tight">
            {eventLabel(event) === "this event" ? "New event" : event.name}
          </h2>
          <p className="mt-1 text-sv-muted">
            {describeWhen(event)}
            {event.venue.name.trim() ? ` · ${event.venue.name.trim()}` : ""}
          </p>
        </div>
        <button
          type="button"
          onClick={onToggle}
          aria-expanded={open}
          aria-controls={panelId}
          className={buttonClass.secondary}
        >
          {open ? "Done" : "Edit"}
          <span className="sr-only"> {event.name || "event"}</span>
        </button>
      </div>

      <div
        id={panelId}
        hidden={!open}
        className="space-y-8 border-t border-sv-ink/10 p-5 sm:p-6"
      >
        <div className="grid gap-6 sm:grid-cols-2">
          <SelectField
            id={id("kind")}
            label={copy("events.0.kind").title}
            hint="Sets the event's traditional colours on your website."
            value={event.kind}
            onChange={(value) => changeKind(value as EventKind)}
            options={eventKinds.map((kind) => ({
              value: kind,
              label: kind === "other" ? "Other" : eventPresets[kind].label,
            }))}
          />
          <TextField
            id={id("name")}
            label={copy("events.0.name").title}
            hint={copy("events.0.name").description}
            value={event.name}
            onChange={(value) => set("name", value)}
            maxLength={60}
            autoComplete="off"
          />
        </div>
        <TextField
          id={id("urduName")}
          label={copy("events.0.urduName").title}
          value={event.urduName}
          onChange={(value) => set("urduName", value)}
          maxLength={60}
          optional
          urdu
          autoComplete="off"
        />

        <div className="grid gap-6 sm:grid-cols-3">
          <TextField
            id={id("date")}
            label="Date"
            type="date"
            value={event.date}
            onChange={(value) => set("date", value)}
          />
          <TextField
            id={id("startTime")}
            label="Starts"
            type="time"
            hint={
              preset.startTime
                ? `Often around ${clock.format(new Date(`1970-01-01T${preset.startTime}:00Z`))}`
                : undefined
            }
            value={event.startTime}
            onChange={(value) => set("startTime", value)}
          />
          <TextField
            id={id("endTime")}
            label="Ends"
            type="time"
            optional
            hint={endsNextDay ? "After midnight, the next day" : undefined}
            value={event.endTime}
            onChange={(value) => set("endTime", value)}
          />
        </div>

        <TextField
          id={id("hostedBy")}
          label={copy("events.0.hostedBy").title}
          hint={copy("events.0.hostedBy").description}
          value={event.hostedBy}
          onChange={(value) => set("hostedBy", value)}
          maxLength={120}
          optional
          autoComplete="off"
        />
        <TextField
          id={id("description")}
          label={copy("events.0.description").title}
          hint={copy("events.0.description").description}
          value={event.description}
          onChange={(value) => set("description", value)}
          maxLength={500}
          optional
          multiline
          rows={3}
        />

        <FieldGroup title="Venue">
          <TextField
            id={id("venueName")}
            label={copy("events.0.venue.name").title}
            hint={copy("events.0.venue.name").description}
            value={event.venue.name}
            onChange={(value) => setVenue("name", value)}
            maxLength={100}
            autoComplete="off"
          />
          <TextField
            id={id("venueAddress")}
            label={copy("events.0.venue.address").title}
            hint={copy("events.0.venue.address").description}
            value={event.venue.address}
            onChange={(value) => setVenue("address", value)}
            maxLength={160}
            autoComplete="off"
          />
          <TextField
            id={id("venueCity")}
            label={copy("events.0.venue.city").title}
            hint={
              siteCity.trim()
                ? `Leave blank if it's in ${siteCity.trim()}.`
                : "Leave blank if it's in the wedding city."
            }
            value={event.venue.city}
            onChange={(value) => setVenue("city", value)}
            maxLength={60}
            optional
            autoComplete="off"
          />
          <TextField
            id={id("mapUrl")}
            label="Google Maps link"
            hint="In Google Maps, find the venue, tap Share and copy the link. Without one, the Maps button searches for the venue's name and address."
            type="url"
            inputMode="url"
            value={event.venue.mapUrl}
            onChange={(value) => setVenue("mapUrl", value)}
            validate={formatProblems.mapUrl}
            maxLength={500}
            optional
            autoComplete="off"
          />
          {isWebLink(mapUrl) ? (
            <a
              href={mapUrl}
              target="_blank"
              rel="noopener noreferrer"
              className={`${buttonClass.quiet} -mt-3`}
            >
              Check the link opens the right place
              <span className="sr-only"> (opens in a new tab)</span>
            </a>
          ) : null}
          <TextField
            id={id("directions")}
            label={copy("events.0.venue.directions").title}
            hint={copy("events.0.venue.directions").description}
            value={event.venue.directions}
            onChange={(value) => setVenue("directions", value)}
            maxLength={300}
            optional
            multiline
            rows={2}
          />
        </FieldGroup>

        <FieldGroup
          title="Dress code"
          description="Optional. Colour swatches help guests who are shopping for an outfit."
        >
          {preset.dressCode && event.dressCode.palette.length === 0 ? (
            <button
              type="button"
              onClick={() =>
                setDress({
                  summary: event.dressCode.summary || preset.dressCode!.summary,
                  details: event.dressCode.details || preset.dressCode!.details || "",
                  palette: preset.dressCode!.palette,
                })
              }
              className={buttonClass.secondary}
            >
              Use the traditional {preset.label} colours
            </button>
          ) : null}
          <TextField
            id={id("dressSummary")}
            label={copy("events.0.dressCode.summary").title}
            hint={copy("events.0.dressCode.summary").description}
            value={event.dressCode.summary}
            onChange={(value) => setDress({ ...event.dressCode, summary: value })}
            maxLength={120}
            optional
            autoComplete="off"
          />
          <TextField
            id={id("dressDetails")}
            label={copy("events.0.dressCode.details").title}
            hint={copy("events.0.dressCode.details").description}
            value={event.dressCode.details}
            onChange={(value) => setDress({ ...event.dressCode, details: value })}
            maxLength={300}
            optional
            autoComplete="off"
          />
          <Swatches
            eventId={event.id}
            palette={event.dressCode.palette}
            onChange={(palette) => setDress({ ...event.dressCode, palette })}
            disabled={!event.dressCode.summary.trim()}
          />
        </FieldGroup>

        <Notes
          eventId={event.id}
          notes={event.notes}
          onChange={(notes) => set("notes", notes)}
          hint={copy("events.0.notes").description}
        />

        <div className="flex flex-wrap items-center justify-between gap-3 border-t border-sv-ink/10 pt-5">
          {confirming ? (
            <p
              className="flex flex-wrap items-center gap-2"
              role="group"
              aria-label="Confirm"
            >
              <span>Remove {eventLabel(event)}?</span>
              <button type="button" onClick={onRemove} className={buttonClass.danger}>
                Yes, remove it
              </button>
              <button
                type="button"
                onClick={() => setConfirming(false)}
                className={buttonClass.quiet}
              >
                Keep it
              </button>
            </p>
          ) : (
            <button
              type="button"
              onClick={() => setConfirming(true)}
              className={buttonClass.danger}
            >
              Remove this event
            </button>
          )}
          <button type="button" onClick={onToggle} className={buttonClass.secondary}>
            Done
          </button>
        </div>
      </div>
    </article>
  );
}

function Swatches({
  eventId,
  palette,
  onChange,
  disabled,
}: {
  eventId: string;
  palette: EventDraft["dressCode"]["palette"];
  onChange: (palette: EventDraft["dressCode"]["palette"]) => void;
  disabled: boolean;
}) {
  const { copy } = useBuilder();
  const setSwatch = (index: number, change: Partial<(typeof palette)[number]>) =>
    onChange(
      palette.map((swatch, i) => (i === index ? { ...swatch, ...change } : swatch)),
    );
  const titleId = `event-${eventId}-swatches`;

  return (
    <div role="group" aria-labelledby={titleId}>
      <p id={titleId} className="text-[0.9375rem] font-medium">
        {copy("events.0.dressCode.palette").title}
        <span className="font-normal text-sv-muted"> (optional)</span>
      </p>
      <p className="mt-1 text-sm text-sv-muted">
        {disabled
          ? "Add a dress code first: swatches are shown beside it."
          : copy("events.0.dressCode.palette").description}
      </p>
      {palette.length > 0 ? (
        <ul className="mt-3 space-y-2">
          {palette.map((swatch, index) => (
            <li key={index} className="flex items-center gap-2">
              <input
                type="color"
                value={swatch.hex}
                onChange={(e) => setSwatch(index, { hex: e.target.value.toUpperCase() })}
                aria-label={`Colour of swatch ${index + 1}`}
                className="h-11 w-14 shrink-0 cursor-pointer rounded-lg border border-sv-ink/20 bg-white p-1"
              />
              <input
                type="text"
                value={swatch.name}
                onChange={(e) => setSwatch(index, { name: e.target.value })}
                aria-label={`Name of swatch ${index + 1}`}
                placeholder="Colour name, such as Haldi"
                maxLength={30}
                className={`${inputClass} mt-0 min-w-0 flex-1`}
              />
              <button
                type="button"
                onClick={() => onChange(palette.filter((_, i) => i !== index))}
                className={`${buttonClass.quiet} shrink-0`}
              >
                Remove<span className="sr-only"> swatch {index + 1}</span>
              </button>
            </li>
          ))}
        </ul>
      ) : null}
      {palette.length < 6 ? (
        <button
          type="button"
          disabled={disabled}
          onClick={() => onChange([...palette, { name: "", hex: "#C9A456" }])}
          className={`${buttonClass.secondary} mt-3`}
        >
          <span aria-hidden>+</span> Add a colour
        </button>
      ) : null}
    </div>
  );
}

function Notes({
  eventId,
  notes,
  onChange,
  hint,
}: {
  eventId: string;
  notes: string[];
  onChange: (notes: string[]) => void;
  hint?: string;
}) {
  const titleId = `event-${eventId}-notes`;
  const lastAdded = useRef(false);
  const lastInput = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (lastAdded.current) lastInput.current?.focus();
    lastAdded.current = false;
  }, [notes.length]);

  return (
    <div role="group" aria-labelledby={titleId}>
      <p id={titleId} className="text-[0.9375rem] font-medium">
        Notes for guests<span className="font-normal text-sv-muted"> (optional)</span>
      </p>
      {hint ? <p className="mt-1 text-sm text-sv-muted">{hint}</p> : null}
      {notes.length > 0 ? (
        <ul className="mt-3 space-y-2">
          {notes.map((note, index) => (
            <li key={index} className="flex items-center gap-2">
              <input
                ref={index === notes.length - 1 ? lastInput : undefined}
                type="text"
                value={note}
                onChange={(e) =>
                  onChange(notes.map((item, i) => (i === index ? e.target.value : item)))
                }
                aria-label={`Note ${index + 1}`}
                maxLength={200}
                className={`${inputClass} mt-0 min-w-0 flex-1`}
              />
              <button
                type="button"
                onClick={() => onChange(notes.filter((_, i) => i !== index))}
                className={`${buttonClass.quiet} shrink-0`}
              >
                Remove<span className="sr-only"> note {index + 1}</span>
              </button>
            </li>
          ))}
        </ul>
      ) : null}
      {notes.length < 8 ? (
        <button
          type="button"
          onClick={() => {
            lastAdded.current = true;
            onChange([...notes, ""]);
          }}
          className={`${buttonClass.secondary} mt-3`}
        >
          <span aria-hidden>+</span> Add a note
        </button>
      ) : null}
    </div>
  );
}
