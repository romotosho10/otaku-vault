"use client";

import Link from "next/link";
import { Bracket } from "@/components/bracket";
import { PollCard } from "@/components/poll-card";
import { Reveal, SectionHead, StatTile } from "@/components/ui";
import { useVault } from "@/lib/store";

export default function TournamentsPage() {
  const { state } = useVault();
  const totalVotes = state.polls.reduce(
    (sum, poll) => sum + poll.options.reduce((inner, option) => inner + option.votes, 0),
    0,
  );
  const bracketVotes = state.bracket.reduce((sum, match) => sum + match.a.votes + match.b.votes, 0);
  const liveMatches = state.bracket.filter((match) => match.status === "live").length;

  return (
    <>
      <header className="relative overflow-hidden border-b border-white/8">
        <div className="orb -top-10 left-1/3 h-56 w-56 bg-ember/20" />
        <div className="container-x relative py-12 md:py-16">
          <span className="kicker">Tournaments · Live voting</span>
          <h1 className="display mt-3 max-w-3xl text-4xl md:text-6xl">
            Every vote is <span className="text-gradient">on the board.</span>
          </h1>
          <p className="mt-4 max-w-xl text-sm leading-relaxed text-mist">
            Vault Cup runs in seasons. Vote in the polls, settle the bracket, and watch the counts
            move in real time. One member, one vote, zero bots.
          </p>
          <div className="mt-7 grid max-w-2xl grid-cols-3 gap-3">
            <StatTile label="Poll votes" value={totalVotes} hint="This season" />
            <StatTile label="Bracket votes" value={bracketVotes} hint={`${liveMatches} live matches`} />
            <StatTile label="Tournaments" value={96} hint="All-time" />
          </div>
        </div>
      </header>

      <section className="container-x section">
        <Reveal>
          <SectionHead
            kicker="Open polls"
            title="Live voting"
            copy="Results lock the moment you vote. Execs can reset or extend a poll from the console."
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

      <section className="container-x section pt-0" id="bracket">
        <Reveal>
          <SectionHead
            kicker="Vault Cup 2026"
            title="The bracket"
            copy="Quarterfinals are live. Once a match closes, the exec team advances the winner."
            action={<Link href="/admin" className="btn btn-ghost !text-[11px]">Exec controls →</Link>}
          />
        </Reveal>
        <Reveal>
          <div className="card p-4 md:p-6">
            <div className="mb-4 flex flex-wrap items-center gap-2">
              <span className="chip !border-ember/40 !bg-ember/10 !text-[#ffb9a8]">
                <span className="ticker-dot h-1.5 w-1.5 rounded-full bg-ember" /> Round of 16
              </span>
              <span className="chip">Best of one</span>
              <span className="chip">Public votes</span>
              <span className="ml-auto font-mono text-[9px] uppercase tracking-widest text-mist">
                {bracketVotes.toLocaleString()} votes cast
              </span>
            </div>
            <Bracket />
            <p className="mt-4 text-center font-mono text-[9px] uppercase tracking-[0.16em] text-mist/70">
              Tap a fighter to vote · winner advances automatically
            </p>
          </div>
        </Reveal>
      </section>

      <section className="relative border-y border-white/8 bg-black/25" id="hall">
        <div className="orb right-10 top-10 h-52 w-52 bg-flare/15" />
        <div className="container-x section relative">
          <Reveal>
            <SectionHead
              kicker="Hall of Fame"
              title="Past winners"
              copy="Champions, runner-ups and the receipts. This wall only grows."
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

          <Reveal>
            <div className="mt-6 overflow-hidden rounded-2xl border border-white/10">
              <table className="w-full text-left">
                <thead className="bg-white/[0.04]">
                  <tr className="font-mono text-[8px] uppercase tracking-[0.18em] text-mist">
                    <th className="px-4 py-3">Year</th>
                    <th className="px-4 py-3">Champion</th>
                    <th className="hidden px-4 py-3 sm:table-cell">Runner-up</th>
                    <th className="px-4 py-3">Event</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-white/8">
                  {state.hall.map((entry) => (
                    <tr key={entry.id} className="text-[12px] transition hover:bg-white/[0.03]">
                      <td className="px-4 py-3 font-mono text-[10px] text-mist">{entry.year}</td>
                      <td className="px-4 py-3 font-semibold text-cream">{entry.champion}</td>
                      <td className="hidden px-4 py-3 text-mist sm:table-cell">{entry.runnerUp}</td>
                      <td className="px-4 py-3 text-[11px] text-mist">{entry.event}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </Reveal>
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
