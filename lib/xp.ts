import type { XpAction } from "./types";

/** Points awarded for each kind of participation. Adjust here, everywhere updates. */
export const XP: Record<XpAction, number> = {
  checkin: 20,
  time: 10,
  vote: 25,
  like: 5,
  comment: 15,
  art: 80,
  ticket: 150,
  forum: 30,
  challenge: 1200,
  challengeTry: 150,
  tournament: 600,
  whatsapp: 40,
};

export const XP_LABEL: Record<XpAction, string> = {
  checkin: "Daily check-in",
  time: "Time on site",
  vote: "Vote cast",
  like: "Reaction left",
  comment: "Comment posted",
  art: "Fanart submitted",
  ticket: "Event ticket booked",
  forum: "Room message",
  challenge: "Guess the character (correct)",
  challengeTry: "Guess the character (attempt)",
  tournament: "Tournament win",
  whatsapp: "WhatsApp check-in",
};

export type Badge = {
  id: string;
  name: string;
  min: number;
  line: string;
};

/** Ordered low to high. The player holds every badge at or below their XP. */
export const BADGES: Badge[] = [
  { id: "genin", name: "Genin", min: 0, line: "You walked into the vault." },
  { id: "chunin", name: "Chunin", min: 500, line: "Showing up is a habit now." },
  { id: "jonin", name: "Jonin", min: 1500, line: "People know your handle." },
  { id: "kage", name: "Kage", min: 3000, line: "You run the room you are in." },
  { id: "sannin", name: "Sannin", min: 6000, line: "Your takes move the bracket." },
  { id: "legend", name: "Vault Legend", min: 10000, line: "The wall already has your name." },
];

export function badgeFor(xp: number): Badge {
  return [...BADGES].reverse().find((badge) => xp >= badge.min) ?? BADGES[0];
}

export function nextBadge(xp: number): Badge | null {
  return BADGES.find((badge) => badge.min > xp) ?? null;
}

export function badgeProgress(xp: number) {
  const current = badgeFor(xp);
  const next = nextBadge(xp);
  if (!next) return { pct: 100, current, next: null };
  const span = next.min - current.min;
  const done = xp - current.min;
  return { pct: Math.max(0, Math.min(100, Math.round((done / span) * 100))), current, next };
}

/** XP is earned inside the browser only, capped so a tab left open is not a farm. */
export const TIME_AWARD_SECONDS = 300;
export const TIME_AWARD_CAP = 12;
