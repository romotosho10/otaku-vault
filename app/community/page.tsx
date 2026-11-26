"use client";

import Link from "next/link";
import { ChallengeCard } from "@/components/challenge-card";
import { FanArtGallery } from "@/components/fanart-gallery";
import { Reveal, SectionHead, StatTile } from "@/components/ui";
import { useVault } from "@/lib/store";

export default function CommunityPage() {
  const { state, join, toast } = useVault();
  const board = [...state.leaderboard].sort((a, b) => b.xp - a.xp);
  const topXp = Math.max(...board.map((entry) => entry.xp), 1);
  const totalWins = board.reduce((sum, entry) => sum + entry.wins, 0);
  const totalEvents = board.reduce((sum, entry) => sum + entry.events, 0);

  return (
    <>
      <header className="relative overflow-hidden border-b border-white/8">
        <div className="orb left-10 top-0 h-64 w-64 bg-ember/20" />
        <div className="container-x relative py-12 md:py-16">
          <span className="kicker">Community</span>
          <h1 className="display mt-3 max-w-3xl text-4xl md:text-6xl">
            The vault runs on <span className="text-gradient">its people.</span>
          </h1>
          <p className="mt-4 max-w-xl text-sm leading-relaxed text-mist">
            Earn XP by showing up, voting, submitting art and winning events. The leaderboard resets
            at the end of every season, and the top three get first pick of the next drop.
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
            <StatTile label="Check-ins" value={totalEvents} hint="Across the board" />
          </div>
        </div>
      </header>

      <section className="container-x section" id="leaderboard">
        <Reveal>
          <SectionHead
            kicker="Activity rankings"
            title="Season 04 leaderboard"
            copy="XP sources: event check-ins (+150), poll votes (+20), submissions (+80), event wins (+600), challenge wins (+1,200)."
            action={<Link href="/events" className="btn btn-ghost !text-[11px]">Earn XP at an event →</Link>}
          />
        </Reveal>

        <div className="grid gap-4 lg:grid-cols-[1.35fr_0.65fr]">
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
                      <div className="hidden shrink-0 text-right sm:block">
                        <p className="font-mono text-[10px] text-mist">{entry.events} events</p>
                        <p className="font-mono text-[10px] text-mist">{entry.wins} wins</p>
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

          <Reveal delay={80}>
            <div className="space-y-4">
              <div className="card p-5">
                <p className="label-mono">Season rewards</p>
                <ul className="mt-3 space-y-3">
                  {[
                    { rank: "01", reward: "First pick of the next drop + event pass" },
                    { rank: "02", reward: "Merch voucher + challenge spotlight" },
                    { rank: "03", reward: "Vault pin set + name on the wall" },
                  ].map((item) => (
                    <li key={item.rank} className="flex gap-3">
                      <span className="font-mono text-[10px] text-flare">{item.rank}</span>
                      <span className="text-[11px] leading-relaxed text-mist">{item.reward}</span>
                    </li>
                  ))}
                </ul>
              </div>
              <div className="card p-5">
                <p className="label-mono">House rules</p>
                <ul className="mt-2 space-y-2 text-[11px] leading-relaxed text-mist">
                  <li>Respect the person, roast the take.</li>
                  <li>Tag spoilers in the first line.</li>
                  <li>Credit every artist you share.</li>
                  <li>No leaks, no piracy links, no harassment.</li>
                </ul>
                <button
                  onClick={() => toast("Code of conduct acknowledged. Welcome aboard.")}
                  className="btn btn-ghost mt-4 w-full !py-2 !text-[10px]"
                >
                  I agree
                </button>
              </div>
            </div>
          </Reveal>
        </div>
      </section>

      <section className="relative border-y border-white/8 bg-black/25" id="challenge">
        <div className="container-x section">
          <Reveal>
            <SectionHead
              kicker="Friday challenge"
              title="Guess the character"
              copy="Three clues, one character, one attempt. Correct answers bank 1,200 XP."
              action={<Link href="/tournaments" className="btn btn-ghost !text-[11px]">Past challenges →</Link>}
            />
          </Reveal>
          <Reveal>
            <ChallengeCard />
          </Reveal>
        </div>
      </section>

      <section className="container-x section" id="fanart">
        <Reveal>
          <SectionHead
            kicker="Fanart & memes"
            title="The vault walls"
            copy="Approved uploads only. Execs review every submission before it appears here."
            action={
              <span className="chip !border-ember/40 !bg-ember/10 !text-[#ffb9a8]">
                {state.fanart.filter((art) => art.status === "pending").length} awaiting review
              </span>
            }
          />
        </Reveal>
        <FanArtGallery />
      </section>
    </>
  );
}
