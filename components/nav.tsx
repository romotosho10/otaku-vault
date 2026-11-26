"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useMemo, useState } from "react";
import { formatMoney, useVault } from "@/lib/store";
import { site } from "@/lib/site";
import { Wordmark } from "./logo";
import { ThemeToggle } from "./theme-toggle";
import { Modal } from "./ui";

const quickLinks = [
  { href: "/", label: "Home", icon: "M3 10.5 12 3l9 7.5V21H3z" },
  { href: "/events", label: "Events", icon: "M4 5h16v16H4zM8 3v4M16 3v4M4 10h16" },
  { href: "/shop", label: "Shop", icon: "M6 8h12l-1 12H7zM9 8a3 3 0 0 1 6 0" },
  { href: "/news", label: "Blog", icon: "M4 4h16v16H4zM8 9h8M8 13h8M8 17h5" },
];

const exploreLinks = [
  { href: "/tournaments", label: "Tournaments" },
  { href: "/tournaments#bracket", label: "Bracket" },
  { href: "/tournaments#hall", label: "Hall of Fame" },
  { href: "/community#leaderboard", label: "Leaderboard" },
  { href: "/fiction", label: "Fiction Hub" },
  { href: "/fiction#recs", label: "Recommendations" },
  { href: "/news", label: "Daily Posts" },
  { href: "/events#archive", label: "Past Events" },
];

const communityLinks = [
  { href: "/community#fanart", label: "Fanart & Memes" },
  { href: "/community#challenge", label: "Friday Challenge" },
  { href: "/exec", label: "Exec Team" },
  { href: "/admin", label: "Admin Console" },
];

export function SiteHeader() {
  const pathname = usePathname();
  const { state, admin } = useVault();
  const [drawer, setDrawer] = useState(false);
  const [search, setSearch] = useState(false);
  const [joinOpen, setJoinOpen] = useState(false);

  useEffect(() => {
    setDrawer(false);
    setSearch(false);
  }, [pathname]);

  useEffect(() => {
    document.body.style.overflow = drawer ? "hidden" : "";
    return () => {
      document.body.style.overflow = "";
    };
  }, [drawer]);

  return (
    <>
      <header className="sticky top-0 z-50 glass-nav">
        <div className="container-x flex h-[62px] items-center justify-between gap-3 md:h-[74px]">
          <Link href="/" className="group flex items-center" aria-label="Otaku Vault home">
            <Wordmark compact />
          </Link>

          <nav className="hidden items-center gap-1 lg:flex">
            {site.nav.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                className={`rounded-full px-3.5 py-2 text-[12px] font-semibold transition ${
                  pathname === item.href
                    ? "bg-white/10 text-cream"
                    : "text-mist hover:bg-white/5 hover:text-cream"
                }`}
              >
                {item.label}
              </Link>
            ))}
          </nav>

          <div className="flex items-center gap-2">
            <ThemeToggle />
            <button
              onClick={() => setSearch(true)}
              aria-label="Search by fandom"
              className="grid h-9 w-9 place-items-center rounded-full border border-white/12 text-mist transition hover:border-flare/60 hover:text-cream"
            >
              <svg viewBox="0 0 24 24" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="2">
                <circle cx="11" cy="11" r="7" />
                <path d="m20 20-3.5-3.5" />
              </svg>
            </button>

            <a
              href={site.whatsapp}
              target="_blank"
              rel="noreferrer"
              className="btn btn-whatsapp hidden !px-3.5 !py-2 !text-[11px] sm:inline-flex"
            >
              <WhatsAppIcon /> Join channel
            </a>

            {state.member ? (
              <button
                onClick={() => setDrawer(true)}
                className="hidden items-center gap-2 rounded-full border border-white/12 py-1.5 pl-1.5 pr-3 transition hover:border-ember/50 sm:flex"
              >
                <span className="grid h-6 w-6 place-items-center rounded-full bg-gradient-to-br from-ember to-flare text-[10px] font-extrabold text-[#170705]">
                  {state.member.name.slice(0, 1).toUpperCase()}
                </span>
                <span className="text-[11px] font-semibold text-cream">{state.member.handle}</span>
              </button>
            ) : (
              <button onClick={() => setJoinOpen(true)} className="btn btn-primary hidden !px-4 !py-2 !text-[11px] sm:inline-flex">
                Join the vault
              </button>
            )}

            <button
              onClick={() => setDrawer(true)}
              aria-label="Open menu"
              className="grid h-9 w-9 place-items-center rounded-full border border-white/12 text-cream transition hover:border-ember/60 lg:hidden"
            >
              <svg viewBox="0 0 24 24" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="2">
                <path d="M4 7h16M4 12h16M4 17h16" />
              </svg>
            </button>
          </div>
        </div>
      </header>

      {drawer && <Drawer onClose={() => setDrawer(false)} onJoin={() => setJoinOpen(true)} admin={admin} />}
      {search && <SearchOverlay onClose={() => setSearch(false)} />}
      <JoinModal open={joinOpen} onClose={() => setJoinOpen(false)} />
      <MobileTabs onOpen={() => setDrawer(true)} />
    </>
  );
}

function Drawer({ onClose, onJoin, admin }: { onClose: () => void; onJoin: () => void; admin: boolean }) {
  const { state, leave } = useVault();
  const currentPath = usePathname();

  return (
    <div className="fixed inset-0 z-[80] lg:max-w-md">
      <button aria-label="Close menu" onClick={onClose} className="absolute inset-0 bg-black/80 backdrop-blur-sm" />
      <div className="absolute inset-y-0 left-0 flex w-[92%] max-w-sm flex-col overflow-y-auto border-r border-white/10 bg-void">
        <div className="flex items-center justify-between border-b border-white/8 px-5 py-5">
          <Link href="/" onClick={onClose} className="group">
            <Wordmark />
          </Link>
          <button
            onClick={onClose}
            aria-label="Close menu"
            className="grid h-9 w-9 place-items-center rounded-full border border-white/15 text-cream transition hover:border-ember hover:text-ember"
          >
            ✕
          </button>
        </div>

        <div className="grid grid-cols-2 gap-2 px-4 py-5">
          {quickLinks.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              onClick={onClose}
              className={`flex items-center gap-2.5 rounded-xl border px-3 py-3 text-[13px] font-semibold transition ${
                currentPath === link.href
                  ? "border-ember/40 bg-ember/10 text-cream"
                  : "border-white/8 bg-white/[0.02] text-mist hover:border-white/20 hover:text-cream"
              }`}
            >
              <svg viewBox="0 0 24 24" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="1.7">
                <path d={link.icon} />
              </svg>
              {link.label}
            </Link>
          ))}
        </div>

        <DrawerGroup label="Explore" links={exploreLinks} onClose={onClose} />
        <DrawerGroup label="Community" links={communityLinks} onClose={onClose} />

        <div className="px-4 pb-6 pt-2">
          <p className="px-2 pb-2 font-mono text-[9px] uppercase tracking-[0.3em] text-mist/60">My Vault</p>
          {state.member ? (
            <div className="rounded-2xl border border-white/10 bg-white/[0.03] p-4">
              <div className="flex items-center gap-3">
                <span className="grid h-10 w-10 place-items-center rounded-xl bg-gradient-to-br from-ember to-flare text-sm font-extrabold text-[#170705]">
                  {state.member.name.slice(0, 1).toUpperCase()}
                </span>
                <div className="min-w-0">
                  <p className="truncate text-sm font-bold">{state.member.name}</p>
                  <p className="truncate text-[11px] text-mist">{state.member.handle}</p>
                </div>
              </div>
              <div className="mt-3 flex gap-2">
                <Link href="/community#leaderboard" onClick={onClose} className="btn btn-ghost flex-1 !py-2 !text-[11px]">
                  My ranking
                </Link>
                <button onClick={leave} className="btn btn-ghost !py-2 !text-[11px]">
                  Sign out
                </button>
              </div>
            </div>
          ) : (
            <button onClick={onJoin} className="btn btn-primary w-full">
              Join the vault — free
            </button>
          )}

          <div className="mt-4 flex flex-wrap gap-2">
            <a href={site.whatsapp} target="_blank" rel="noreferrer" className="btn btn-whatsapp flex-1 !py-2 !text-[11px]">
              <WhatsAppIcon /> WhatsApp
            </a>
            <Link href={admin ? "/admin" : "/admin"} onClick={onClose} className="btn btn-ghost !py-2 !text-[11px]">
              Exec console
            </Link>
          </div>
          <p className="mt-4 px-1 font-mono text-[9px] uppercase tracking-[0.22em] text-mist/50">
            {site.tagline} · Benin City, Edo
          </p>
        </div>
      </div>
    </div>
  );
}

function DrawerGroup({ label, links, onClose }: { label: string; links: { href: string; label: string }[]; onClose: () => void }) {
  return (
    <div className="border-t border-white/8 px-4 py-4">
      <p className="px-2 pb-2 font-mono text-[9px] uppercase tracking-[0.3em] text-mist/60">{label}</p>
      <div className="grid grid-cols-2 gap-x-2 gap-y-1">
        {links.map((link) => (
          <Link
            key={link.label}
            href={link.href}
            onClick={onClose}
            className="flex items-center gap-2 rounded-lg px-2 py-2.5 text-[13px] text-mist transition hover:bg-white/5 hover:text-cream"
          >
            <span className="h-1 w-1 rounded-full bg-ember/70" />
            {link.label}
          </Link>
        ))}
      </div>
    </div>
  );
}

function SearchOverlay({ onClose }: { onClose: () => void }) {
  const { state } = useVault();
  const [query, setQuery] = useState("");

  const results = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return null;
    return {
      posts: state.posts.filter((post) =>
        [post.title, post.excerpt, post.fandom, post.tag].join(" ").toLowerCase().includes(q),
      ),
      events: state.events.filter((event) =>
        [event.title, event.city, ...event.tags].join(" ").toLowerCase().includes(q),
      ),
      fandoms: state.fandoms.filter((group) =>
        [group.name, group.category].join(" ").toLowerCase().includes(q),
      ),
      recs: state.recs.filter((rec) =>
        [rec.title, rec.fandom, rec.type].join(" ").toLowerCase().includes(q),
      ),
      merch: state.merch.filter((item) => [item.name, item.category].join(" ").toLowerCase().includes(q)),
    };
  }, [query, state]);

  const total = results
    ? results.posts.length + results.events.length + results.fandoms.length + results.recs.length + results.merch.length
    : 0;

  useEffect(() => {
    const onKey = (event: KeyboardEvent) => event.key === "Escape" && onClose();
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onClose]);

  return (
    <div className="fixed inset-0 z-[85] overflow-y-auto bg-void/97 backdrop-blur-xl">
      <div className="container-x py-6 md:py-10">
        <div className="flex items-center justify-between">
          <span className="kicker">Search the vault</span>
          <button
            onClick={onClose}
            aria-label="Close search"
            className="grid h-9 w-9 place-items-center rounded-full border border-white/15 text-cream transition hover:border-ember hover:text-ember"
          >
            ✕
          </button>
        </div>

        <div className="mt-5 flex items-center gap-3 rounded-2xl border border-white/12 bg-black/40 px-4 py-3 auth-glow">
          <svg viewBox="0 0 24 24" className="h-5 w-5 text-mist" fill="none" stroke="currentColor" strokeWidth="2">
            <circle cx="11" cy="11" r="7" />
            <path d="m20 20-3.5-3.5" />
          </svg>
          <input
            autoFocus
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="Search fandom, title, event, merch…"
            className="w-full bg-transparent text-base outline-none placeholder:text-mist/50 md:text-lg"
          />
          {query && (
            <button onClick={() => setQuery("")} className="font-mono text-[10px] uppercase tracking-widest text-mist hover:text-cream">
              Clear
            </button>
          )}
        </div>

        <div className="mt-4 flex flex-wrap gap-2">
          {["Jujutsu Kaisen", "One Piece", "Frieren", "Doomsday", "Fanart", "Merch"].map((tag) => (
            <button key={tag} onClick={() => setQuery(tag)} className="chip transition hover:border-flare/60 hover:text-cream">
              {tag}
            </button>
          ))}
        </div>

        {!results && (
          <div className="mt-10 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {state.fandoms.slice(0, 6).map((group) => (
              <button
                key={group.id}
                onClick={() => setQuery(group.name)}
                className="card card-hover p-4 text-left"
              >
                <p className="font-mono text-[9px] uppercase tracking-widest" style={{ color: group.accent }}>
                  {group.category}
                </p>
                <p className="mt-1.5 text-sm font-bold">{group.name}</p>
                <p className="mt-1 text-[11px] text-mist">{group.members.toLocaleString()} members</p>
              </button>
            ))}
          </div>
        )}

        {results && total === 0 && (
          <p className="mt-10 text-sm text-mist">Nothing in the vault matches “{query}”. Try a fandom name.</p>
        )}

        {results && total > 0 && (
          <div className="mt-8 space-y-8 pb-10">
            <ResultGroup label="Stories">
              {results.posts.map((post) => (
                <SearchRow key={post.id} href={`/news#${post.id}`} onClick={onClose} meta={post.fandom} title={post.title} />
              ))}
            </ResultGroup>
            <ResultGroup label="Events">
              {results.events.map((event) => (
                <SearchRow key={event.id} href="/events" onClick={onClose} meta={`${event.city} · ${event.kind}`} title={event.title} />
              ))}
            </ResultGroup>
            <ResultGroup label="Fandoms">
              {results.fandoms.map((group) => (
                <SearchRow key={group.id} href="/fiction" onClick={onClose} meta={`${group.members.toLocaleString()} members`} title={group.name} />
              ))}
            </ResultGroup>
            <ResultGroup label="Recommendations">
              {results.recs.map((rec) => (
                <SearchRow key={rec.id} href="/fiction#recs" onClick={onClose} meta={`${rec.type} · ${rec.fandom}`} title={rec.title} />
              ))}
            </ResultGroup>
            <ResultGroup label="Shop">
              {results.merch.map((item) => (
                <SearchRow key={item.id} href="/shop" onClick={onClose} meta={formatMoney(item.price)} title={item.name} />
              ))}
            </ResultGroup>
          </div>
        )}
      </div>
    </div>
  );
}

function ResultGroup({ label, children }: { label: string; children: React.ReactNode[] }) {
  if (children.flat().filter(Boolean).length === 0) return null;
  return (
    <div>
      <p className="label-mono mb-2">{label}</p>
      <div className="divide-y divide-white/6 overflow-hidden rounded-xl border border-white/10">{children}</div>
    </div>
  );
}

function SearchRow({ href, title, meta, onClick }: { href: string; title: string; meta: string; onClick: () => void }) {
  return (
    <Link href={href} onClick={onClick} className="flex items-center justify-between gap-4 bg-white/[0.02] px-4 py-3 transition hover:bg-white/[0.06]">
      <span className="text-sm text-cream">{title}</span>
      <span className="shrink-0 font-mono text-[9px] uppercase tracking-widest text-mist">{meta}</span>
    </Link>
  );
}

function JoinModal({ open, onClose }: { open: boolean; onClose: () => void }) {
  const { join } = useVault();
  const [name, setName] = useState("");
  const [handle, setHandle] = useState("");

  const submit = (event: React.FormEvent) => {
    event.preventDefault();
    if (!name.trim()) return;
    join(name, handle || name.split(" ")[0]);
    setName("");
    setHandle("");
    onClose();
  };

  return (
    <Modal
      open={open}
      onClose={onClose}
      title="Join the vault"
      description="One account for voting, comments, RSVPs, submissions and the leaderboard. No spam, ever."
    >
      <form onSubmit={submit} className="space-y-4">
        <div>
          <label className="label" htmlFor="join-name">Display name</label>
          <input id="join-name" className="input" value={name} onChange={(event) => setName(event.target.value)} placeholder="Amara Okafor" required />
        </div>
        <div>
          <label className="label" htmlFor="join-handle">Handle</label>
          <div className="flex items-center gap-2 rounded-xl border border-white/13 bg-black/35 px-3">
            <span className="text-sm text-mist">@</span>
            <input
              id="join-handle"
              className="w-full bg-transparent py-3 text-sm outline-none placeholder:text-mist/40"
              value={handle}
              onChange={(event) => setHandle(event.target.value.replace(/^@/, ""))}
              placeholder="amara.png"
            />
          </div>
        </div>
        <button type="submit" className="btn btn-primary w-full">Create my vault pass</button>
        <p className="text-center text-[10px] leading-relaxed text-mist/70">
          This build stores your pass in this browser. Connect a database later to sync across devices.
        </p>
      </form>
    </Modal>
  );
}

function MobileTabs({ onOpen }: { onOpen: () => void }) {
  const pathname = usePathname();
  const tabs = [
    { href: "/", label: "Home", icon: "M3 10.5 12 3l9 7.5V21H3z" },
    { href: "/community", label: "Community", icon: "M8 11a3 3 0 1 0 0-6 3 3 0 0 0 0 6ZM16 11a3 3 0 1 0 0-6 3 3 0 0 0 0 6ZM2 21c0-3 3-5 6-5s6 2 6 5M14 21c0-2 2-4 5-4s3 1 3 3" },
    { href: "/shop", label: "Shop", icon: "M6 8h12l-1 12H7zM9 8a3 3 0 0 1 6 0" },
    { href: "/news", label: "News", icon: "M4 4h16v16H4zM8 9h8M8 13h8M8 17h5" },
  ];

  return (
    <nav className="fixed inset-x-0 bottom-0 z-[70] border-t border-white/10 bg-void/95 backdrop-blur-xl md:hidden">
      <div className="grid grid-cols-5">
        {tabs.map((tab) => {
          const active = pathname === tab.href;
          return (
            <Link key={tab.href} href={tab.href} className={`flex flex-col items-center gap-1 py-2.5 text-[9px] font-semibold ${active ? "text-ember" : "text-mist"}`}>
              <svg viewBox="0 0 24 24" className="h-[18px] w-[18px]" fill="none" stroke="currentColor" strokeWidth="1.7">
                <path d={tab.icon} />
              </svg>
              {tab.label}
            </Link>
          );
        })}
        <button onClick={onOpen} className="flex flex-col items-center gap-1 py-2.5 text-[9px] font-semibold text-mist">
          <svg viewBox="0 0 24 24" className="h-[18px] w-[18px]" fill="none" stroke="currentColor" strokeWidth="1.7">
            <circle cx="12" cy="8" r="3.5" />
            <path d="M5 21c0-4 3-6 7-6s7 2 7 6" />
          </svg>
          Account
        </button>
      </div>
    </nav>
  );
}

function WhatsAppIcon() {
  return (
    <svg viewBox="0 0 24 24" className="h-3.5 w-3.5" fill="currentColor">
      <path d="M12 2a10 10 0 0 0-8.6 15.1L2 22l5-1.3A10 10 0 1 0 12 2Zm0 18a8 8 0 0 1-4.1-1.1l-.3-.2-3 .8.8-2.9-.2-.3A8 8 0 1 1 12 20Zm4.5-5.7c-.2-.1-1.5-.7-1.7-.8-.2-.1-.4-.1-.6.1l-.8 1c-.2.2-.3.2-.5.1a6.5 6.5 0 0 1-3.2-2.8c-.1-.2 0-.4.1-.5l.5-.6c.1-.2.1-.3 0-.5l-.7-1.7c-.2-.4-.4-.4-.6-.4h-.5c-.2 0-.5.1-.7.4-.3.3-.9.9-.9 2.1 0 1.3.9 2.5 1 2.7.2.2 1.8 2.9 4.5 3.9 2.2.9 2.7.7 3.2.6.5-.1 1.5-.6 1.7-1.2.2-.6.2-1.1.1-1.2 0-.1-.2-.2-.4-.3Z" />
    </svg>
  );
}
