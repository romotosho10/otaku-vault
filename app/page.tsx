"use client";

import Link from "next/link";
import { Bracket } from "@/components/bracket";
import { ChallengeCard } from "@/components/challenge-card";
import { Countdown } from "@/components/countdown";
import { ExecAvatar } from "@/components/exec-avatar";
import { FanArtGallery } from "@/components/fanart-gallery";
import { NewsletterBand } from "@/components/newsletter";
import { PollCard } from "@/components/poll-card";
import { CountUp, Marquee, Reveal, SectionHead } from "@/components/ui";
import { BrandLogo, VaultMark } from "@/components/logo";
import { formatDate, formatMoney, formatTime, formatWeekday, useVault } from "@/lib/store";
import { site, socials, ticketDesk } from "@/lib/site";

export default function HomePage() {
  const { state, rsvpCount } = useVault();
  const doomsday = state.events.find((event) => event.featured) ?? state.events[0];
  const seats = rsvpCount(doomsday.id);
  const left = Math.max(0, doomsday.capacity - seats);
  const topFive = [...state.leaderboard].sort((a, b) => b.xp - a.xp).slice(0, 5);
  const shots = state.fanart.filter((art) => art.status === "approved").slice(0, 3);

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

        <div className="container-x relative pb-16 pt-14 md:pb-24 md:pt-24">
          <div className="grid items-center gap-10 lg:grid-cols-[1.25fr_0.75fr]">
            <div>
              <Reveal>
                <Link href="/" className="brand-halo group mb-6 inline-flex items-center gap-3">
                  <span className="brand-ring relative grid h-[54px] w-[54px] place-items-center overflow-hidden rounded-2xl border border-white/15 bg-black/50">
                    <span className="absolute inset-0 animate-spinSlow bg-[conic-gradient(from_0deg,transparent_10%,#ff4d2e_55%,transparent_75%)] opacity-80" />
                    <span className="absolute inset-[1.5px] rounded-[14px] bg-[#08080e]" />
                    <BrandLogo className="relative h-9 w-9" />
                  </span>
                  <span className="text-[11px] font-extrabold uppercase tracking-[0.34em] text-cream">
                    Otaku<span className="text-ember">_</span>Vault
                  </span>
                </Link>
              </Reveal>
              <Reveal delay={40}>
                <span className="kicker">Benin City, Edo State</span>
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
                  Anime, manga, film and games held down by a community that actually shows up. Book
                  the Doomsday screening, vote in the bracket, post in the rooms, and put your art on
                  the wall.
                </p>
              </Reveal>
              <Reveal delay={240}>
                <div className="mt-7 flex flex-wrap gap-3">
                  <a href={site.whatsapp} target="_blank" rel="noreferrer" className="btn btn-whatsapp">
                    <svg viewBox="0 0 24 24" className="h-4 w-4" fill="currentColor">
                      <path d="M12 2a10 10 0 0 0-8.6 15.1L2 22l5-1.3A10 10 0 1 0 12 2Zm0 18a8 8 0 0 1-4.1-1.1l-.3-.2-3 .8.8-2.9-.2-.3A8 8 0 1 1 12 20Zm4.5-5.7c-.2-.1-1.5-.7-1.7-.8-.2-.1-.4-.1-.6.1l-.8 1c-.2.2-.3.2-.5.1a6.5 6.5 0 0 1-3.2-2.8c-.1-.2 0-.4.1-.5l.5-.6c.1-.2.1-.3 0-.5l-.7-1.7c-.2-.4-.4-.4-.6-.4h-.5c-.2 0-.5.1-.7.4-.3.3-.9.9-.9 2.1 0 1.3.9 2.5 1 2.7.2.2 1.8 2.9 4.5 3.9 2.2.9 2.7.7 3.2.6.5-.1 1.5-.6 1.7-1.2.2-.6.2-1.1.1-1.2 0-.1-.2-.2-.4-.3Z" />
                    </svg>
                    Join the channel
                  </a>
                  <Link href="/events#book" className="btn btn-primary">
                    Book Doomsday · {formatMoney(ticketDesk.price)}
                  </Link>
                  <Link href="/feed" className="btn btn-ghost">
                    Today&apos;s feed
                  </Link>
                </div>
              </Reveal>

              <Reveal delay={320}>
                <div className="mt-10 grid max-w-lg grid-cols-2 gap-3 sm:grid-cols-4">
                  {[
                    { value: 12400, label: "Members" },
                    { value: 13, label: "Fandom rooms" },
                    { value: 1, label: "IMAX screening" },
                    { value: 6500, label: "Per seat" },
                  ].map((stat) => (
                    <div key={stat.label} className="border-l border-white/12 pl-3">
                      <p className="display text-xl md:text-2xl">
                        <CountUp value={stat.value} />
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
                    {formatWeekday(doomsday.date, "long")} {formatDate(doomsday.date)} · {formatTime(doomsday.date)}
                  </p>
                  <div className="mt-4">
                    <Countdown target={doomsday.date} />
                  </div>
                  <div className="mt-4 flex items-center justify-between rounded-xl border border-white/10 bg-black/35 px-3 py-2.5">
                    <div>
                      <p className="font-mono text-[8px] uppercase tracking-widest text-mist">Seats booked</p>
                      <p className="mt-0.5 text-lg font-extrabold tabular-nums">
                        {seats}
                        <span className="text-xs font-medium text-mist"> / {doomsday.capacity}</span>
                      </p>
                    </div>
                    <Link href="/events#book" className="btn btn-primary !px-4 !py-2 !text-[11px]">
                      Book
                    </Link>
                  </div>
                  <div className="mt-3 h-1 overflow-hidden rounded-full bg-white/10">
                    <div
                      className="h-full bg-gradient-to-r from-ember to-flare"
                      style={{ width: `${Math.min(100, (seats / doomsday.capacity) * 100)}%` }}
                    />
                  </div>
                  <p className="mt-2 font-mono text-[8px] uppercase tracking-[0.16em] text-mist">
                    {left} seats left · {formatMoney(ticketDesk.price)} each
                  </p>
                </div>
              </div>
            </Reveal>
          </div>
        </div>
      </section>

      <Marquee
        items={[
          "Doomsday × Filmhouse",
          "₦6,500 per seat",
          "Side Character Cup",
          "Vault walls",
          "Community rooms",
          "Guess The Character",
          "Merch market soon",
          "Benin City",
        ]}
      />

      {/* TICKET SPOTLIGHT */}
      <section className="container-x section" id="doomsday">
        <div className="on-dark relative overflow-hidden rounded-3xl border border-white/12">
          <div className="grid lg:grid-cols-[1.05fr_1fr]">
            <div className="relative min-h-[320px] lg:min-h-[440px]">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src="/img/doomsday-poster.webp"
                alt="Avengers: Doomsday poster"
                className="absolute inset-0 h-full w-full object-cover object-top"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-[#0a0a10] via-transparent to-transparent lg:hidden" />
              <div className="absolute inset-0 hidden bg-gradient-to-r from-transparent to-[#0a0a10] lg:block" />
              <span className="absolute left-5 top-5 chip !border-ember/50 !bg-black/60 !text-flare">
                Booking open
              </span>
            </div>
            <div className="relative bg-[#0a0a10] p-6 md:p-9">
              <span className="kicker">The vault goes to the movies</span>
              <h2 className="display mt-3 text-3xl md:text-[2.7rem]">
                Avengers: Doomsday <span className="text-gradient">× Filmhouse.</span>
              </h2>
              <p className="mt-3 text-sm leading-relaxed text-mist">
                One screen, 240 seats, opening night in Benin. Book your seat, transfer the money with
                the reference we generate, and your virtual ticket is issued on the spot with the vault
                mark on it.
              </p>

              <div className="mt-5 grid grid-cols-2 gap-3 sm:grid-cols-4">
                {[
                  { label: "Date", value: "18 Dec" },
                  { label: "Time", value: "6:00 PM" },
                  { label: "Price", value: "₦6,500" },
                  { label: "Seats left", value: String(left) },
                ].map((item) => (
                  <div key={item.label} className="rounded-xl border border-white/10 bg-white/[0.03] p-3">
                    <p className="font-mono text-[8px] uppercase tracking-[0.16em] text-mist">{item.label}</p>
                    <p className="mt-1 text-sm font-bold">{item.value}</p>
                  </div>
                ))}
              </div>

              <div className="mt-5 flex flex-wrap items-center gap-3">
                <Link href="/events#book" className="btn btn-primary">
                  Book a seat
                </Link>
                <Link href="/events" className="btn btn-ghost">
                  How booking works
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* FEED */}
      <section className="container-x section" id="feed">
        <Reveal>
          <SectionHead
            kicker="The feed · last 24 hours"
            title="Fresh from the vault"
            copy="Anime news collected automatically, plus every announcement the admin team posts."
            action={<Link href="/feed" className="btn btn-ghost">Open the feed →</Link>}
          />
        </Reveal>
        <div className="grid gap-3 md:grid-cols-2">
          {state.feed.slice(0, 4).map((item, index) => (
            <Reveal key={item.id} delay={index * 60}>
              <article className="card flex h-full gap-4 p-4">
                {item.image && (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img
                    src={item.image}
                    alt=""
                    className="h-20 w-20 shrink-0 rounded-lg border border-white/10 object-cover"
                  />
                )}
                <div className="min-w-0">
                  <p className="font-mono text-[8px] uppercase tracking-[0.18em] text-flare">
                    {item.tag} · {item.source}
                  </p>
                  <h3 className="mt-1 line-clamp-2 text-sm font-bold leading-snug">{item.title}</h3>
                  <p className="mt-1 line-clamp-2 text-[11px] leading-relaxed text-mist">{item.summary}</p>
                </div>
              </article>
            </Reveal>
          ))}
        </div>
      </section>

      {/* TOURNAMENT */}
      <section className="relative border-y border-white/8 bg-black/25" id="tournaments">
        <div className="container-x section">
          <Reveal>
            <SectionHead
              kicker="Tournaments"
              title="Kakashi took the Side Character Cup."
              copy="803 to 779 in the final against Zoro. The Vault Cup is still open, and every vote moves the count instantly."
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
                  <span className="kicker">{state.tournament.name}</span>
                  <span className="chip !border-flare/35 !text-[9px] !text-flare">Closed</span>
                </div>
                <h3 className="mt-3 text-xl font-extrabold">Champion: {state.tournament.champion}</h3>
                <p className="mt-1.5 text-xs text-mist">
                  def. {state.tournament.runnerUp} in the grand final.
                </p>
                <div className="mt-4">
                  <Bracket />
                </div>
                <div className="mt-4 flex flex-wrap gap-2">
                  <Link href="/tournaments#champion" className="btn btn-primary !py-2 !text-[11px]">
                    The winning run
                  </Link>
                  <Link href="/tournaments#hall" className="btn btn-ghost !py-2 !text-[11px]">
                    Hall of Fame
                  </Link>
                </div>
              </div>
            </Reveal>
          </div>
        </div>
      </section>

      {/* COMMUNITY */}
      <section className="container-x section" id="community">
        <Reveal>
          <SectionHead
            kicker="Community"
            title="XP for everything you actually do"
            copy="Voting, posting, check-ins, art, tickets and tournament wins all count. Badges unlock as the number climbs."
            action={<Link href="/community#xp" className="btn btn-ghost">My vault record →</Link>}
          />
        </Reveal>

        <div className="grid gap-4 lg:grid-cols-[0.9fr_1.1fr]">
          <Reveal>
            <div className="card h-full p-5">
              <div className="flex items-center justify-between">
                <p className="label-mono">Season 04 leaderboard</p>
                <Link href="/community#leaderboard" className="font-mono text-[9px] uppercase tracking-widest text-cream hover:text-ember">
                  Full board
                </Link>
              </div>
              <div className="mt-3 space-y-1.5">
                {topFive.map((entry, index) => {
                  const isMe = state.member?.handle === entry.handle;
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
                      <ExecAvatar name={entry.name} accent="#ff4d2e" size="h-8 w-8" rounded="rounded-lg" />
                      <div className="min-w-0 flex-1">
                        <p className="truncate text-[12px] font-bold">
                          {entry.name} {isMe && <span className="text-ember">· you</span>}
                        </p>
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

      {/* VAULT WALLS */}
      <section className="container-x section" id="fanart">
        <Reveal>
          <SectionHead
            kicker="Vault walls · JARTS series"
            title="Art from the community"
            copy="Slimjoe's pieces hang here with credit. Click one to see it full size, drop a like or leave a comment."
            action={<Link href="/community#fanart" className="btn btn-ghost">Open the wall →</Link>}
          />
        </Reveal>
        <FanArtGallery limit={4} />
      </section>

      {/* ROOMS */}
      <section className="container-x section pt-0">
        <Reveal>
          <SectionHead
            kicker="Community rooms"
            title="Pick your universe."
            copy="Thirteen rooms, one per fandom, plus manga and manhwa. Join a room and its chat is yours."
            action={<Link href="/fiction" className="btn btn-ghost">Browse the hub →</Link>}
          />
        </Reveal>
        <Reveal>
          <figure className="relative mb-4 overflow-hidden rounded-3xl border border-white/10 bg-black">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src="/img/brand-vault-house.webp"
              alt="An isometric cutaway of the Otaku Vault clubhouse built into a mountain, with anime art hung on every floor"
              className="h-56 w-full object-cover object-center md:h-72"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-[#07070c] via-transparent to-transparent" />
            <figcaption className="absolute inset-x-0 bottom-0 flex flex-wrap items-end justify-between gap-2 p-4 md:p-6">
              <p className="display text-xl md:text-2xl">The vault has floors.</p>
              <p className="font-mono text-[9px] uppercase tracking-[0.2em] text-mist">
                Thirteen rooms · one building
              </p>
            </figcaption>
          </figure>
        </Reveal>
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {state.fandoms.slice(0, 8).map((group, index) => (
            <Reveal key={group.id} delay={index * 50}>
              <Link href="/community#rooms" className="card card-hover group block h-full p-4">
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
                  <span className="text-cream transition group-hover:text-ember">Open →</span>
                </div>
              </Link>
            </Reveal>
          ))}
        </div>
      </section>

      {/* SHOP COMING SOON */}
      <section className="container-x section pt-0" id="shop">
        <Reveal>
          <div className="on-dark relative overflow-hidden rounded-3xl border border-white/12 bg-[#0a0a10] p-6 md:p-10">
            <div className="absolute inset-0 animate-pulseGlow bg-[radial-gradient(circle_at_80%_10%,rgba(255,77,46,0.22),transparent_55%)]" />
            <div className="relative flex flex-col items-start justify-between gap-6 md:flex-row md:items-center">
              <div className="flex items-start gap-4">
                <span className="grid h-14 w-14 shrink-0 place-items-center rounded-2xl border border-flare/30 bg-flare/[0.08]">
                  <VaultMark className="h-8 w-8 animate-pulseGlow text-flare" />
                </span>
                <div>
                  <p className="font-mono text-[9px] uppercase tracking-[0.3em] text-flare">Merch market</p>
                  <h2 className="mt-1.5 text-2xl font-extrabold md:text-3xl">Opens after Doomsday.</h2>
                  <p className="mt-1.5 max-w-md text-sm leading-relaxed text-mist">
                    Six numbered pieces, made in Benin. The shop is locked until the screening, and
                    members get the link twelve hours early.
                  </p>
                </div>
              </div>
              <div className="flex flex-col gap-2">
                <div className="flex gap-3 font-mono text-[9px] uppercase tracking-[0.16em] text-mist">
                  <span className="rounded-full border border-white/15 px-2.5 py-1">Hoodies</span>
                  <span className="rounded-full border border-white/15 px-2.5 py-1">Tees</span>
                  <span className="rounded-full border border-white/15 px-2.5 py-1">Prints</span>
                </div>
                <Link href="/shop" className="btn btn-primary">
                  Get the drop alert
                </Link>
              </div>
            </div>
          </div>
        </Reveal>
      </section>

      {/* EXECS */}
      <section className="container-x section pt-0" id="exec">
        <Reveal>
          <SectionHead
            kicker="Exec team"
            title="The ones keeping the vault open"
            copy="Small team, loud group chat. Every exec can publish, run polls and edit the counters."
            action={<Link href="/exec" className="btn btn-ghost">Meet the execs →</Link>}
          />
        </Reveal>
        <div className="grid grid-cols-2 gap-3 md:grid-cols-3 lg:grid-cols-5">
          {state.execs.map((exec, index) => (
            <Reveal key={exec.id} delay={index * 40}>
              <Link href="/exec" className="card card-hover group block h-full p-4 text-center">
                <span className="mx-auto block w-fit">
                  <ExecAvatar name={exec.name} src={exec.avatar} accent={exec.accent} />
                </span>
                <p className="mt-2.5 text-[12px] font-bold leading-tight">{exec.name}</p>
                <p className="mt-1 font-mono text-[8px] uppercase leading-relaxed tracking-[0.1em] text-mist">
                  {exec.role}
                </p>
              </Link>
            </Reveal>
          ))}
        </div>
      </section>

      {/* BRAND */}
      <section className="container-x section pt-0" id="brand">
        <Reveal>
          <div className="overflow-hidden rounded-3xl border border-white/10 bg-black">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src="/img/brand-banner.webp"
              alt="Otaku Vault banner — Where Fiction Never Ends"
              className="mx-auto h-auto w-full max-w-[920px]"
            />
          </div>
          <p className="mt-2 text-center font-mono text-[9px] uppercase tracking-[0.26em] text-mist/70">
            The house banner · drawn in Benin City
          </p>
        </Reveal>
      </section>

      {/* FOLLOW */}
      <section className="container-x pb-8">
        <div className="flex flex-col items-start justify-between gap-4 rounded-2xl border border-white/12 bg-white/[0.03] p-5 md:flex-row md:items-center md:p-7">
          <div>
            <p className="label-mono">Follow the vault</p>
            <p className="mt-1 text-lg font-extrabold">The screenings sell out on Instagram first.</p>
            <p className="mt-1 text-xs text-mist">Instagram, TikTok, X and the WhatsApp channel.</p>
          </div>
          <div className="flex flex-wrap gap-2">
            {socials.map((social) => (
              <a
                key={social.label}
                href={social.href}
                target="_blank"
                rel="noreferrer"
                className="btn btn-ghost !py-2 !text-[11px]"
              >
                {social.label}
              </a>
            ))}
          </div>
        </div>
      </section>

      <NewsletterBand />
    </>
  );
}
