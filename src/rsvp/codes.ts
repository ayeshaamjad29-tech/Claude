/**
 * Invitation codes. Six characters from an alphabet without look-alikes
 * (no 0/O, 1/I/L), so codes survive being read out over the phone or copied
 * from a printed card.
 */
export const INVITE_CODE_ALPHABET = "ABCDEFGHJKMNPQRSTUVWXYZ23456789";
export const INVITE_CODE_PATTERN = /^[ABCDEFGHJKMNPQRSTUVWXYZ23456789]{6}$/;

/** Accept "k7m 2qd" or "K7M-2QD" as typed by a guest. */
export function normaliseInviteCode(raw: string) {
  return raw.toUpperCase().replace(/[\s-]/g, "");
}

/** The link a family shares on WhatsApp: opens the site with the reply form ready. */
export function invitationPath(siteSlug: string, code: string) {
  return `/w/${siteSlug}?invite=${code}`;
}
