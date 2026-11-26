"use client";

import Link from "next/link";
import { useState } from "react";
import { EventCard, MerchCard, PostCard } from "@/components/cards";
import { Bracket } from "@/components/bracket";
import { ChallengeCard } from "@/components/challenge-card";
import { Countdown } from "@/components/countdown";
import { FanArtGallery } from "@/components/fanart-gallery";
import { NewsletterBand } from "@/components/newsletter";
import { PollCard } from "@/components/poll-card";
import { RsvpForm } from "@/components/rsvp-form";
import { CountUp, Marquee, Reveal, SectionHead, StatTile } from "@/components/ui";
import { VaultMark } from "@/components/logo";
import { formatDate, formatMoney, formatTime, useVault } from "@/lib/store";
import { site } from "@/lib/site";

export default function HomePage() {
  const { state, rsvpCount } = useVault();
  const [fictionTab, setFictionTab] = useState("All");
  const doomsday = state.events.find((event) => event.featured) ?? state.events[0];
  const drop = state.drops[0];
  const latest = state.posts.slice(0, 3);
  const approvedArt = state.fanart.filter((art) => art.status === "approved");
  const pastEvents = state.events.filter((event) => event.kind === "past");
  const totalAttendance = pastEvents.reduce((sum, event) => sum + (event.attendance ?? 0), 0);
  const categories = ["All", "Anime", "Manga", "Manhwa", "Movies", "Games", "Comics"];
  const fandomGrid = state.fandoms.filter((group) => fictionTab === "All" || group.category === fictionTab);
  const topFive = [...state.leaderboard].sort((a, b) => b.xp - a.xp).slice(0, 5);

  return (
    <>
      {/* HERO */}
      <section className="on-dark relative overflow-hidden">
        <div className="absolute inset-0">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/img/hero.jpg" alt="" className="h-full w-full scale-105 object-cover object-center opacity-70" />
          <div className="absolute inset-0 bg-gradient-to-r from-[#07070c] via-[#07070c]/85 to-[#07070c]/30" />
          <div className="absolute inset-0 bg-gradient-to-t from-[#07070c] via-transparent to-[#07070c]/60" />
        </div>
        <div className="orb left-[8%] top-24 h-64 w-64 bg-ember/30 animate-pulseGlow" />

        <div className="container-x relative pb-16 pt-14 md:pb-24 md:pt-24">
          <div className="grid items-center gap-10 lg:grid-cols-[1.25fr_0.75fr]">
            <div>
              <Reveal>
                <Link href="/" className="brand-halo group mb-6 inline-flex items-center gap-3">
                  <span className="brand-ring relative grid h-[54px] w-[54px] place-items-center overflow-hidden rounded-2xl border border-white/15 bg-black/50">
                    <span className="absolute inset-0 animate-spinSlow bg-[conic-gradient(from_0deg,transparent_10%,#ff4d2e_55%,transparent_75%)] opacity-80" />
                    <span className="absolute inset-[1.5px] rounded-[14px] bg-[#08080e]" />
                    <VaultMark className="relative h-7 w-7 text-flare" />
                  </span>
                  <span className="text-[11px] font-extrabold uppercase tracking-[0.34em] text-cream">
                    Otaku<span className="text-ember">_</span>Vault
                  </span>
                </Link>
              </Reveal>
              <Reveal delay={40}>
                <span className="kicker">Season 04 · Benin City, Edo State</span>
              </Reveal>
              <Reveal delay={80}>
                <h1 className="display mt-4 text-[3rem] leading-[0.9] sm:text-[4.2rem] lg:text-[5.4rem]">
                  ALL YOUR <span className="text-gradient">FANDOMS.</span>
                  <br />
                  ONE VAULT.
                </h1>
              </Reveal>
              <Reveal delay={160}>
                <p className="mt-5 max-w-xl text-sm leading-relaxed text-mist md:text-base">
                  Anime, manga, film and games — held down by a community that actually shows up.
                  Vote in live tournaments, RSVP to the Doomsday x Filmhouse IMAX screening, and
                  drop your art in the vault.
                </p>
              </Reveal>
              <Reveal delay={240}>
                <div className="mt-7 flex flex-wrap gap-3">
                  <a href={site.whatsapp} target="_blank" rel="noreferrer" className="btn btn-whatsapp">
                    <svg viewBox="0 0 24 24" className="h-4 w-4" fill="currentColor">
                      <path d="M12 2a10 10 0 0 0-8.6 15.1L2 22l5-1.3A10 10 0 1 0 12 2Zm0 18a8 8 0 0 1-4.1-1.1l-.3-.2-3 .8.8-2.9-.2-.3A8 8 0 1 1 12 20Zm4.5-5.7c-.2-.1-1.5-.7-1.7-.8-.2-.1-.4-.1-.6.1l-.8 1c-.2.2-.3.2-.5.1a6.5 6.5 0 0 1-3.2-2.8c-.1-.2 0-.4.1-.5l.5-.6c.1-.2.1-.3 0-.5l-.7-1.7c-.2-.4-.4-.4-.6-.4h-.5c-.2 0-.5.1-.7.4-.3.3-.9.9-.9 2.1 0 1.3.9 2.5 1 2.7.2.2 1.8 2.9 4.5 3.9 2.2.9 2.7.7 3.2.6.5-.1 1.5-.6 1.7-1.2.2-.6.2-1.1.1-1.2 0-.1-.2-.2-.4-.3Z" />
                    </svg>
                    Join WhatsApp channel
                  </a>
                  <Link href="/events#doomsday" className="btn btn-primary">RSVP for Doomsday</Link>
                  <Link href="#feed" className="btn btn-ghost">Read the feed</Link>
                </div>
              </Reveal>

              <Reveal delay={320}>
                <div className="mt-10 grid max-w-lg grid-cols-2 gap-3 sm:grid-cols-4">
                  {[
                    { value: 12400, label: "Members" },
                    { value: 64, label: "Events run" },
                    { value: 96, label: "Tournaments" },
                    { value: 8, label: "Fandoms" },
                  ].map((stat) => (
                    <div key={stat.label} className="border-l border-white/12 pl-3">
                      <p className="display text-xl md:text-2xl">
                        <CountUp value={stat.value} suffix={stat.value > 999 ? "+" : ""} />
                      </p>
                      <p className="mt-1 font-mono text-[8px] uppercase tracking-[0.2em] text-mist">{stat.label}</p>
                    </div>
                  ))}
                </div>
              </Reveal>
            </div>

            <Reveal delay={200}>
              <div className="relative mx-auto w-full max-w-sm lg:ml-auto">
                <div className="absolute -inset-3 rounded-[2rem] bg-gradient-to-br from-ember/25 via-transparent to-sakura/25 blur-2xl" />
                <div className="relative overflow-hidden rounded-3xl border border-white/15 bg-[#0b0b12]/80 p-5 backdrop-blur-xl">
                  <div className="flex items-center justify-between">
                    <span className="chip !border-ember/40 !bg-ember/10 !text-[#ffb9a8]">
                      <span className="ticker-dot h-1.5 w-1.5 rounded-full bg-ember" /> Next up
                    </span>
                    <span className="font-mono text-[8px] uppercase tracking-[0.2em] text-mist">IMAX · Benin</span>
                  </div>
                  <h2 className="mt-4 text-2xl font-extrabold leading-tight">Avengers: Doomsday</h2>
                  <p className="mt-1 text-[11px] text-mist">Otaku Vault × Filmhouse private screening</p>
                  <p className="mt-3 font-mono text-[10px] uppercase tracking-[0.15em] text-flare">
                    {formatDate(doomsday.date, { weekday: "short" })} · {formatTime(doomsday.date)}
                  </p>
                  <div className="mt-4">
                    <Countdown target={doomsday.date} />
                  </div>
                  <div className="mt-4 flex items-center justify-between rounded-xl border border-white/10 bg-black/35 px-3 py-2.5">
                    <div>
                      <p className="font-mono text-[8px] uppercase tracking-widest text-mist">Seats claimed</p>
                      <p className="mt-0.5 text-lg font-extrabold tabular-nums">
                        {rsvpCount(doomsday.id)}
                        <span className="text-xs font-medium text-mist"> / {doomsday.capacity}</span>
                      </p>
                    </div>
                    <Link href="/events#doomsday" className="btn btn-primary !px-4 !py-2 !text-[11px]">RSVP</Link>
                  </div>
                  <div className="mt-3 h-1 overflow-hidden rounded-full bg-white/10">
                    <div
                      className="h-full bg-gradient-to-r from-ember to-flare"
                      style={{ width: `${Math.min(100, (rsvpCount(doomsday.id) / doomsday.capacity) * 100)}%` }}
                    />
                  </div>
                </div>
              </div>
            </Reveal>
          </div>
        </div>
      </section>

      <Marquee
        items={[
          "Vault Cup 2026",
          "Doomsday × Filmhouse",
          "Friday Challenge",
          "Guess The Character",
          "Fanart drops",
          "Limited merch",
          "Fiction hub",
          "Season 04",
        ]}
      />

      {/* DOOMSDAY SPOTLIGHT */}
      <section className="container-x section" id="doomsday">
        <div className="on-dark relative overflow-hidden rounded-3xl border border-white/12">
          <div className="grid lg:grid-cols-[1.15fr_1fr]">
            <div className="relative min-h-[280px] lg:min-h-[420px]">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src="/img/doomsday.jpg" alt="Doomsday screening artwork" className="absolute inset-0 h-full w-full object-cover" />
              <div className="absolute inset-0 bg-gradient-to-r from-transparent to-[#0a0a10] lg:bg-gradient-to-r" />
              <div className="absolute inset-0 bg-gradient-to-t from-[#0a0a10] via-transparent to-transparent lg:hidden" />
              <span className="absolute left-5 top-5 chip !border-ember/50 !bg-black/60 !text-flare">Selling fast</span>
            </div>
            <div className="relative bg-[#0a0a10] p-6 md:p-9">
              <span className="kicker">The vault goes to the movies</span>
              <h2 className="display mt-3 text-3xl md:text-[2.7rem]">
                Avengers: Doomsday <span className="text-gradient">× Filmhouse.</span>
              </h2>
              <p className="mt-3 text-sm leading-relaxed text-mist">
                One screen. Two hundred and forty seats. The vault takes over Filmhouse Benin for
                opening night — cosplay allowed, spoilers banned until 11PM, and an exec-moderated
                debate panel right after the credits.
              </p>

              <div className="mt-5 grid grid-cols-2 gap-3 sm:grid-cols-4">
                {[
                  { label: "Date", value: "18 Dec" },
                  { label: "Time", value: "6:00 PM" },
                  { label: "Screen", value: "IMAX" },
                  { label: "Seats", value: `${rsvpCount(doomsday.id)}/${doomsday.capacity}` },
                ].map((item) => (
                  <div key={item.label} className="rounded-xl border border-white/10 bg-white/[0.03] p-3">
                    <p className="font-mono text-[8px] uppercase tracking-[0.16em] text-mist">{item.label}</p>
                    <p className="mt-1 text-sm font-bold">{item.value}</p>
                  </div>
                ))}
              </div>

              <div className="mt-5 flex flex-wrap items-center gap-3">
                <Link href="/events#doomsday" className="btn btn-primary">Reserve my seat</Link>
                <div className="flex items-center gap-2 font-mono text-[9px] uppercase tracking-widest text-mist">
                  <span className="ticker-dot h-1.5 w-1.5 rounded-full bg-emerald-400" />
                  {Math.max(0, doomsday.capacity - rsvpCount(doomsday.id))} seats left
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* FEED */}
      <section className="container-x section" id="feed">
        <Reveal>
          <SectionHead
            kicker="Daily posts"
            title="Fresh from the vault"
            copy="No filler, no engagement bait. Just the takes our execs argued about this week."
            action={<Link href="/news" className="btn btn-ghost">All stories →</Link>}
          />
        </Reveal>
        <div className="grid gap-4 md:grid-cols-3">
          {latest.map((post, index) => (
            <Reveal key={post.id} delay={index * 70}>
              <PostCard post={post} />
            </Reveal>
          ))}
        </div>
      </section>

      {/* TOURNAMENTS + POLLS */}
      <section className="container-x section" id="tournaments">
        <Reveal>
          <SectionHead
            kicker="Tournaments · Live voting"
            title="The bracket is open. Pick a side."
            copy="Every vote updates the board instantly. One vote per member per match, and execs audit the counts."
            action={<Link href="/tournaments" className="btn btn-ghost">Full tournament →</Link>}
          />
        </Reveal>
        <div className="grid gap-4 lg:grid-cols-2">
          <Reveal>
            <div className="space-y-4">
              {state.polls.slice(0, 2).map((poll, index) => (
                <PollCard key={poll.id} poll={poll} index={index} />
              ))}
            </div>
          </Reveal>
          <Reveal delay={90}>
            <div className="card h-full p-5 md:p-6">
              <div className="flex items-center justify-between">
                <span className="kicker">Vault Cup 2026</span>
                <span className="chip !border-white/15 !text-[9px]">Round of 16</span>
              </div>
              <h3 className="mt-3 text-xl font-extrabold">Who takes the crown?</h3>
              <p className="mt-1.5 text-xs text-mist">Quarterfinals are live. Winners advance to the semifinals automatically.</p>
              <div className="mt-4">
                <Bracket />
              </div>
              <div className="mt-4 flex flex-wrap gap-2">
                <Link href="/tournaments#bracket" className="btn btn-primary !py-2 !text-[11px]">Vote in the bracket</Link>
                <Link href="/tournaments#hall" className="btn btn-ghost !py-2 !text-[11px]">Hall of Fame</Link>
              </div>
            </div>
          </Reveal>
        </div>
      </section>

      {/* HALL OF FAME + EVENT NUMBERS */}
      <section className="relative overflow-hidden border-y border-white/8 bg-black/25">
        <div className="orb right-0 top-0 h-56 w-56 bg-flare/15" />
        <div className="container-x section relative">
          <Reveal>
            <SectionHead
              kicker="Hall of Fame"
              title="Legends never leave the vault"
              copy="Past champions, past events, and the numbers that prove the community shows up."
              action={<Link href="/tournaments#hall" className="btn btn-ghost">Enter the hall →</Link>}
            />
          </Reveal>

          <div className="grid gap-4 lg:grid-cols-[1.2fr_0.8fr]">
            <div className="grid gap-3 sm:grid-cols-2">
              {state.hall.slice(0, 4).map((entry, index) => (
                <Reveal key={entry.id} delay={index * 60}>
                  <div className="card card-hover h-full p-4">
                    <div className="flex items-center justify-between">
                      <span className="font-mono text-[9px] uppercase tracking-[0.2em] text-mist">{entry.year}</span>
                      <span className="text-flare">♛</span>
                    </div>
                    <p className="mt-2 text-sm font-extrabold leading-tight">{entry.champion}</p>
                    <p className="mt-0.5 text-[10px] text-mist">def. {entry.runnerUp}</p>
                    <p className="mt-2 font-mono text-[8px] uppercase tracking-[0.16em] text-flare/80">{entry.event}</p>
                    <p className="mt-2 text-[11px] leading-relaxed text-mist">{entry.note}</p>
                  </div>
                </Reveal>
              ))}
            </div>

            <Reveal delay={100}>
              <div className="card p-5">
                <p className="label-mono">Track record</p>
                <div className="mt-3 grid grid-cols-2 gap-3">
                  <StatTile label="Total attendance" value={totalAttendance} hint={`${pastEvents.length} past events`} />
                  <StatTile label="Events hosted" value={pastEvents.length + 3} hint="Since 2024" />
                  <StatTile label="Community wins" value={state.leaderboard.reduce((sum, row) => sum + row.wins, 0)} hint="Leaderboard credits" />
                  <StatTile label="Fanart submitted" value={state.fanart.length} hint="Reviewed by execs" />
                </div>
                <div className="mt-4 space-y-2">
                  {pastEvents.slice(0, 3).map((event) => (
                    <div key={event.id} className="flex items-center justify-between rounded-lg border border-white/8 px-3 py-2">
                      <span className="truncate text-[11px] text-cream">{event.title}</span>
                      <span className="shrink-0 font-mono text-[9px] text-flare">{(event.attendance ?? 0).toLocaleString()}</span>
                    </div>
                  ))}
                </div>
                <Link href="/events#archive" className="mt-3 inline-block font-mono text-[9px] uppercase tracking-widest text-cream underline decoration-white/25 hover:text-ember">
                  Past events archive →
                </Link>
              </div>
            </Reveal>
          </div>
        </div>
      </section>

      {/* SHOP + DROP */}
      <section className="container-x section" id="shop">
        <Reveal>
          <SectionHead
            kicker="Shop · Limited drops"
            title="Wear the vault."
            copy="Small runs, numbered pieces, no restocks. Members get the drop alert 12 hours early."
            action={<Link href="/shop" className="btn btn-ghost">Enter shop →</Link>}
          />
        </Reveal>

        <Reveal>
          <div className="mb-4 flex flex-col gap-4 rounded-2xl border border-flare/25 bg-gradient-to-r from-flare/[0.09] via-transparent to-ember/[0.07] p-4 md:flex-row md:items-center md:justify-between md:p-5">
            <div>
              <p className="flex items-center gap-2 font-mono text-[9px] uppercase tracking-[0.2em] text-flare">
                <span className="ticker-dot h-1.5 w-1.5 rounded-full bg-ember" /> Drop live · {drop.title}
              </p>
              <p className="mt-1.5 text-sm text-mist">{drop.note}</p>
            </div>
            <div className="flex items-center gap-4">
              <Countdown target={drop.ends} compact />
              <Link href="/shop#drops" className="btn btn-primary !py-2.5 !text-[11px]">View drop</Link>
            </div>
          </div>
        </Reveal>

        <div className="grid grid-cols-2 gap-3 md:grid-cols-4 md:gap-4">
          {state.merch.slice(0, 4).map((item, index) => (
            <Reveal key={item.id} delay={index * 60}>
              <MerchCard item={item} />
            </Reveal>
          ))}
        </div>
        <p className="mt-4 text-center font-mono text-[9px] uppercase tracking-[0.18em] text-mist">
          Prices in Naira · {state.merch.length} pieces in the vault
        </p>
      </section>

      {/* COMMUNITY */}
      <section className="container-x section" id="community">
        <Reveal>
          <SectionHead
            kicker="Community"
            title="The people who actually run this"
            copy="XP for showing up, voting, submitting art and winning events. The board resets every season."
            action={<Link href="/community" className="btn btn-ghost">Community hub →</Link>}
          />
        </Reveal>

        <div className="grid gap-4 lg:grid-cols-[0.9fr_1.1fr]">
          <Reveal>
            <div className="card h-full p-5">
              <div className="flex items-center justify-between">
                <p className="label-mono">Season 04 leaderboard</p>
                <Link href="/community#leaderboard" className="font-mono text-[9px] uppercase tracking-widest text-cream hover:text-ember">Full board</Link>
              </div>
              <div className="mt-3 space-y-1.5">
                {topFive.map((entry, index) => {
                  const member = state.member;
                  const isMe = member?.handle === entry.handle;
                  return (
                    <div
                      key={entry.id}
                      className={`flex items-center gap-3 rounded-xl border px-3 py-2.5 ${
                        isMe ? "border-ember/40 bg-ember/[0.08]" : "border-white/8 bg-white/[0.02]"
                      }`}
                    >
                      <span className={`w-5 font-mono text-[10px] tabular-nums ${index === 0 ? "text-flare" : "text-mist"}`}>
                        {String(index + 1).padStart(2, "0")}
                      </span>
                      <span className="grid h-8 w-8 place-items-center rounded-lg bg-gradient-to-br from-ember/60 to-sakura/40 text-[10px] font-extrabold">
                        {entry.name.slice(0, 2).toUpperCase()}
                      </span>
                      <div className="min-w-0 flex-1">
                        <p className="truncate text-[12px] font-bold">{entry.name} {isMe && <span className="text-ember">· you</span>}</p>
                        <p className="truncate font-mono text-[9px] uppercase tracking-widest text-mist">{entry.fandom}</p>
                      </div>
                      <div className="text-right">
                        <p className="font-mono text-[11px] font-bold tabular-nums text-cream">{entry.xp.toLocaleString()}</p>
                        <p className="font-mono text-[8px] uppercase tracking-widest text-mist">XP</p>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </Reveal>

          <Reveal delay={90}>
            <ChallengeCard />
          </Reveal>
        </div>
      </section>

      {/* FANART */}
      <section className="container-x section" id="fanart">
        <Reveal>
          <SectionHead
            kicker="Fanart & memes"
            title="The vault walls"
            copy="Every piece reviewed by an exec. Likes count toward the creator leaderboard."
            action={<Link href="/community#fanart" className="btn btn-ghost">Open gallery →</Link>}
          />
        </Reveal>
        <FanArtGallery limit={3} />
      </section>

      {/* FICTION HUB */}
      <section className="container-x section" id="fiction">
        <Reveal>
          <SectionHead
            kicker="Fiction hub"
            title="Pick your universe."
            copy="Anime, manga, movies, games and comics — separate rooms, one vault. Join a fandom group to get its threads in your feed."
            action={<Link href="/fiction" className="btn btn-ghost">Browse hub →</Link>}
          />
        </Reveal>

        <Reveal>
          <div className="no-scrollbar -mx-4 mb-4 flex gap-2 overflow-x-auto px-4 md:mx-0 md:px-0">
            {categories.map((category) => (
              <button
                key={category}
                onClick={() => setFictionTab(category)}
                className={`shrink-0 rounded-full border px-3.5 py-1.5 font-mono text-[9px] uppercase tracking-[0.14em] transition ${
                  fictionTab === category
                    ? "border-ember bg-ember/15 text-cream"
                    : "border-white/12 text-mist hover:border-white/25 hover:text-cream"
                }`}
              >
                {category}
              </button>
            ))}
          </div>
        </Reveal>

        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {fandomGrid.slice(0, 4).map((group, index) => (
            <Reveal key={group.id} delay={index * 60}>
              <Link href="/fiction" className="card card-hover group block h-full p-4">
                <div className="flex items-center justify-between">
                  <span className="font-mono text-[8px] uppercase tracking-[0.18em]" style={{ color: group.accent }}>
                    {group.category}
                  </span>
                  <span className="h-2 w-2 rounded-full" style={{ background: group.accent }} />
                </div>
                <p className="mt-2 text-sm font-extrabold">{group.name}</p>
                <p className="mt-1.5 text-[11px] leading-relaxed text-mist">{group.blurb}</p>
                <div className="mt-3 flex items-center justify-between font-mono text-[9px] uppercase tracking-widest text-mist">
                  <span>{group.members.toLocaleString()} members</span>
                  <span className="text-cream transition group-hover:text-ember">Join →</span>
                </div>
              </Link>
            </Reveal>
          ))}
        </div>

        <div className="mt-6 grid gap-3 md:grid-cols-3">
          {state.recs.slice(0, 3).map((rec, index) => (
            <Reveal key={rec.id} delay={index * 60}>
              <div className="flex h-full items-start gap-3 rounded-xl border border-white/8 bg-white/[0.02] p-4">
                <span className="grid h-10 w-10 shrink-0 place-items-center rounded-lg border border-flare/30 bg-flare/10 font-mono text-[11px] font-bold text-flare">
                  {rec.rating}
                </span>
                <div className="min-w-0">
                  <p className="truncate text-[13px] font-bold">{rec.title}</p>
                  <p className="font-mono text-[8px] uppercase tracking-[0.16em] text-mist">{rec.type} · {rec.fandom}</p>
                  <p className="mt-1 text-[11px] leading-relaxed text-mist">{rec.note}</p>
                </div>
              </div>
            </Reveal>
          ))}
        </div>
      </section>

      {/* EXEC */}
      <section className="container-x section" id="exec">
        <Reveal>
          <SectionHead
            kicker="Exec team"
            title="The ones keeping the vault open"
            copy="Small team, loud group chat. Every exec can publish posts, run polls and edit the counters."
            action={<Link href="/exec" className="btn btn-ghost">Meet the execs →</Link>}
          />
        </Reveal>
        <div className="grid grid-cols-2 gap-3 md:grid-cols-3 lg:grid-cols-6">
          {state.execs.map((exec, index) => (
            <Reveal key={exec.id} delay={index * 50}>
              <Link href="/exec" className="card card-hover group block h-full p-4 text-center">
                <span
                  className="mx-auto grid h-14 w-14 place-items-center rounded-2xl text-base font-extrabold"
                  style={{ background: `linear-gradient(140deg, ${exec.accent}77, rgba(255,255,255,0.05))` }}
                >
                  {exec.name.split(" ").map((part) => part[0]).join("")}
                </span>
                <p className="mt-2.5 text-[12px] font-bold leading-tight">{exec.name}</p>
                <p className="mt-1 font-mono text-[8px] uppercase leading-relaxed tracking-[0.1em] text-mist">{exec.role}</p>
              </Link>
            </Reveal>
          ))}
        </div>
      </section>

      {/* UPCOMING */}
      <section className="container-x section">
        <Reveal>
          <SectionHead
            kicker="On the calendar"
            title="Next three things"
            copy="Screening, park meetup, and the live Friday Challenge. RSVP takes ten seconds."
            action={<Link href="/events" className="btn btn-ghost">All events →</Link>}
          />
        </Reveal>
        <div className="grid gap-4 md:grid-cols-3">
          {state.events.filter((event) => event.kind === "upcoming").slice(0, 3).map((event, index) => (
            <Reveal key={event.id} delay={index * 70}>
              <EventCard event={event} />
            </Reveal>
          ))}
        </div>
      </section>

      <NewsletterBand />

      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify({
            "@context": "https://schema.org",
            "@type": "Organization",
            name: "Otaku Vault",
            url: "https://otakuvault.club",
            logo: "/img/hero.jpg",
            sameAs: [site.instagram, site.x],
          }),
        }}
      />
    </>
  );
}
