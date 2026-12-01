import { createHmac } from "node:crypto";
import { monnifyConfig } from "./config";

/**
 * Ticket codes are derived from the payment reference with the server secret,
 * so the same reference always yields the same code without a database.
 * The browser never sees the secret and cannot forge a code.
 */

const ALPHABET = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";

export function ticketCode(reference: string): string {
  const secret = monnifyConfig().secretKey || "otaku-vault-local";
  const digest = createHmac("sha256", secret).update(reference.toUpperCase(), "utf8").digest();
  let tail = "";
  for (let i = 0; i < 6; i += 1) tail += ALPHABET[digest[i] % ALPHABET.length];
  return `OV-${reference.slice(-4).toUpperCase()}-${tail}`;
}
