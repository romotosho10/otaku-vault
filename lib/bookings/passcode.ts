import { site } from "@/lib/site";

/** The exec passcode. Env wins so it can be rotated without a deploy. */
export function tabPasscode(): string {
  return process.env.EXEC_PASSCODE?.trim() || site.adminPasscode;
}
