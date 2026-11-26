"use client";

import { formatDate, useVault } from "@/lib/store";
import type { Poll } from "@/lib/types";
import { ProgressBar } from "./ui";

export function PollCard({ poll, index = 0 }: { poll: Poll; index?: number }) {
  const { state, votePoll } = useVault();
  const voted = state.votedPolls.includes(poll.id);
  const total = poll.options.reduce((sum, option) => sum + option.votes, 0);
  const leader = Math.max(...poll.options.map((option) => option.votes));
  const accents = ["#ff4d2e", "#a06bff", "#ffb347"];

  return (
    <article className="card overflow-hidden p-5 md:p-6">
      <div className="flex items-start justify-between gap-3">
        <div>
          <span className="chip !border-ember/40 !bg-ember/10 !text-[#ffb9a8]">
            <span className="ticker-dot h-1.5 w-1.5 rounded-full bg-ember" /> Live vote
          </span>
          <h3 className="mt-3 text-lg font-bold leading-tight md:text-xl">{poll.title}</h3>
        </div>
        <span className="font-mono text-[9px] uppercase tracking-[0.18em] text-mist">
          {total.toLocaleString()} votes
        </span>
      </div>

      <p className="mt-2 text-[11px] leading-relaxed text-mist">{poll.note}</p>

      <div className="mt-4 space-y-2">
        {poll.options.map((option, optionIndex) => {
          const pct = total ? Math.round((option.votes / total) * 100) : 0;
          const isLeader = option.votes === leader && total > 0;
          return (
            <button
              key={option.id}
              disabled={voted}
              onClick={() => votePoll(poll.id, option.id)}
              className={`group relative w-full overflow-hidden rounded-xl border px-3 py-3 text-left transition ${
                voted
                  ? "border-white/10 bg-white/[0.03]"
                  : "border-white/12 bg-white/[0.02] hover:border-ember/60 hover:bg-ember/[0.07]"
              }`}
            >
              <span
                className="absolute inset-y-0 left-0 opacity-25 transition-all duration-700"
                style={{
                  width: voted ? `${pct}%` : "0%",
                  background: `linear-gradient(90deg, ${accents[optionIndex % accents.length]}cc, transparent)`,
                }}
              />
              <span className="relative flex items-center justify-between gap-3">
                <span className="flex items-center gap-2 text-[13px] font-semibold">
                  {voted && isLeader && <span className="text-flare">♛</span>}
                  {option.label}
                </span>
                {voted ? (
                  <span className="font-mono text-[10px] tabular-nums text-cream">{pct}%</span>
                ) : (
                  <span className="font-mono text-[9px] uppercase tracking-widest text-mist opacity-0 transition group-hover:opacity-100">
                    Vote →
                  </span>
                )}
              </span>
            </button>
          );
        })}
      </div>

      <div className="mt-3 flex items-center justify-between font-mono text-[9px] uppercase tracking-[0.16em] text-mist/70">
        <span>{voted ? "Your vote is locked" : "Tap an option to vote"}</span>
        <span>Closes {formatDate(poll.closes)}</span>
      </div>
      {voted && <ProgressBar value={leader} max={Math.max(total, 1)} accent={accents[index % accents.length]} />}
    </article>
  );
}
