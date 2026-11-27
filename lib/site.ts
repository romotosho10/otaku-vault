export const site = {
  name: "Otaku Vault",
  tagline: "Anime & fandom society",
  city: "Benin City",
  state: "Edo State",
  country: "Nigeria",
  whatsapp: "https://chat.whatsapp.com/LxwxMEvgEVO1LkvpDse2cu?s=cl&p=a&iam=2",
  instagram: "https://www.instagram.com/otaku_vaultofficial",
  tiktok: "https://www.tiktok.com/@otaku_vaultofficial",
  x: "https://x.com/otaku_vaultofficial",
  email: "hello@otakuvault.club",
  adminPasscode: "vault2026",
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
  price: 6500,
  currency: "NGN",
  bank: {
    bankName: "Moniepoint MFB",
    accountName: "Otaku Vault",
    accountNumber: "0000000000",
    verified: false,
  },
  supportWhatsapp: "https://chat.whatsapp.com/LxwxMEvgEVO1LkvpDse2cu?s=cl&p=a&iam=2",
  paymentWindow: "24 hours",
};

export const socials = [
  { label: "Instagram", handle: "@otaku_vaultofficial", href: site.instagram },
  { label: "TikTok", handle: "@otaku_vaultofficial", href: site.tiktok },
  { label: "X", handle: "@otaku_vaultofficial", href: site.x },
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
