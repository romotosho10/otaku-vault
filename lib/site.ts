/**
 * The public address of the site. Every link we send out — exec alerts, push
 * notifications, ticket emails, page metadata — is built from this, so the
 * domain only changes here.
 */
export const siteOrigin = "https://otakuvault.dpdns.org";

export const site = {
  name: "Otaku Vault",
  tagline: "Anime & fandom society",
  city: "Benin City",
  state: "Edo State",
  country: "Nigeria",
  whatsapp: "https://whatsapp.com/channel/0029Vb8i2e70AgWIG8i0jT1g",
  instagram: "https://www.instagram.com/otaku_vaultofficial",
  tiktok: "https://vm.tiktok.com/ZS9PuDhLHjCBN-UkvDe/",
  x: "https://x.com/Otaku_vault",
  email: "hello@otakuvault.club",
  adminPasscode: "otaku_vault2026",
  /** The Doomsday WhatsApp group buyers are pointed to after their ticket lands. */
  whatsappGroup: "https://chat.whatsapp.com/Ef6QqEKMGB16dwQFimYw4l?s=cl&p=a&iam=2",
  /**
   * Exec allowlist. Only these addresses can sign in to the exec console and
   * the transfer confirmation queue. Everyone else is refused on the server.
   */
  execEmails: [
    "abohikenneth7@gmail.com",
    "edosao68@gmail.com",
    "romotosho10@gmail.com",
  ] as string[],
  /**
   * Signs exec sessions, ticket IDs and QR payloads. Override it in production
   * with EXEC_SESSION_SECRET so a copy of this file cannot mint a valid session.
   */
  sessionSecret: "otaku-vault-exec-session-2026-doomsday",
  nav: [
    { href: "/feed", label: "Feed" },
    { href: "/events", label: "Events" },
    { href: "/tournaments", label: "Tournaments" },
    { href: "/community", label: "Community" },
    { href: "/fiction", label: "Fiction Hub" },
    { href: "/shop", label: "Shop" },
  ],
};

/**
 * Ticket desk settings.
 *
 * The price is the single source of truth for the whole site: the ticket desk,
 * the seat total, the transfer narration amount and the rendered ticket all
 * read it from here. Change it once and every surface follows.
 */
export const ticketDesk = {
  price: 6500,
  currency: "NGN",
  bank: {
    bankName: "Palmpay",
    accountName: "Abohi Kenneth",
    accountNumber: "9035792305",
    verified: true,
  },
  supportWhatsapp: "https://chat.whatsapp.com/Ef6QqEKMGB16dwQFimYw4l?s=cl&p=a&iam=2",
  /** How long an unpaid seat is held before it returns to the seat map. */
  paymentWindow: "20 minutes",
  paymentWindowMinutes: 20,
  /** An expired booking can still be approved this long after it lapses. */
  graceMinutes: 120,
};

/** The two brands running the Doomsday screening. Shown on the virtual ticket. */
export const partners = [
  { name: "Otaku Vault", role: "Host", logo: "/img/brand-logo.webp", plate: "light", wide: false },
  { name: "Filmhouse", role: "Venue partner", logo: "/img/filmhouse-logo.png", plate: "dark", wide: true },
];

export const socials = [
  { label: "Instagram", handle: "@otaku_vaultofficial", href: site.instagram },
  { label: "TikTok", handle: "@otaku_vault", href: site.tiktok },
  { label: "X", handle: "@Otaku_vault", href: site.x },
  { label: "WhatsApp", handle: "Channel", href: site.whatsapp },
];

export const fandomFilters = [
  "All",
  "Naruto",
  "One Piece",
  "Dragon Ball",
  "Jujutsu Kaisen",
  "Attack on Titan",
  "Bleach",
  "Demon Slayer",
  "Fullmetal Alchemist",
  "Black Clover",
  "Manga",
  "Manhwa",
];

export function whatsappJoinText() {
  return "Join the Otaku Vault WhatsApp channel";
}
