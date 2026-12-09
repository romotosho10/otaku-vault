import type { Metadata, Viewport } from "next";
import "./globals.css";
import { VaultProvider } from "@/lib/store";
import { SiteHeader } from "@/components/nav";
import { SiteFooter } from "@/components/footer";
import { ScrollProgress, Toasts } from "@/components/ui";
import { siteOrigin } from "@/lib/site";

export const metadata: Metadata = {
  metadataBase: new URL(siteOrigin),
  title: {
    default: "Otaku Vault — Anime & Fandom Society",
    template: "%s · Otaku Vault",
  },
  description:
    "Tournaments, live voting, film screenings, fanart and a fiction hub built for anime, manga, movie and game fans. Home of the Doomsday x Filmhouse screening.",
  keywords: ["anime", "manga", "manhwa", "Otaku Vault", "Doomsday", "Filmhouse", "tournament", "fanart"],
  openGraph: {
    title: "Otaku Vault — Anime & Fandom Society",
    description:
      "Tournaments, live voting, the Doomsday × Filmhouse screening and the loudest fandom community in Benin City.",
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: "Otaku Vault — Anime & Fandom Society",
    description:
      "Tournaments, live voting, the Doomsday × Filmhouse screening and the loudest fandom community in Benin City.",
  },
};

export const viewport: Viewport = {
  themeColor: [
    { media: "(prefers-color-scheme: dark)", color: "#07070c" },
    { media: "(prefers-color-scheme: light)", color: "#f6f2eb" },
  ],
  width: "device-width",
  initialScale: 1,
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        <script
          dangerouslySetInnerHTML={{
            __html:
              "try{var t=localStorage.getItem('otaku-vault:theme');document.documentElement.dataset.theme=t==='light'?'light':'dark';}catch(e){document.documentElement.dataset.theme='dark';}",
          }}
        />
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link
          href="https://fonts.googleapis.com/css2?family=Sora:wght@300;400;500;600;700;800&family=JetBrains+Mono:wght@400;500&display=swap"
          rel="stylesheet"
        />
      </head>
      <body className="min-h-screen antialiased">
        <VaultProvider>
          <div className="grain" aria-hidden />
          <ScrollProgress />
          <SiteHeader />
          <main>{children}</main>
          <SiteFooter />
          <Toasts />
        </VaultProvider>
      </body>
    </html>
  );
}
