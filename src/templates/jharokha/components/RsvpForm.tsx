"use client";

import { useEffect, useRef, useSyncExternalStore, type FormEvent } from "react";
import { useRsvp } from "@/rsvp/useRsvp";
import { Urdu } from "./Urdu";

export interface RsvpFormProps {
  siteSlug: string;
  /** "Zara and Rayan" */
  coupleNames: string;
  askDietary: boolean;
  /** All events in order, with a label pre-formatted in the wedding's time zone. */
  events: { id: string; name: string; when: string }[];
  contact?: { name: string; relation?: string; whatsappUrl?: string };
}

const field =
  "mt-2 block w-full rounded-xl border border-jh-ink/20 bg-white/70 px-4 py-3 text-lg text-jh-ink focus-visible:border-jh-ink";
const primaryButton =
  "inline-flex min-h-12 items-center justify-center rounded-full bg-jh-accent px-7 text-base font-medium text-white transition-colors hover:bg-jh-accent-hover disabled:opacity-60";
const textButton =
  "underline decoration-jh-gold-ink/50 underline-offset-4 hover:decoration-jh-gold-ink";

const list = new Intl.ListFormat("en-GB", { style: "long", type: "conjunction" });
const replyDate = new Intl.DateTimeFormat("en-GB", {
  day: "numeric",
  month: "long",
  year: "numeric",
});
const guestsLabel = (n: number) => `${n} ${n === 1 ? "guest" : "guests"}`;

const subscribeToNothing = () => () => {};

/**
 * The household's code from a personalised link such as ?invite=K7M2QD.
 *
 * Read from the address after hydration (null on the server and while
 * hydrating) rather than with useSearchParams, which would make React replace
 * the server-rendered form when JavaScript arrives and lose anything a guest
 * on a slow connection had already typed.
 */
function useInviteCodeFromLink() {
  return useSyncExternalStore(
    subscribeToNothing,
    () => new URLSearchParams(window.location.search).get("invite"),
    () => null,
  );
}

export function RsvpForm({
  siteSlug,
  coupleNames,
  askDietary,
  events,
  contact,
}: RsvpFormProps) {
  const initialCode = useInviteCodeFromLink();
  const rsvp = useRsvp({ siteSlug, initialCode });
  const headingRef = useRef<HTMLHeadingElement>(null);

  // When the guest moves to a new step, take them to its heading. Only after
  // the guest acted (a personalised link must not scroll the page down on
  // arrival), and only on a change of step (sending with questions unanswered
  // must leave focus on the first of them).
  const shownStage = useRef(rsvp.stage);
  useEffect(() => {
    if (shownStage.current === rsvp.stage) return;
    shownStage.current = rsvp.stage;
    if (rsvp.interacted && rsvp.stage !== "code") headingRef.current?.focus();
  }, [rsvp.stage, rsvp.interacted]);

  if (rsvp.stage === "code") {
    const onSubmit = (e: FormEvent<HTMLFormElement>) => {
      e.preventDefault();
      // Read the field itself: it may hold text typed before the page hydrated.
      const typed = e.currentTarget.elements.namedItem("invite");
      rsvp.find(typed instanceof HTMLInputElement ? typed.value : rsvp.code);
    };
    return (
      <form
        // Before JavaScript loads, submitting reloads the page as a personalised
        // link (?invite=CODE#rsvp), which then opens the household's form.
        action="#rsvp"
        onSubmit={onSubmit}
        noValidate
        className="max-w-md"
      >
        <label htmlFor="jh-invite-code" className="block text-lg font-medium">
          Invitation code
        </label>
        <p id="jh-invite-code-hint" className="mt-1 text-jh-ink-muted">
          It&apos;s printed on your card and included in the message with your invitation.
        </p>
        <input
          id="jh-invite-code"
          name="invite"
          value={rsvp.code}
          onChange={(e) => rsvp.setCode(e.target.value)}
          autoComplete="off"
          autoCapitalize="characters"
          spellCheck={false}
          maxLength={12}
          aria-invalid={rsvp.codeError ? true : undefined}
          aria-describedby={`jh-invite-code-hint${rsvp.codeError ? " jh-invite-code-error" : ""}`}
          className={`${field} font-medium tracking-[0.25em] uppercase`}
        />
        {rsvp.codeError ? (
          <p id="jh-invite-code-error" role="alert" className="mt-2 text-jh-error">
            {rsvp.codeError}
          </p>
        ) : null}
        <button type="submit" disabled={rsvp.pending} className={`${primaryButton} mt-5`}>
          {rsvp.pending ? "Finding your invitation…" : "Find my invitation"}
        </button>
        {contact ? (
          <p className="mt-6 text-jh-ink-muted">
            Can&apos;t find your code?{" "}
            {contact.whatsappUrl ? (
              <a
                href={contact.whatsappUrl}
                target="_blank"
                rel="noopener noreferrer"
                className={textButton}
              >
                Message {contact.name} on WhatsApp
                <span className="sr-only"> (opens in a new tab)</span>
              </a>
            ) : (
              <>Ask {contact.name}</>
            )}
            {contact.relation ? `, ${contact.relation}.` : "."}
          </p>
        ) : null}
      </form>
    );
  }

  const invitation = rsvp.invitation!;
  const invited = events.filter((event) => invitation.eventIds.includes(event.id));
  const heading = (text: string) => (
    <h3
      ref={headingRef}
      tabIndex={-1}
      className="font-jh-display text-[2rem] leading-tight outline-none sm:text-[2.5rem]"
    >
      {text}
    </h3>
  );

  if (rsvp.stage === "sent") {
    return (
      <div
        role="status"
        className="rounded-3xl bg-jh-night px-6 py-10 text-jh-on-night sm:px-10"
      >
        <Urdu as="p" className="text-3xl text-jh-gold">
          شکریہ
        </Urdu>
        {heading(`Shukriya, ${invitation.household}`)}
        <p className="mt-3 text-lg text-jh-on-night-muted">
          {rsvp.sentAsUpdate
            ? `Your changes have been sent to ${coupleNames}.`
            : `Your RSVP has been sent to ${coupleNames}.`}
        </p>
        <dl className="mt-8 divide-y divide-jh-gold/20 border-y border-jh-gold/20">
          {invited.map((event) => {
            const answer = rsvp.answers[event.id];
            return (
              <div
                key={event.id}
                className="flex items-baseline justify-between gap-6 py-3"
              >
                <dt className="font-jh-display text-xl">{event.name}</dt>
                <dd className="text-jh-on-night-muted">
                  {answer.attending ? guestsLabel(answer.guests) : "Not attending"}
                </dd>
              </div>
            );
          })}
        </dl>
        <button
          type="button"
          onClick={rsvp.edit}
          className="mt-8 inline-flex min-h-11 items-center rounded-full border border-jh-gold/50 px-6 hover:bg-white/5"
        >
          Change RSVP
        </button>
      </div>
    );
  }

  const onSubmit = (e: FormEvent) => {
    e.preventDefault();
    const missing = rsvp.submit();
    if (missing.length > 0)
      document.getElementById(`jh-attend-${missing[0]}-yes`)?.focus();
  };

  return (
    <form onSubmit={onSubmit} noValidate>
      {heading(`Dear ${invitation.household}`)}
      <p className="mt-3 text-lg leading-relaxed text-jh-ink-muted">
        You&apos;re invited to the {list.format(invited.map((event) => event.name))}, for
        up to {guestsLabel(invitation.maxGuests)}.{" "}
        <button type="button" onClick={rsvp.changeCode} className={textButton}>
          Not your invitation? Enter a different code
        </button>
      </p>
      {rsvp.savedReply ? (
        <p className="mt-4 rounded-2xl border border-jh-gold-ink/30 bg-white/60 px-5 py-4 text-lg leading-relaxed">
          You replied on {replyDate.format(new Date(rsvp.savedReply.submittedAt))}. Your
          answers are below: change anything, then send again.
        </p>
      ) : null}

      <div className="mt-10 space-y-5">
        {invited.map((event) => {
          const answer = rsvp.answers[event.id];
          const isMissing = rsvp.missing.includes(event.id);
          const errorId = `jh-attend-${event.id}-error`;
          return (
            <fieldset
              key={event.id}
              aria-describedby={isMissing ? errorId : undefined}
              className={`rounded-2xl border bg-white/60 px-5 pt-4 pb-5 sm:px-6 ${isMissing ? "border-jh-error" : "border-jh-ink/15"}`}
            >
              <legend className="float-left w-full">
                <span className="block font-jh-display text-2xl">{event.name}</span>
                <span className="block text-jh-ink-muted">{event.when}</span>
              </legend>
              <div className="clear-both flex flex-wrap items-center gap-x-3 gap-y-3 pt-4">
                {[
                  { value: true, label: "Attending", suffix: "yes" },
                  { value: false, label: "Not attending", suffix: "no" },
                ].map((option) => (
                  <label
                    key={option.suffix}
                    // The choice is shown by a tick as well as by colour, and in
                    // Windows high contrast mode (which removes backgrounds) by
                    // the system highlight colour.
                    className="group inline-flex min-h-11 cursor-pointer items-center gap-2 rounded-full border border-jh-ink/25 px-5 transition-colors select-none hover:border-jh-ink/60 has-checked:border-jh-ink has-checked:bg-jh-ink has-checked:text-jh-paper has-focus-visible:outline-2 has-focus-visible:outline-offset-2 has-focus-visible:outline-jh-ink forced-colors:has-checked:border-[Highlight] forced-colors:has-checked:bg-[Highlight] forced-colors:has-checked:text-[HighlightText] forced-colors:has-checked:forced-color-adjust-none"
                  >
                    <input
                      id={`jh-attend-${event.id}-${option.suffix}`}
                      type="radio"
                      name={`attend-${event.id}`}
                      checked={answer.attending === option.value}
                      onChange={() => rsvp.setAttending(event.id, option.value)}
                      className="sr-only"
                    />
                    <svg
                      aria-hidden
                      viewBox="0 0 16 16"
                      className="-ml-1 hidden size-4 group-has-checked:block"
                    >
                      <path
                        d="M3 8.5 6.5 12 13 4.5"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="2"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                      />
                    </svg>
                    {option.label}
                  </label>
                ))}
                {answer.attending ? (
                  <label className="ml-1 inline-flex items-center gap-2 text-jh-ink-muted">
                    Guests
                    <select
                      value={answer.guests}
                      onChange={(e) => rsvp.setGuests(event.id, Number(e.target.value))}
                      className="min-h-11 rounded-xl border border-jh-ink/25 bg-white/80 px-3 text-base text-jh-ink"
                    >
                      {Array.from({ length: invitation.maxGuests }, (_, i) => i + 1).map(
                        (n) => (
                          <option key={n} value={n}>
                            {n}
                          </option>
                        ),
                      )}
                    </select>
                  </label>
                ) : null}
              </div>
              {isMissing ? (
                <p id={errorId} className="mt-3 text-jh-error">
                  Choose whether you&apos;ll attend the {event.name}.
                </p>
              ) : null}
            </fieldset>
          );
        })}
      </div>

      <div className="mt-10 space-y-6">
        <div>
          <label htmlFor="jh-whatsapp" className="block text-lg font-medium">
            WhatsApp number{" "}
            <span className="font-normal text-jh-ink-muted">(optional)</span>
          </label>
          <p id="jh-whatsapp-hint" className="mt-1 text-jh-ink-muted">
            For updates on the day, such as a change of timing.
          </p>
          <input
            id="jh-whatsapp"
            type="tel"
            autoComplete="tel"
            value={rsvp.details.whatsapp}
            onChange={(e) => rsvp.setDetail("whatsapp", e.target.value)}
            aria-describedby="jh-whatsapp-hint"
            maxLength={20}
            className={`${field} max-w-xs`}
          />
        </div>
        {askDietary ? (
          <div>
            <label htmlFor="jh-dietary" className="block text-lg font-medium">
              Dietary requirements{" "}
              <span className="font-normal text-jh-ink-muted">(optional)</span>
            </label>
            <input
              id="jh-dietary"
              value={rsvp.details.dietary}
              onChange={(e) => rsvp.setDetail("dietary", e.target.value)}
              maxLength={300}
              className={field}
            />
          </div>
        ) : null}
        <div>
          <label htmlFor="jh-message" className="block text-lg font-medium">
            Message for {coupleNames}{" "}
            <span className="font-normal text-jh-ink-muted">(optional)</span>
          </label>
          <textarea
            id="jh-message"
            rows={4}
            value={rsvp.details.message}
            onChange={(e) => rsvp.setDetail("message", e.target.value)}
            maxLength={1000}
            className={`${field} resize-y leading-relaxed`}
          />
        </div>
      </div>

      {rsvp.sendError ? (
        <p role="alert" className="mt-6 text-jh-error">
          {rsvp.sendError}
        </p>
      ) : null}
      {rsvp.missing.length > 0 ? (
        <p role="alert" className="mt-6 text-jh-error">
          Answer for{" "}
          {list.format(
            invited
              .filter((e) => rsvp.missing.includes(e.id))
              .map((e) => `the ${e.name}`),
          )}{" "}
          to send your RSVP.
        </p>
      ) : null}
      <button type="submit" disabled={rsvp.pending} className={`${primaryButton} mt-8`}>
        {rsvp.pending ? "Sending…" : rsvp.savedReply ? "Send changes" : "Send RSVP"}
      </button>
    </form>
  );
}
