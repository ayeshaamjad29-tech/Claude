import "server-only";
import { createHash, randomBytes } from "node:crypto";

/**
 * Secret keys for links that grant access without an account, such as a
 * couple's edit link or a family preview link. 128 random bits, written in
 * URL-safe base64 (22 characters). Only a hash is stored, so the database
 * alone can't be used to open anyone's links.
 */
export function newSecretKey() {
  return randomBytes(16).toString("base64url");
}

export const SECRET_KEY_PATTERN = /^[A-Za-z0-9_-]{22}$/;

export function hashKey(key: string) {
  return createHash("sha256").update(key).digest("hex");
}

/** A random identifier that is not a secret, such as a site or photo id. */
export function newId() {
  return randomBytes(9).toString("base64url");
}
