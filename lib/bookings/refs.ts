import { createHmac, randomInt, timingSafeEqual } from "node:crypto";
import { site } from "@/lib/site";

/**
 * Everything that needs a tamper-proof token lives here: booking references,
 * ticket IDs, the QR payload drawn onto the ticket, and the exec session
 * cookie. All of it is HMAC-signed with a server secret the browser never sees.
 */

const ALPHABET = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";

export function token(length: number): string {
  let out = "";
  for (let i = 0; i < length; i += 1) out += ALPHABET[randomInt(ALPHABET.length)];
  return out;
}

export function secret(): string {
  return process.env.EXEC_SESSION_SECRET?.trim() || site.sessionSecret;
}

function digest(value: string): string {
  return createHmac("sha256", secret()).update(value, "utf8").digest("hex");
}

/** OV-492A — short, unique, and what the buyer types as the narration. */
export function bookingRef(): string {
  return `OV-${token(4)}`;
}

/** TKT-OV-8841-X9 — minted once, at approval. */
export function newTicketId(): string {
  return `TKT-OV-${token(4)}-${token(4)}`;
}

/** No. 000001 — sequential across the door, in order of purchase. */
export function formatTicketNo(no: number | null): string {
  return no === null ? "—" : `No. ${String(no).padStart(6, "0")}`;
}

/** The signed payload encoded into the QR code. */
export function qrPayload(ticketId: string): string {
  return `OVT1.${ticketId}.${digest(ticketId).slice(0, 16)}`;
}

/** Returns the ticket ID when the payload's signature checks out. */
export function verifyQrPayload(raw: string): string | null {
  const parts = raw.trim().split(".");
  if (parts.length !== 3 || parts[0] !== "OVT1") return null;
  const [, ticketId, signature] = parts;
  const expected = digest(ticketId).slice(0, 16);
  if (signature.length !== expected.length) return null;
  try {
    return timingSafeEqual(Buffer.from(signature), Buffer.from(expected)) ? ticketId : null;
  } catch {
    return null;
  }
}

/** Accepts a raw ticket ID too, so an exec can type it off a cracked screen. */
export function readTicketCode(input: string): string | null {
  const value = input.trim();
  if (/^TKT-OV-[A-Z0-9]{4}-[A-Z0-9]{4}$/i.test(value)) return value.toUpperCase();
  return verifyQrPayload(value);
}

const SESSION_HOURS = 12;

export function sessionToken(email: string): string {
  const body = Buffer.from(
    JSON.stringify({ email, exp: Date.now() + SESSION_HOURS * 3_600_000 }),
    "utf8",
  ).toString("base64url");
  return `${body}.${digest(body).slice(0, 32)}`;
}

export function readSession(raw: string | undefined): string | null {
  if (!raw) return null;
  const [body, signature] = raw.split(".");
  if (!body || !signature) return null;
  const expected = digest(body).slice(0, 32);
  if (signature.length !== expected.length) return null;
  try {
    if (!timingSafeEqual(Buffer.from(signature), Buffer.from(expected))) return null;
    const parsed = JSON.parse(Buffer.from(body, "base64url").toString("utf8")) as {
      email?: string;
      exp?: number;
    };
    if (!parsed.email || !parsed.exp || parsed.exp < Date.now()) return null;
    return parsed.email;
  } catch {
    return null;
  }
}

/** Timing-safe membership check against the exec allowlist. */
export function isExecEmail(email: string): boolean {
  const target = email.trim().toLowerCase();
  return site.execEmails.some((allowed) => allowed.toLowerCase() === target);
}
