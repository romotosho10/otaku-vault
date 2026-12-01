"use client";

import Link from "next/link";
import { ExecAvatar } from "@/components/exec-avatar";
import { PollCard } from "@/components/poll-card";
import { Reveal, SectionHead, StatTile } from "@/components/ui";
import { topFights } from "@/lib/seed";
import { useVault } from "@/lib/store";

export default function TournamentsPage() {
  const { state } = useVault();
  const totalVotes = state.polls.reduce(
    (sum, poll) => sum + poll.options.reduce((inner, option) => inner + option.votes, 0),
    0,
  );
  const bracketVotes = state.bracket.reduce((sum, match) => sum + match.a.votes + match.b.votes, 0);
  const champion = state.tournament;

  return (
    <>
      <header className="relative overflow-hidden border-b border-white/8">
        <div className="container-x relative py-12 md:py-16">
          <span className="kicker">Tournaments · Results and live voting</span>
          <h1 className="display mt-3 max-w-3xl text-4xl md:text-6xl">
            Every vote is <span className="text-gradient">on the board.</span>
          </h1>
          <p className="mt-4 max-w-xl text-sm leading-relaxed text-mist">
            The Side Character Cup is settled — two 16-entrant brackets, one champion. One member,
            one vote, and every count is audited by the exec team.
          </p>
          <div className="mt-7 grid max-w-2xl grid-cols-3 gap-3">
            <StatTile label="Poll votes" value={totalVotes} hint="This season" />
            <StatTile label="Bracket votes" value={bracketVotes} hint="Side Character Cup" />
            <StatTile label="Champions" value={state.hall.length} hint="All-time" />
          </div>
        </div>
      </header>

      {/* CHAMPION */}
      <section className="container-x section" id="champion">
        <Reveal>
          <SectionHead
            kicker="Result · Side Character Cup 2026"
            title="Kakashi took it."
            copy={champion.note}
            action={
              <Link href="#bracket" className="btn btn-ghost !text-[11px]">
                See the bracket →
              </Link>
            }
          />
        </Reveal>

        <Reveal>
          <div className="on-dark relative overflow-hidden rounded-3xl border border-white/12 bg-[#0a0a10]">
            <div className="absolute inset-0 bg-[radial-gradient(circle_at_15%_20%,rgba(255,77,46,0.24),transparent_55%)]" />
            <div className="relative grid gap-5 p-5 md:grid-cols-[minmax(0,290px)_1fr] md:items-center md:gap-8 md:p-8">
              <figure className="overflow-hidden rounded-2xl border border-white/12 bg-black">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={champion.banner}
                  alt={`${champion.champion} — ${champion.name} champion`}
                  onError={(event) => {
                    event.currentTarget.parentElement?.style.setProperty("display", "none");
                  }}
                  className="h-full w-full object-cover"
                />
              </figure>
              <div>
                <span className="chip !border-flare/40 !bg-black/50 !text-flare">Champion</span>
                <h2 className="display mt-3 text-4xl md:text-5xl">{champion.champion}</h2>
                <p className="mt-2 text-sm text-mist">
                  def. <span className="text-cream">{champion.runnerUp}</span> in the grand final
                </p>
                <div className="mt-4 flex flex-wrap gap-2 font-mono text-[9px] uppercase tracking-[0.16em] text-mist">
                  <span className="rounded-full border border-white/15 px-2.5 py-1">{champion.name}</span>
                  <span className="rounded-full border border-white/15 px-2.5 py-1">{champion.edition}</span>
                  <span className="rounded-full border border-white/15 px-2.5 py-1">803 — 779</span>
                </div>
                <div className="mt-4 rounded-2xl border border-white/12 bg-black/50 p-4">
                  <p className="font-mono text-[8px] uppercase tracking-[0.2em] text-mist">Prize</p>
                  <p className="mt-1 max-w-[380px] text-[12px] font-semibold leading-relaxed text-cream">
                    {champion.prize}
                  </p>
                </div>
              </div>
            </div>
          </div>
        </Reveal>
      </section>

      {/* TOP TEN FIGHTS */}
      <section className="container-x section pt-0" id="top-fights">
        <Reveal>
          <SectionHead
            kicker="Exec competition"
            title="Top Ten Fights — four winners"
            copy="The admin team picked and defended a top ten. Four calls were voted the best of the run, and all four claimed the same prize: bragging rights and a pin set."
          />
        </Reveal>
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {topFights.map((winner, index) => (
            <Reveal key={winner.id} delay={index * 60}>
              <div className="card card-hover h-full p-5">
                <div className="flex items-start justify-between">
                  <ExecAvatar name={winner.name} src={winner.avatar} accent="#ff4d2e" />
                  <span className="font-mono text-[10px] text-flare">{winner.rank}</span>
                </div>
                <p className="mt-3 text-sm font-extrabold">{winner.name}</p>
                <p className="font-mono text-[9px] uppercase tracking-[0.14em] text-mist">{winner.handle}</p>
                <p className="mt-3 text-[11px] font-semibold text-cream">{winner.fight}</p>
                <p className="mt-1 text-[11px] leading-relaxed text-mist">{winner.note}</p>
              </div>
            </Reveal>
          ))}
        </div>
      </section>

      {/* OPEN POLLS */}
      <section className="container-x section pt-0">
        <Reveal>
          <SectionHead
            kicker="Open polls"
            title="Live voting"
            copy="Results lock the moment you vote. Every vote banks 25 XP."
          />
        </Reveal>
        <div className="grid gap-4 md:grid-cols-2">
          {state.polls.map((poll, index) => (
            <Reveal key={poll.id} delay={index * 70}>
              <PollCard poll={poll} index={index} />
            </Reveal>
          ))}
        </div>
      </section>

      {/* BRACKET */}
      <section className="container-x section pt-0" id="bracket">
        <Reveal>
          <SectionHead
            kicker={champion.name}
            title="The brackets, as they finished"
            copy="Two full 16-entrant boards, closed and final. Champion: Kakashi Hatake."
          />
        </Reveal>
        <Reveal>
          <div className="card p-4 md:p-6">
            <div className="mb-4 flex flex-wrap items-center gap-2">
              <span className="chip">Closed</span>
              <span className="chip">Best of one</span>
              <span className="chip">Public votes</span>
              <span className="ml-auto font-mono text-[9px] uppercase tracking-widest text-mist">
                {bracketVotes.toLocaleString()} votes cast
              </span>
            </div>
            <div className="grid gap-4">
              {(champion.bracketImages ?? []).map((src, index) => (
                <figure key={src} className="overflow-hidden rounded-xl border border-white/10 bg-black">
                  <a href={src} target="_blank" rel="noreferrer" className="block">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={src}
                      alt={`Side Character Cup bracket ${index + 1}`}
                      className="w-full bg-black object-contain"
                    />
                  </a>
                  <figcaption className="flex items-center justify-between gap-2 border-t border-white/10 px-3 py-2 font-mono text-[9px] uppercase tracking-[0.18em] text-mist">
                    <span>{index === 0 ? "Bracket 1 · final: Vegeta vs Kakashi" : "Bracket 2 · final: Zenitsu vs Gojo"}</span>
                    <span className="hidden sm:inline">Round 1 &middot; 16 entrants &middot; tap to enlarge</span>
                  </figcaption>
                </figure>
              ))}
            </div>
          </div>
        </Reveal>
      </section>

      {/* HALL */}
      <section className="relative border-y border-white/8 bg-black/25" id="hall">
        <div className="container-x section">
          <Reveal>
            <SectionHead
              kicker="Hall of Fame"
              title="Past winners"
              copy="Champions and the receipts. This wall only grows."
            />
          </Reveal>

          <div className="grid gap-4 md:grid-cols-2">
            {state.hall.map((entry, index) => (
              <Reveal key={entry.id} delay={index * 60}>
                <div className="card card-hover flex h-full gap-4 p-4 md:p-5">
                  <div className="flex w-16 shrink-0 flex-col items-center justify-center rounded-xl border border-flare/25 bg-flare/[0.07]">
                    <span className="text-xl">♛</span>
                    <span className="mt-1 font-mono text-[9px] uppercase tracking-widest text-flare">{entry.year}</span>
                  </div>
                  <div className="min-w-0">
                    <p className="font-mono text-[8px] uppercase tracking-[0.18em] text-mist">{entry.event}</p>
                    <p className="mt-1 text-base font-extrabold">{entry.champion}</p>
                    <p className="text-[10px] text-mist">def. {entry.runnerUp}</p>
                    <p className="mt-2 text-[11px] leading-relaxed text-mist/80">{entry.note}</p>
                  </div>
                </div>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      <section className="container-x section">
        <div className="grid gap-4 md:grid-cols-3">
          {[
            { title: "Vote once", body: "One vote per poll and per bracket match, tied to your member pass." },
            { title: "Execs audit", body: "Every count can be reviewed, reset or frozen from the admin console." },
            { title: "Winners advance", body: "Closed matches feed the next round automatically. No manual reseeding." },
          ].map((rule, index) => (
            <Reveal key={rule.title} delay={index * 60}>
              <div className="card h-full p-5">
                <span className="font-mono text-[10px] text-ember">0{index + 1}</span>
                <p className="mt-2 text-sm font-bold">{rule.title}</p>
                <p className="mt-1 text-[11px] leading-relaxed text-mist">{rule.body}</p>
              </div>
            </Reveal>
          ))}
        </div>
      </section>
    </>
  );
}
