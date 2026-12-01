/**
 * The weekly challenge runs on Fridays only.
 *
 * Dates are read in vault time (West Africa Time, UTC+1, no daylight saving) so
 * every visitor sees the same window regardless of their own time zone.
 */
export const CHALLENGE_WEEKDAY = 5;

export function vaultNow(now: Date = new Date()) {
  return new Date(now.getTime() + 60 * 60 * 1000);
}

/** True from 00:00 Friday until 23:59 Friday, vault time. */
export function isChallengeDay(now: Date = new Date()) {
  return vaultNow(now).getUTCDay() === CHALLENGE_WEEKDAY;
}
