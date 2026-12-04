import { createHmac } from "node:crypto";
import { cookies } from "next/headers";
import { isExecEmail, readSession, sessionToken } from "./refs";
import { tabPasscode } from "./passcode";
import { site } from "@/lib/site";

/**
 * Exec sessions. The cookie is HMAC-signed and httpOnly, and every approval
 * route re-reads it — no public approval links exist anywhere in the app.
 *
 * Sign-in is the shared desk password alone, so a ping from the group can be
 * opened and cleared in one field. Named execs can still type their address to
 * have the approval recorded against them.
 */

export const EXEC_COOKIE = "ov_exec";

export async function currentExec(): Promise<string | null> {
  const jar = await cookies();
  const email = readSession(jar.get(EXEC_COOKIE)?.value);
  if (!email) return null;
  return isExecEmail(email) ? email : null;
}

/** The identity a password-only sign-in is recorded against. */
export function execIdentity(): string {
  return site.execEmails[0] ?? "exec@otakuvault.club";
}

export function checkPassword(password: string): boolean {
  const expected = tabPasscode();
  const given = password.trim();
  if (!given || given.length !== expected.length) return false;
  // Constant-time-ish compare over a fixed-length digest.
  const a = createHmac("sha256", "ov").update(given).digest();
  const b = createHmac("sha256", "ov").update(expected).digest();
  return a.equals(b);
}

export function sessionCookie(email: string): {
  name: string;
  value: string;
  options: Record<string, unknown>;
} {
  return {
    name: EXEC_COOKIE,
    value: sessionToken(email),
    options: {
      httpOnly: true,
      sameSite: "lax" as const,
      secure: process.env.NODE_ENV === "production",
      path: "/",
      maxAge: 12 * 60 * 60,
    },
  };
}
