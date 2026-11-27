"use client";

import { useState } from "react";
import Link from "next/link";
import { ChallengeCard } from "@/components/challenge-card";
import { CommunityRooms } from "@/components/community-rooms";
import { FanArtGallery } from "@/components/fanart-gallery";
import { Reveal, SectionHead, StatTile } from "@/components/ui";
import { useVault } from "@/lib/store";
import { BADGES, XP, XP_LABEL, badgeFor, badgeProgress } from "@/lib/xp";

export default function CommunityPage() {
  const { state, join, myEntry, checkIn, claimWhatsapp, toast } = useVault();
  const [code, setCode] = useState("");
  const board = [...state.leaderboard].sort((a, b) => b.xp - a.xp);
  const topXp = Math.max(...board.map((entry) => entry.xp), 1);
  const totalWins = board.reduce((sum, entry) => sum + entry.wins, 0);
  const xp = myEntry?.xp ?? 0;
  const progress = badgeProgress(xp);
  const checkedIn = state.checkinDate === new Date().toISOString().slice(0, 10);

  return (
    <>
      <header className="relative overflow-hidden border-b border-white/8">
        <div className="container-x relative py-12 md:py-16">
          <span className="kicker">Community</span>
          <h1 className="display mt-3 max-w-3xl text-4xl md:text-6xl">
            The vault runs on <span className="text-gradient">its people.</span>
          </h1>
          <p className="mt-4 max-w-xl text-sm leading-relaxed text-mist">
            Earn XP by showing up, voting, posting in the rooms, submitting art and winning events.
            Badges unlock on the way up, and the board resets every season.
          </p>
          {!state.member && (
            <button
              onClick={() => {
                const name = window.prompt("Display name for the leaderboard?");
                if (name) join(name, name.split(" ")[0]);
              }}
              className="btn btn-primary mt-6"
            >
              Create my member pass
            </button>
          )}
          <div className="mt-7 grid max-w-2xl grid-cols-3 gap-3">
            <StatTile label="Ranked members" value={board.length} hint="Season 04" />
            <StatTile label="Event wins" value={totalWins} hint="All-time" />
            <StatTile label="Messages posted" value={state.chat.length} hint="Across the rooms" />
          </div>
        </div>
      </header>

      {/* MY VAULT */}
      <section className="container-x section" id="xp">
        <Reveal>
          <SectionHead
            kicker="Member XP"
            title={state.member ? `${state.member.name}'s vault record` : "How XP works"}
            copy="Every action counts once. Points are logged so you can see exactly where the number came from."
            action={
              state.member ? (
                <button onClick={checkIn} disabled={checkedIn} className="btn btn-primary !text-[11px] disabled:opacity-50">
                  {checkedIn ? "Checked in today" : "Daily check-in · +20 XP"}
                </button>
              ) : undefined
            }
          />
        </Reveal>

        <div className="grid gap-4 lg:grid-cols-[1.1fr_0.9fr]">
          <Reveal>
            <div className="card p-5">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <p className="label-mono">Current rank</p>
                  <p className="mt-1 text-3xl font-extrabold tabular-nums text-cream">
                    {xp.toLocaleString()} <span className="text-sm font-semibold text-mist">XP</span>
                  </p>
                  <p className="mt-1 font-mono text-[9px] uppercase tracking-[0.16em] text-flare">
                    {badgeFor(xp).name} · {badgeFor(xp).line}
                  </p>
                </div>
                <span className="rounded-xl border border-flare/30 bg-flare/[0.08] px-3 py-2 text-center">
                  <span className="block font-mono text-[8px] uppercase tracking-[0.18em] text-mist">Badge</span>
                  <span className="mt-1 block text-sm font-extrabold text-flare">{progress.current.name}</span>
                </span>
              </div>

              <div className="mt-4">
                <div className="h-1.5 overflow-hidden rounded-full bg-white/10">
                  <div
                    className="h-full rounded-full bg-gradient-to-r from-ember to-flare transition-all duration-700"
                    style={{ width: `${progress.pct}%` }}
                  />
                </div>
                <p className="mt-1.5 font-mono text-[9px] uppercase tracking-[0.16em] text-mist">
                  {progress.next
                    ? `${(progress.next.min - xp).toLocaleString()} XP to ${progress.next.name}`
                    : "Top badge reached"}
                </p>
              </div>

              <div className="mt-5 grid grid-cols-2 gap-2 sm:grid-cols-3">
                {BADGES.map((badge) => {
                  const owned = xp >= badge.min;
                  return (
                    <div
                      key={badge.id}
                      className={`rounded-xl border p-3 ${
                        owned
                          ? "border-flare/35 bg-flare/[0.07]"
                          : "border-white/8 bg-white/[0.02] opacity-60"
                      }`}
                    >
                      <p className={`text-[11px] font-bold ${owned ? "text-cream" : "text-mist"}`}>
                        {badge.name}
                      </p>
                      <p className="mt-0.5 font-mono text-[8px] uppercase tracking-[0.14em] text-mist">
                        {badge.min.toLocaleString()} XP
                      </p>
                    </div>
                  );
                })}
              </div>
            </div>
          </Reveal>

          <Reveal delay={80}>
            <div className="space-y-3">
              <div className="card p-5">
                <p className="label-mono">Where points come from</p>
                <div className="mt-3 grid grid-cols-2 gap-x-4 gap-y-1.5">
                  {(Object.keys(XP) as (keyof typeof XP)[]).map((action) => (
                    <div key={action} className="flex items-center justify-between gap-2">
                      <span className="truncate text-[11px] text-mist">{XP_LABEL[action]}</span>
                      <span className="font-mono text-[10px] text-cream">+{XP[action]}</span>
                    </div>
                  ))}
                </div>
                <p className="mt-3 border-t border-white/8 pt-2 text-[10px] leading-relaxed text-mist/70">
                  Time on site counts in five-minute blocks, capped at twelve awards a session, so a
                  tab left open overnight does not farm the board.
                </p>
              </div>

              <div className="card p-5">
                <p className="label-mono">WhatsApp check-in</p>
                <p className="mt-2 text-[11px] leading-relaxed text-mist">
                  WhatsApp does not expose group activity, so the group carries a weekly code. Enter
                  it here and it lands on your record.
                </p>
                <form
                  onSubmit={(event) => {
                    event.preventDefault();
                    if (claimWhatsapp(code)) setCode("");
                  }}
                  className="mt-3 flex gap-2"
                >
                  <input
                    className="input !py-2 !text-[11px]"
                    value={code}
                    onChange={(event) => setCode(event.target.value.toUpperCase())}
                    placeholder="VAULT-0000"
                    aria-label="WhatsApp check-in code"
                  />
                  <button type="submit" className="btn btn-primary !px-3 !py-2 !text-[10px]">
                    Claim
                  </button>
                </form>
                <p className="mt-2 font-mono text-[9px] uppercase tracking-[0.14em] text-mist/60">
                  {state.whatsappCodes.length} code live this week
                </p>
              </div>

              {state.awards.length > 0 && (
                <div className="card p-5">
                  <p className="label-mono">Recent activity</p>
                  <ul className="mt-2 space-y-1.5">
                    {state.awards.slice(0, 5).map((award) => (
                      <li key={award.id} className="flex items-center justify-between gap-2 text-[11px]">
                        <span className="truncate text-mist">{XP_LABEL[award.action]}</span>
                        <span className="font-mono text-cream">+{award.amount}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              )}
            </div>
          </Reveal>
        </div>
      </section>

      {/* LEADERBOARD */}
      <section className="container-x section pt-0" id="leaderboard">
        <Reveal>
          <SectionHead
            kicker="Activity rankings"
            title="Season 04 leaderboard"
            copy="Auto-updating from member activity. Execs can adjust any total after an event."
            action={<Link href="/events" className="btn btn-ghost !text-[11px]">Book a ticket · +150 XP →</Link>}
          />
        </Reveal>

        <Reveal>
          <div className="card overflow-hidden">
            <div className="flex items-center justify-between border-b border-white/8 px-4 py-3">
              <p className="label-mono">Live standings</p>
              <span className="chip !border-emerald-300/30 !bg-emerald-400/10 !text-[9px] !text-emerald-200">
                <span className="ticker-dot h-1.5 w-1.5 rounded-full bg-emerald-400" /> Season live
              </span>
            </div>
            <div className="divide-y divide-white/8">
              {board.map((entry, index) => {
                const isMe = state.member?.handle === entry.handle;
                return (
                  <div
                    key={entry.id}
                    className={`flex items-center gap-3 px-4 py-3 transition hover:bg-white/[0.03] ${
                      isMe ? "bg-ember/[0.07]" : ""
                    }`}
                  >
                    <span className={`w-6 shrink-0 font-mono text-[11px] tabular-nums ${index < 3 ? "text-flare" : "text-mist"}`}>
                      {String(index + 1).padStart(2, "0")}
                    </span>
                    <span className="grid h-9 w-9 shrink-0 place-items-center rounded-xl bg-gradient-to-br from-ember/60 to-sakura/40 text-[10px] font-extrabold">
                      {entry.name.slice(0, 2).toUpperCase()}
                    </span>
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-[13px] font-bold">
                        {entry.name} {isMe && <span className="text-ember">· you</span>}
                      </p>
                      <p className="truncate font-mono text-[8px] uppercase tracking-widest text-mist">
                        {entry.handle} · {entry.fandom}
                      </p>
                      <div className="mt-1.5 h-1 w-full max-w-[220px] overflow-hidden rounded-full bg-white/10">
                        <div
                          className="h-full rounded-full bg-gradient-to-r from-ember to-flare"
                          style={{ width: `${(entry.xp / topXp) * 100}%` }}
                        />
                      </div>
                    </div>
                    <p className="w-16 shrink-0 text-right font-mono text-[11px] font-bold tabular-nums">
                      {entry.xp.toLocaleString()}
                    </p>
                  </div>
                );
              })}
            </div>
          </div>
        </Reveal>
      </section>

      {/* ROOMS */}
      <section className="relative border-y border-white/8 bg-black/25" id="rooms">
        <div className="container-x section">
          <Reveal>
            <SectionHead
              kicker="Community rooms"
              title="Talk in the room you belong to"
              copy="One chat per fandom. Spoiler tag in the first line or the message comes down."
            />
          </Reveal>
          <Reveal>
            <CommunityRooms />
          </Reveal>
        </div>
      </section>

      {/* CHALLENGE */}
      <section className="container-x section" id="challenge">
        <Reveal>
          <SectionHead
            kicker="Friday challenge"
            title="Guess the character"
            copy="Clues unlock one at a time. Get it right and 1,200 XP plus a badge lands on your record."
            action={<Link href="/tournaments" className="btn btn-ghost !text-[11px]">Past challenges →</Link>}
          />
        </Reveal>
        <Reveal>
          <ChallengeCard />
        </Reveal>
      </section>

      {/* VAULT WALLS */}
      <section className="container-x section pt-0" id="fanart">
        <Reveal>
          <SectionHead
            kicker="Vault walls"
            title="Art by the community"
            copy="Slimjoe's JARTS series leads the wall. Click a piece to see it full size, leave a like or a comment. Images are credited and locked against download."
            action={
              <span className="chip !border-ember/40 !bg-ember/10 !text-[#ffb9a8]">
                {state.fanart.filter((art) => art.status === "pending").length} awaiting review
              </span>
            }
          />
        </Reveal>
        <FanArtGallery />
        <div className="mt-4 flex flex-wrap items-center justify-between gap-2 rounded-xl border border-white/8 bg-white/[0.02] px-4 py-3">
          <p className="text-[11px] leading-relaxed text-mist">
            Every piece belongs to the artist. Right-click and drag-save are disabled on the wall.
          </p>
          <button
            onClick={() => toast("Send the file to the exec team on WhatsApp after you submit.")}
            className="font-mono text-[9px] uppercase tracking-widest text-flare hover:underline"
          >
            How to submit →
          </button>
        </div>
      </section>
    </>
  );
}
