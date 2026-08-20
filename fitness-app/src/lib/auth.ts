import "server-only";
import bcrypt from "bcryptjs";
import { createHash, randomBytes } from "crypto";

const BCRYPT_ROUNDS = 12;
const SESSION_DURATION_MS = 30 * 24 * 60 * 60 * 1000; // 30 days

export const SESSION_COOKIE_NAME = "session";

export function hashPassword(password: string) {
  return bcrypt.hash(password, BCRYPT_ROUNDS);
}

export function verifyPassword(password: string, hash: string) {
  return bcrypt.compare(password, hash);
}

/**
 * A valid bcrypt hash of a password nobody typed, computed once at module
 * load. Login compares against this when the email isn't registered, so a
 * bad email and a bad password take the same amount of time and a login
 * attempt can't be used to enumerate which emails have accounts.
 */
export const DUMMY_PASSWORD_HASH = bcrypt.hashSync("no-account-has-this-password", BCRYPT_ROUNDS);

/** Raw bearer token that goes in the cookie. Never stored as-is. */
export function generateSessionToken() {
  return randomBytes(32).toString("base64url");
}

/** What actually gets stored/looked up in the DB, so a DB leak isn't a replayable session. */
export function hashSessionToken(token: string) {
  return createHash("sha256").update(token).digest("hex");
}

export function sessionExpiry() {
  return new Date(Date.now() + SESSION_DURATION_MS);
}
