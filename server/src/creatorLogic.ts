// Creator Portal — pure security/queue logic (spec:
// ~/workspace/battle-book/creator-portal-spec.md, §4/§8).
//
// Everything here is deterministic and DB-free so the build probe
// can exercise it directly: the passphrase KDF (scrypt — a salted,
// memory-hard password hash; a fast unsalted hash is not acceptable
// for the owner code), session-token generation/hashing, the lockout
// ladder, and the audit redaction that keeps codes, tokens, and
// shipping addresses out of the audit log by construction.

import { createHash, randomBytes, scrypt, timingSafeEqual } from "node:crypto";

/** The owner code is a passphrase: 12+ characters (spec §11.1). */
export const CREATOR_MIN_CODE_LENGTH = 12;

/** Session policy (spec §4d): 30-minute idle expiry, 12-hour
 * absolute expiry, no remember-this-device in Step 1. */
export const CREATOR_SESSION_IDLE_MS = 30 * 60 * 1000;
export const CREATOR_SESSION_ABSOLUTE_MS = 12 * 60 * 60 * 1000;

/* ------------------------- Passphrase KDF -------------------------- */

const SCRYPT_N = 16384;
const SCRYPT_R = 8;
const SCRYPT_P = 1;
const SCRYPT_KEYLEN = 64;

function scryptAsync(password: string, salt: Buffer, keylen: number): Promise<Buffer> {
  return new Promise((resolve, reject) => {
    scrypt(
      password,
      salt,
      keylen,
      { N: SCRYPT_N, r: SCRYPT_R, p: SCRYPT_P, maxmem: 64 * 1024 * 1024 },
      (err, derived) => (err ? reject(err) : resolve(derived)),
    );
  });
}

/** Hashes a creator passphrase as a self-describing salted scrypt
 * string: "scrypt$N$r$p$saltB64$hashB64". The code itself is never
 * stored anywhere. */
export async function hashCreatorCode(code: string): Promise<string> {
  const salt = randomBytes(16);
  const derived = await scryptAsync(code, salt, SCRYPT_KEYLEN);
  return ["scrypt", SCRYPT_N, SCRYPT_R, SCRYPT_P, salt.toString("base64"), derived.toString("base64")].join("$");
}

/** Constant-time verification against a stored hashCreatorCode
 * string. Any malformed stored value simply fails. */
export async function verifyCreatorCode(code: string, stored: string): Promise<boolean> {
  try {
    const parts = stored.split("$");
    if (parts.length !== 6 || parts[0] !== "scrypt") return false;
    const salt = Buffer.from(parts[4] ?? "", "base64");
    const expected = Buffer.from(parts[5] ?? "", "base64");
    if (salt.length === 0 || expected.length === 0) return false;
    const derived = await scryptAsync(code, salt, expected.length);
    return derived.length === expected.length && timingSafeEqual(derived, expected);
  } catch {
    return false;
  }
}

/* --------------------------- Sessions ------------------------------ */

/** A new opaque session token: 256 bits, base64url. Only its hash
 * is ever stored server-side. */
export function generateSessionToken(): string {
  return randomBytes(32).toString("base64url");
}

/** SHA-256 of a session token. Tokens are high-entropy random
 * values, so a fast hash is the right store; the passphrase (low
 * entropy by comparison) is what gets the KDF above. */
export function hashSessionToken(token: string): string {
  return createHash("sha256").update(token, "utf8").digest("hex");
}

/** One-way fingerprint hash for device/network identifiers recorded
 * in the attempt and audit logs — enough to correlate attempts,
 * never enough to recover the identifier. */
export function hashFingerprint(value: string): string {
  return createHash("sha256").update(value, "utf8").digest("hex").slice(0, 32);
}

/* --------------------------- Lockout ------------------------------- */

/** The spec §8 ladder, as a pure function of the consecutive-failure
 * count: 5 failures lock the gate 15 minutes; 10 lock it 1 hour
 * (and the lockout is audited). Returns 0 when no lock applies. */
export function lockoutMinutesForFailures(consecutiveFailures: number): number {
  if (consecutiveFailures >= 10) return 60;
  if (consecutiveFailures >= 5) return 15;
  return 0;
}

/* ------------------------ Audit redaction -------------------------- */

const AUDIT_SECRET_KEY = /code|token|password|secret|address|stripe|card/i;

/** Redacts a before/after snapshot for the audit log: any key that
 * names a credential, token, address, or payment field is replaced
 * with "[redacted]" at any depth. The audit log records actions and
 * reasons — never secrets (spec §8). */
export function redactAuditSnapshot(value: unknown): unknown {
  if (Array.isArray(value)) return value.map((v) => redactAuditSnapshot(v));
  if (value !== null && typeof value === "object") {
    const out: Record<string, unknown> = {};
    for (const [k, v] of Object.entries(value as Record<string, unknown>)) {
      out[k] = AUDIT_SECRET_KEY.test(k) ? "[redacted]" : redactAuditSnapshot(v);
    }
    return out;
  }
  return value;
}

export function redactAuditJson(value: unknown): string {
  if (value === undefined || value === null) return "";
  try {
    return JSON.stringify(redactAuditSnapshot(value));
  } catch {
    return "";
  }
}
