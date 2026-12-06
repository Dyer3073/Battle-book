// Creator Portal — pure security/queue logic (spec:
// ~/workspace/battle-book/creator-portal-spec.md, §4/§8).
//
// Everything here is deterministic and DB-free so the build probe
// can exercise it directly: the passphrase KDF (PBKDF2-HMAC-SHA256 —
// a salted, iterated password hash; a fast unsalted hash is not
// acceptable for the owner code), session-token generation/hashing,
// the lockout ladder, and the audit redaction that keeps codes,
// tokens, and shipping addresses out of the audit log by
// construction.
//
// PORTABILITY: action code runs in a portable bundle with no Node or
// Bun host modules, so this file uses only WebCrypto
// (crypto.subtle / crypto.getRandomValues) and a self-contained
// SHA-256 for the two synchronous token hashes. (The original build
// used node:crypto's scrypt; the platform's action validator forbids
// host imports, so the KDF moved to PBKDF2 at the OWASP-recommended
// 600,000 iterations for HMAC-SHA256. Stored hashes are
// self-describing, and no credential existed before this change, so
// no stored hash needed migrating.)

/** The owner code is a passphrase: 12+ characters (spec §11.1). */
export const CREATOR_MIN_CODE_LENGTH = 12;

/** Session policy (spec §4d): 30-minute idle expiry, 12-hour
 * absolute expiry, no remember-this-device in Step 1. */
export const CREATOR_SESSION_IDLE_MS = 30 * 60 * 1000;
export const CREATOR_SESSION_ABSOLUTE_MS = 12 * 60 * 60 * 1000;

/* --------------------------- Base64 -------------------------------- */

const B64_ALPHABET = "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/";

function bytesToBase64(bytes: Uint8Array): string {
  let out = "";
  for (let i = 0; i < bytes.length; i += 3) {
    const b0 = bytes[i] ?? 0;
    const b1 = bytes[i + 1];
    const b2 = bytes[i + 2];
    out += B64_ALPHABET[b0 >> 2];
    out += B64_ALPHABET[((b0 & 0x03) << 4) | ((b1 ?? 0) >> 4)];
    out += b1 === undefined ? "=" : B64_ALPHABET[((b1 & 0x0f) << 2) | ((b2 ?? 0) >> 6)];
    out += b2 === undefined ? "=" : B64_ALPHABET[b2 & 0x3f];
  }
  return out;
}

function base64ToBytes(text: string): Uint8Array {
  const clean = text.replace(/=+$/, "");
  const out = new Uint8Array(Math.floor((clean.length * 6) / 8));
  let buffer = 0;
  let bits = 0;
  let pos = 0;
  for (const ch of clean) {
    const value = B64_ALPHABET.indexOf(ch);
    if (value < 0) return new Uint8Array(0);
    buffer = (buffer << 6) | value;
    bits += 6;
    if (bits >= 8) {
      bits -= 8;
      out[pos] = (buffer >> bits) & 0xff;
      pos += 1;
    }
  }
  return out.subarray(0, pos);
}

function bytesToBase64Url(bytes: Uint8Array): string {
  return bytesToBase64(bytes).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
}

function bytesToHex(bytes: Uint8Array): string {
  let out = "";
  for (const b of bytes) out += b.toString(16).padStart(2, "0");
  return out;
}

/** Constant-time equality for byte arrays (lengths are not secret). */
function timingSafeEqualBytes(a: Uint8Array, b: Uint8Array): boolean {
  if (a.length !== b.length) return false;
  let diff = 0;
  for (let i = 0; i < a.length; i += 1) diff |= (a[i] ?? 0) ^ (b[i] ?? 0);
  return diff === 0;
}

/* --------------------- SHA-256 (pure, sync) ------------------------ */
// Self-contained SHA-256 (FIPS 180-4) for the synchronous token
// hashes below — WebCrypto's digest is async-only, and the token
// hash sits on hot query paths that are written synchronously.

const SHA256_K = new Uint32Array([
  0x428a2f98, 0x71374491, 0xb5c0fbcf, 0xe9b5dba5, 0x3956c25b, 0x59f111f1, 0x923f82a4, 0xab1c5ed5,
  0xd807aa98, 0x12835b01, 0x243185be, 0x550c7dc3, 0x72be5d74, 0x80deb1fe, 0x9bdc06a7, 0xc19bf174,
  0xe49b69c1, 0xefbe4786, 0x0fc19dc6, 0x240ca1cc, 0x2de92c6f, 0x4a7484aa, 0x5cb0a9dc, 0x76f988da,
  0x983e5152, 0xa831c66d, 0xb00327c8, 0xbf597fc7, 0xc6e00bf3, 0xd5a79147, 0x06ca6351, 0x14292967,
  0x27b70a85, 0x2e1b2138, 0x4d2c6dfc, 0x53380d13, 0x650a7354, 0x766a0abb, 0x81c2c92e, 0x92722c85,
  0xa2bfe8a1, 0xa81a664b, 0xc24b8b70, 0xc76c51a3, 0xd192e819, 0xd6990624, 0xf40e3585, 0x106aa070,
  0x19a4c116, 0x1e376c08, 0x2748774c, 0x34b0bcb5, 0x391c0cb3, 0x4ed8aa4a, 0x5b9cca4f, 0x682e6ff3,
  0x748f82ee, 0x78a5636f, 0x84c87814, 0x8cc70208, 0x90befffa, 0xa4506ceb, 0xbef9a3f7, 0xc67178f2,
]);

function rotr(x: number, n: number): number {
  return ((x >>> n) | (x << (32 - n))) >>> 0;
}

function sha256Bytes(input: Uint8Array): Uint8Array {
  const h = new Uint32Array([
    0x6a09e667, 0xbb67ae85, 0x3c6ef372, 0xa54ff53a, 0x510e527f, 0x9b05688c, 0x1f83d9ab, 0x5be0cd19,
  ]);
  const bitLen = input.length * 8;
  const paddedLen = Math.ceil((input.length + 9) / 64) * 64;
  const msg = new Uint8Array(paddedLen);
  msg.set(input);
  msg[input.length] = 0x80;
  const view = new DataView(msg.buffer);
  view.setUint32(paddedLen - 4, bitLen >>> 0);
  view.setUint32(paddedLen - 8, Math.floor(bitLen / 0x100000000));
  const w = new Uint32Array(64);
  for (let block = 0; block < paddedLen; block += 64) {
    for (let t = 0; t < 16; t += 1) w[t] = view.getUint32(block + t * 4);
    for (let t = 16; t < 64; t += 1) {
      const w15 = w[t - 15] ?? 0;
      const w2 = w[t - 2] ?? 0;
      const s0 = (rotr(w15, 7) ^ rotr(w15, 18) ^ (w15 >>> 3)) >>> 0;
      const s1 = (rotr(w2, 17) ^ rotr(w2, 19) ^ (w2 >>> 10)) >>> 0;
      w[t] = (((w[t - 16] ?? 0) + s0 + (w[t - 7] ?? 0) + s1) >>> 0);
    }
    let a = h[0] ?? 0;
    let b = h[1] ?? 0;
    let c = h[2] ?? 0;
    let d = h[3] ?? 0;
    let e = h[4] ?? 0;
    let f = h[5] ?? 0;
    let g = h[6] ?? 0;
    let hh = h[7] ?? 0;
    for (let t = 0; t < 64; t += 1) {
      const s1 = (rotr(e, 6) ^ rotr(e, 11) ^ rotr(e, 25)) >>> 0;
      const ch = ((e & f) ^ (~e & g)) >>> 0;
      const temp1 = (hh + s1 + ch + (SHA256_K[t] ?? 0) + (w[t] ?? 0)) >>> 0;
      const s0 = (rotr(a, 2) ^ rotr(a, 13) ^ rotr(a, 22)) >>> 0;
      const maj = ((a & b) ^ (a & c) ^ (b & c)) >>> 0;
      const temp2 = (s0 + maj) >>> 0;
      hh = g;
      g = f;
      f = e;
      e = (d + temp1) >>> 0;
      d = c;
      c = b;
      b = a;
      a = (temp1 + temp2) >>> 0;
    }
    h[0] = ((h[0] ?? 0) + a) >>> 0;
    h[1] = ((h[1] ?? 0) + b) >>> 0;
    h[2] = ((h[2] ?? 0) + c) >>> 0;
    h[3] = ((h[3] ?? 0) + d) >>> 0;
    h[4] = ((h[4] ?? 0) + e) >>> 0;
    h[5] = ((h[5] ?? 0) + f) >>> 0;
    h[6] = ((h[6] ?? 0) + g) >>> 0;
    h[7] = ((h[7] ?? 0) + hh) >>> 0;
  }
  const out = new Uint8Array(32);
  const outView = new DataView(out.buffer);
  for (let i = 0; i < 8; i += 1) outView.setUint32(i * 4, h[i] ?? 0);
  return out;
}

function sha256Hex(input: string): string {
  return bytesToHex(sha256Bytes(new TextEncoder().encode(input)));
}

/* ------------------------- Passphrase KDF -------------------------- */

const PBKDF2_ITERATIONS = 600_000;
const PBKDF2_KEYLEN = 32;

async function pbkdf2Sha256(
  password: string,
  salt: Uint8Array,
  iterations: number,
  keylen: number,
): Promise<Uint8Array> {
  const key = await crypto.subtle.importKey(
    "raw",
    new TextEncoder().encode(password),
    "PBKDF2",
    false,
    ["deriveBits"],
  );
  const bits = await crypto.subtle.deriveBits(
    { name: "PBKDF2", hash: "SHA-256", salt, iterations },
    key,
    keylen * 8,
  );
  return new Uint8Array(bits);
}

/** Hashes a creator passphrase as a self-describing salted PBKDF2
 * string: "pbkdf2$sha256$iterations$saltB64$hashB64". The code
 * itself is never stored anywhere. */
export async function hashCreatorCode(code: string): Promise<string> {
  const salt = crypto.getRandomValues(new Uint8Array(16));
  const derived = await pbkdf2Sha256(code, salt, PBKDF2_ITERATIONS, PBKDF2_KEYLEN);
  return ["pbkdf2", "sha256", PBKDF2_ITERATIONS, bytesToBase64(salt), bytesToBase64(derived)].join("$");
}

/** Constant-time verification against a stored hashCreatorCode
 * string. Any malformed stored value simply fails. */
export async function verifyCreatorCode(code: string, stored: string): Promise<boolean> {
  try {
    const parts = stored.split("$");
    if (parts.length !== 5 || parts[0] !== "pbkdf2" || parts[1] !== "sha256") return false;
    const iterations = Number(parts[2]);
    if (!Number.isInteger(iterations) || iterations < 10_000 || iterations > 5_000_000) return false;
    const salt = base64ToBytes(parts[3] ?? "");
    const expected = base64ToBytes(parts[4] ?? "");
    if (salt.length === 0 || expected.length === 0) return false;
    const derived = await pbkdf2Sha256(code, salt, iterations, expected.length);
    return timingSafeEqualBytes(derived, expected);
  } catch {
    return false;
  }
}

/* --------------------------- Sessions ------------------------------ */

/** A new opaque session token: 256 bits, base64url. Only its hash
 * is ever stored server-side. */
export function generateSessionToken(): string {
  return bytesToBase64Url(crypto.getRandomValues(new Uint8Array(32)));
}

/** SHA-256 of a session token. Tokens are high-entropy random
 * values, so a fast hash is the right store; the passphrase (low
 * entropy by comparison) is what gets the KDF above. */
export function hashSessionToken(token: string): string {
  return sha256Hex(token);
}

/** One-way fingerprint hash for device/network identifiers recorded
 * in the attempt and audit logs — enough to correlate attempts,
 * never enough to recover the identifier. */
export function hashFingerprint(value: string): string {
  return sha256Hex(value).slice(0, 32);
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
