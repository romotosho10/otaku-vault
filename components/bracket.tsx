"use client";

import { useVault } from "@/lib/store";
import type { BracketMatch } from "@/lib/types";

const rounds: BracketMatch["round"][] = ["Quarterfinal", "Semifinal", "Final"];

export function Bracket() {
  const { state, voteMatch } = useVault();

  return (
    <div className="scroll-shadow -mx-4 overflow-x-auto px-4 pb-2 no-scrollbar md:mx-0 md:px-0">
      <div className="grid min-w-[720px] grid-cols-3 gap-3 md:min-w-0 md:gap-5">
        {rounds.map((round, roundIndex) => {
          const matches = state.bracket.filter((match) => match.round === round);
          return (
            <div key={round} className="flex flex-col">
              <div className="mb-3 flex items-center justify-between">
                <p className="font-mono text-[9px] uppercase tracking-[0.24em] text-mist">{round}</p>
                <span className="font-mono text-[9px] text-mist/50">{matches.length} {matches.length === 1 ? "match" : "matches"}</span>
              </div>
              <div className={`flex flex-1 flex-col justify-around gap-3 ${roundIndex === 2 ? "md:justify-center" : ""}`}>
                {matches.map((match) => (
                  <Match key={match.id} match={match} />
                ))}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

function Match({ match }: { match: BracketMatch }) {
  const { state, voteMatch } = useVault();
  const voted = state.votedMatches.includes(match.id);
  const total = match.a.votes + match.b.votes;
  const isFinal = match.round === "Final";

  return (
    <div
      className={`rounded-xl border p-2.5 transition ${
        isFinal
          ? "border-flare/35 bg-gradient-to-b from-flare/[0.09] to-transparent"
          : "border-white/10 bg-white/[0.025]"
      }`}
    >
      <div className="mb-1.5 flex items-center justify-between">
        <span className="font-mono text-[8px] uppercase tracking-[0.18em] text-mist/60">{match.label}</span>
        {match.status === "live" ? (
          <span className="flex items-center gap-1 font-mono text-[8px] uppercase tracking-widest text-ember">
            <span className="ticker-dot h-1 w-1 rounded-full bg-ember" /> live
          </span>
        ) : (
          <span className="font-mono text-[8px] uppercase tracking-widest text-mist/60">closed</span>
        )}
      </div>

      {(["a", "b"] as const).map((side) => {
        const team = match[side];
        const isWinner = match.status === "closed" && match.winner === side;
        const pct = total ? Math.round((team.votes / total) * 100) : 0;
        const empty = team.name === "TBD";
        return (
          <button
            key={side}
            disabled={match.status === "closed" || voted || empty}
            onClick={() => voteMatch(match.id, side)}
            className={`group mb-1 flex w-full items-center justify-between gap-2 rounded-lg px-2 py-1.5 text-left transition ${
              isWinner ? "bg-flare/15 ring-1 ring-flare/40" : "hover:bg-white/[0.06]"
            } ${empty ? "opacity-40" : ""} disabled:cursor-default`}
          >
            <span className="flex min-w-0 items-center gap-1.5">
              <span className="w-3 font-mono text-[8px] text-mist/50">{team.seed || "–"}</span>
              <span className={`truncate text-[12px] font-semibold ${isWinner ? "text-flare" : "text-cream"}`}>
                {team.name}
              </span>
            </span>
            <span className="font-mono text-[9px] tabular-nums text-mist">
              {match.status === "closed" ? pct + "%" : team.votes}
            </span>
          </button>
        );
      })}

      <div className="mt-1 flex h-1 overflow-hidden rounded-full bg-white/10">
        <span
          className="h-full transition-all duration-700"
          style={{ width: total ? `${(match.a.votes / total) * 100}%` : "50%", background: "#ff4d2e" }}
        />
        <span className="h-full flex-1 bg-sakura/70" />
      </div>
      {voted && <p className="mt-1.5 text-center font-mono text-[8px] uppercase tracking-widest text-flare/80">Vote counted</p>}
    </div>
  );
}
