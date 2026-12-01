"use client";

import { useEffect, useState } from "react";
import { useVault } from "@/lib/store";
import { isChallengeDay } from "@/lib/schedule";

export function ChallengeCard() {
  const { state, guessChallenge } = useVault();
  const { challenge } = state;
  const [answer, setAnswer] = useState("");
  const [revealed, setRevealed] = useState(false);
  const [open, setOpen] = useState(false);
  const guessed = state.challengeGuess;

  /* Read the weekday after mount so the server and browser agree on the markup. */
  useEffect(() => {
    setOpen(isChallengeDay());
  }, []);

  const submit = (event: React.FormEvent) => {
    event.preventDefault();
    if (!answer.trim()) return;
    setRevealed(true);
    guessChallenge(answer);
  };

  if (!open) {
    return (
      <div className="card relative overflow-hidden p-6 md:p-8">
        <div className="orb -right-12 -top-12 h-36 w-36 bg-flare/15" />
        <span className="kicker">Friday challenge</span>
        <h3 className="display relative mt-2 text-2xl md:text-3xl">The vault opens on Friday.</h3>
        <p className="relative mt-2 max-w-md text-xs leading-relaxed text-mist">
          Guess The Character runs on Fridays only. The clues, the mystery art and the XP drop when
          the challenge unlocks — come back Friday.
        </p>
      </div>
    );
  }

  return (
    <div className="card overflow-hidden">
      <div className="grid md:grid-cols-[0.9fr_1.1fr]">
        <div className="relative min-h-[220px] overflow-hidden">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={challenge.image}
            alt="Mystery character artwork"
            className={`h-full w-full object-cover transition-all duration-1000 ${
              guessed || revealed ? "blur-0 scale-100" : "scale-110 blur-2xl brightness-50"
            }`}
          />
          <div className="absolute inset-0 bg-gradient-to-t from-coal via-transparent to-transparent" />
          <div className="absolute left-4 top-4 flex flex-col gap-1.5">
            <span className="chip !border-flare/40 !bg-black/50 !text-flare">{challenge.week}</span>
            <span className="chip !border-white/20 !bg-black/50">{challenge.entries} entries</span>
          </div>
          {(guessed || revealed) && (
            <p className="absolute bottom-4 left-4 right-4 font-mono text-[10px] uppercase tracking-[0.2em] text-cream">
              Answer · <span className="text-flare">{challenge.answer}</span>
            </p>
          )}
        </div>

        <div className="p-5 md:p-6">
          <span className="kicker">Friday challenge</span>
          <h3 className="display mt-2 text-2xl md:text-3xl">{challenge.title.split("—")[0]}</h3>
          <p className="mt-1 text-xs text-mist">Guess The Character · one attempt per week</p>

          <ul className="mt-4 space-y-2">
            {challenge.clues.map((clue, index) => (
              <li key={clue} className="flex gap-2.5 text-[12px] leading-relaxed text-mist">
                <span className="mt-0.5 font-mono text-[9px] text-ember">0{index + 1}</span>
                {clue}
              </li>
            ))}
          </ul>

          {guessed ? (
            <div className="mt-5 rounded-xl border border-white/10 bg-black/30 p-3">
              <p className="font-mono text-[9px] uppercase tracking-widest text-mist">Your guess</p>
              <p className="mt-1 text-sm font-bold">{guessed}</p>
              <button
                onClick={() => setRevealed(true)}
                className="mt-2 font-mono text-[9px] uppercase tracking-widest text-flare"
              >
                {guessed.toLowerCase() === challenge.answer.toLowerCase() ? "You got it ✓" : "Reveal answer"}
              </button>
            </div>
          ) : (
            <form onSubmit={submit} className="mt-5 flex gap-2">
              <input
                className="input !py-2.5 !text-xs"
                placeholder="Who is it?"
                value={answer}
                onChange={(event) => setAnswer(event.target.value)}
                aria-label="Your guess"
              />
              <button type="submit" className="btn btn-primary !py-2.5 !text-[11px]">Guess</button>
            </form>
          )}

          <p className="mt-3 font-mono text-[8px] uppercase tracking-[0.16em] text-mist/60">
            Prize · {challenge.reward}
          </p>
        </div>
      </div>
    </div>
  );
}
