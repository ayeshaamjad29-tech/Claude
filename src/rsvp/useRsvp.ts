"use client";

import { useCallback, useEffect, useRef, useState, useTransition } from "react";
import { lookupInvitation, sendRsvp } from "./actions";
import { normaliseInviteCode } from "./codes";
import type { InvitationView, RsvpReply, StoredReply } from "./types";

/**
 * The RSVP flow without any presentation, so every template can dress it
 * differently: find the invitation by code, answer each event, send.
 */

export type RsvpStage = "code" | "reply" | "sent";

export interface Answer {
  attending: boolean | null;
  guests: number;
}

export interface Details {
  whatsapp: string;
  dietary: string;
  message: string;
}

const emptyDetails: Details = { whatsapp: "", dietary: "", message: "" };

export function useRsvp({
  siteSlug,
  initialCode,
}: {
  siteSlug: string;
  initialCode?: string | null;
}) {
  const [stage, setStage] = useState<RsvpStage>("code");
  const [code, setCode] = useState(initialCode ?? "");
  const [invitation, setInvitation] = useState<InvitationView | null>(null);
  const [answers, setAnswers] = useState<Record<string, Answer>>({});
  const [details, setDetails] = useState<Details>(emptyDetails);
  /** The household's current reply on record, if they have replied before. */
  const [savedReply, setSavedReply] = useState<StoredReply | null>(null);
  /** Whether the reply just sent replaced an earlier one. */
  const [sentAsUpdate, setSentAsUpdate] = useState(false);
  const [codeError, setCodeError] = useState<string | null>(null);
  const [missing, setMissing] = useState<string[]>([]);
  const [sendError, setSendError] = useState<string | null>(null);
  const [pending, startTransition] = useTransition();
  /** True once the guest has acted, so templates only move focus in response to them. */
  const [interacted, setInteracted] = useState(false);

  const find = useCallback(
    (raw: string, { automatic = false } = {}) => {
      if (!automatic) setInteracted(true);
      if (!normaliseInviteCode(raw)) {
        setCodeError("Enter the code from your invitation.");
        return;
      }
      setCodeError(null);
      startTransition(async () => {
        const result = await lookupInvitation(siteSlug, raw);
        if (!result.ok) {
          setCodeError(result.error);
          return;
        }
        const found = result.invitation;
        const previous = result.reply;
        setInvitation(found);
        setCode(found.code);
        setSavedReply(previous);
        // A household that replied before starts from its answers on record.
        setAnswers(
          Object.fromEntries(
            found.eventIds.map((id): [string, Answer] => {
              const earlier = previous?.answers.find((answer) => answer.eventId === id);
              if (!earlier) return [id, { attending: null, guests: found.maxGuests }];
              return [
                id,
                {
                  attending: earlier.attending,
                  guests: earlier.attending
                    ? Math.min(Math.max(earlier.guests, 1), found.maxGuests)
                    : found.maxGuests,
                },
              ];
            }),
          ),
        );
        setDetails(
          previous
            ? {
                whatsapp: previous.whatsapp ?? "",
                dietary: previous.dietary ?? "",
                message: previous.message ?? "",
              }
            : emptyDetails,
        );
        setMissing([]);
        setSendError(null);
        setStage("reply");
      });
    },
    [siteSlug],
  );

  // A personalised link (?invite=CODE) opens straight to the household's form.
  const openedFromLink = useRef(false);
  useEffect(() => {
    if (initialCode && !openedFromLink.current) {
      openedFromLink.current = true;
      find(initialCode, { automatic: true });
    }
  }, [initialCode, find]);

  const setAttending = (eventId: string, attending: boolean) => {
    setAnswers((current) => ({
      ...current,
      [eventId]: { ...current[eventId], attending },
    }));
    setMissing((current) => current.filter((id) => id !== eventId));
  };

  const setGuests = (eventId: string, guests: number) =>
    setAnswers((current) => ({ ...current, [eventId]: { ...current[eventId], guests } }));

  const setDetail = (field: keyof Details, value: string) =>
    setDetails((current) => ({ ...current, [field]: value }));

  /** Returns the ids of unanswered events, so the form can move focus to the first. */
  const submit = (): string[] => {
    if (!invitation) return [];
    setInteracted(true);
    const unanswered = invitation.eventIds.filter(
      (id) => answers[id]?.attending === null,
    );
    setMissing(unanswered);
    if (unanswered.length > 0) return unanswered;

    const optional = (value: string) => value.trim() || undefined;
    const reply: RsvpReply = {
      answers: invitation.eventIds.map((eventId) => ({
        eventId,
        attending: answers[eventId].attending === true,
        guests: answers[eventId].attending ? answers[eventId].guests : 0,
      })),
      whatsapp: optional(details.whatsapp),
      dietary: optional(details.dietary),
      message: optional(details.message),
    };

    setSendError(null);
    startTransition(async () => {
      const result = await sendRsvp(siteSlug, invitation.code, reply);
      if (result.ok) {
        setSentAsUpdate(savedReply !== null);
        setSavedReply(result.reply);
        setStage("sent");
      } else setSendError(result.error);
    });
    return [];
  };

  const edit = () => {
    setInteracted(true);
    setStage("reply");
  };

  const changeCode = () => {
    setInteracted(true);
    setInvitation(null);
    setCode("");
    setAnswers({});
    setDetails(emptyDetails);
    setSavedReply(null);
    setMissing([]);
    setSendError(null);
    setStage("code");
  };

  return {
    stage,
    code,
    setCode,
    invitation,
    answers,
    details,
    savedReply,
    sentAsUpdate,
    codeError,
    missing,
    sendError,
    pending,
    interacted,
    find,
    setAttending,
    setGuests,
    setDetail,
    submit,
    edit,
    changeCode,
  };
}
