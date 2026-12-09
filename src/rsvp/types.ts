/** Shapes shared by the browser and the server. Safe to import anywhere. */

/** What a guest's browser learns about their own invitation, and nothing more. */
export interface InvitationView {
  code: string;
  /** How the household is addressed, e.g. "Malik family". */
  household: string;
  maxGuests: number;
  /** Events this household is invited to. */
  eventIds: string[];
}

export interface EventAnswer {
  eventId: string;
  attending: boolean;
  /** 0 when not attending. */
  guests: number;
}

export interface RsvpReply {
  answers: EventAnswer[];
  whatsapp?: string;
  dietary?: string;
  message?: string;
}

export type LookupResult =
  { ok: true; invitation: InvitationView } | { ok: false; error: string };

export type SendResult = { ok: true } | { ok: false; error: string };
