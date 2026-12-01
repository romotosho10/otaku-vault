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
  adminPasscode: "vault2026",
  /**
   * Exec console allowlist. Only these addresses can open /admin.
   * Add the founder-approved emails here; the console stays hidden from every
   * visitor whose address is not on this list.
   */
  execEmails: [] as string[],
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
 * The bank details below are placeholders. Replace them with the vault's real
 * account before sending the site to members — every booking shows these values.
 */
export const ticketDesk = {
  price: 7000,
  currency: "NGN",
  bank: {
    bankName: "Moniepoint MFB",
    accountName: "Otaku Vault",
    accountNumber: "0000000000",
    verified: false,
  },
  supportWhatsapp: "https://whatsapp.com/channel/0029Vb8i2e70AgWIG8i0jT1g",
  paymentWindow: "24 hours",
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
