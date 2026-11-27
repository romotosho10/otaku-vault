"use client";

import Link from "next/link";
import { useState } from "react";
import { useVault } from "@/lib/store";
import { site, socials } from "@/lib/site";
import { BrandLogo } from "./logo";

export function SiteFooter() {
  const { subscribe } = useVault();
  const [email, setEmail] = useState("");

  const submit = (event: React.FormEvent) => {
    event.preventDefault();
    if (subscribe(email)) setEmail("");
  };

  return (
    <footer className="relative mt-10 border-t border-white/10 bg-void/80 pb-24 pt-14 md:pb-12">
      <div className="orb -top-10 left-1/3 h-40 w-40 bg-ember/20" />
      <div className="container-x relative">
        <div className="grid gap-10 md:grid-cols-[1.3fr_1fr_1fr_1.2fr]">
          <div>
            <Link href="/" className="group inline-flex items-center gap-3">
              <BrandLogo className="h-12 w-12" />
              <span className="leading-none">
                <span className="block text-sm font-extrabold tracking-[0.2em]">
                  OTAKU<span className="text-ember">_</span>VAULT
                </span>
                <span className="mt-1.5 block font-mono text-[8px] uppercase tracking-[0.24em] text-mist">
                  Where fiction never ends
                </span>
              </span>
            </Link>
            <p className="mt-4 max-w-xs text-xs leading-relaxed text-mist">
              A home for anime, manga and film fans in Benin City, Edo State and beyond.
              Tournaments, screenings, fanart and the loudest group chat on the internet.
            </p>
            <div className="mt-5 flex gap-2">
              {socials.map((social) => (
                <a
                  key={social.label}
                  href={social.href}
                  target="_blank"
                  rel="noreferrer"
                  className="rounded-full border border-white/12 px-3 py-1.5 text-[10px] font-semibold text-mist transition hover:border-flare/50 hover:text-cream"
                >
                  {social.label}
                </a>
              ))}
            </div>
          </div>

          <FooterCol
            title="Explore"
            links={[
              { href: "/news", label: "Daily posts" },
              { href: "/tournaments", label: "Tournaments" },
              { href: "/tournaments#hall", label: "Hall of Fame" },
              { href: "/events", label: "Events" },
            ]}
          />
          <FooterCol
            title="Community"
            links={[
              { href: "/community", label: "Leaderboard" },
              { href: "/community#challenge", label: "Friday Challenge" },
              { href: "/community#fanart", label: "Fanart & memes" },
              { href: "/exec", label: "Exec team" },
            ]}
          />

          <div>
            <p className="label-mono">The Friday dispatch</p>
            <p className="mt-2 text-xs leading-relaxed text-mist">
              One email a week: chapter takes, event drops, bracket results.
            </p>
            <form onSubmit={submit} className="mt-3 space-y-2">
              <input
                type="email"
                required
                value={email}
                onChange={(event) => setEmail(event.target.value)}
                placeholder="you@email.com"
                className="input !py-2.5 !text-xs"
                aria-label="Email address"
              />
              <button type="submit" className="btn btn-primary w-full !py-2.5 !text-[11px]">
                Subscribe
              </button>
            </form>
          </div>
        </div>

        <div className="mt-10 flex flex-col gap-3 border-t border-white/8 pt-5 text-[10px] text-mist/70 sm:flex-row sm:items-center sm:justify-between">
          <p>© {new Date().getFullYear()} Otaku Vault. Fan-made. Not affiliated with any studio.</p>
          <div className="flex flex-wrap items-center gap-4">
            <Link href="/admin" className="transition hover:text-cream">Exec console</Link>
            <Link href="/shop" className="transition hover:text-cream">Shop</Link>
            <a href={`mailto:${site.email}`} className="transition hover:text-cream">{site.email}</a>
          </div>
        </div>
      </div>
    </footer>
  );
}

function FooterCol({ title, links }: { title: string; links: { href: string; label: string }[] }) {
  return (
    <div>
      <p className="label-mono">{title}</p>
      <ul className="mt-3 space-y-2">
        {links.map((link) => (
          <li key={link.label}>
            <Link href={link.href} className="text-xs text-mist transition hover:text-cream">
              {link.label}
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
}
