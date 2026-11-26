"use client";

import { useState } from "react";
import Link from "next/link";
import { Reveal, SectionHead } from "@/components/ui";
import { useVault } from "@/lib/store";

const categories = ["All", "Anime", "Manga", "Manhwa", "Movies", "Games", "Comics"] as const;

export default function FictionPage() {
  const { state, toast } = useVault();
  const [category, setCategory] = useState<(typeof categories)[number]>("All");
  const [recType, setRecType] = useState("All");

  const groups = state.fandoms.filter((group) => category === "All" || group.category === category);
  const recTypes = ["All", ...Array.from(new Set(state.recs.map((rec) => rec.type)))];
  const recs = state.recs.filter((rec) => recType === "All" || rec.type === recType);

  return (
    <>
      <header className="relative overflow-hidden border-b border-white/8">
        <div className="orb right-0 top-0 h-64 w-64 bg-sakura/20" />
        <div className="container-x relative py-12 md:py-16">
          <span className="kicker">Fiction hub</span>
          <h1 className="display mt-3 max-w-3xl text-4xl md:text-6xl">
            Every universe, <span className="text-gradient">separate room.</span>
          </h1>
          <p className="mt-4 max-w-xl text-sm leading-relaxed text-mist">
            Anime, manga and manhwa, movies, games and comics. Pick a fandom group, follow its
            threads, and let the recommendations desk do the rest.
          </p>
          <div className="mt-6 flex flex-wrap gap-4 font-mono text-[9px] uppercase tracking-[0.18em] text-mist">
            <span>{state.fandoms.length} fandom groups</span>
            <span>· {state.fandoms.reduce((sum, group) => sum + group.members, 0).toLocaleString()} combined members</span>
            <span>· {state.recs.length} recs</span>
          </div>
        </div>
      </header>

      <section className="container-x section">
        <Reveal>
          <SectionHead kicker="Fandom groups" title="Join a room" copy="Groups are moderated by fandom leads. Spoiler rules are pinned in every room." />
        </Reveal>

        <Reveal>
          <div className="no-scrollbar -mx-4 mb-5 flex gap-2 overflow-x-auto px-4 md:mx-0 md:px-0">
            {categories.map((item) => (
              <button
                key={item}
                onClick={() => setCategory(item)}
                className={`shrink-0 rounded-full border px-3.5 py-1.5 font-mono text-[9px] uppercase tracking-[0.14em] transition ${
                  category === item
                    ? "border-sakura/60 bg-sakura/15 text-cream"
                    : "border-white/12 text-mist hover:border-white/25 hover:text-cream"
                }`}
              >
                {item}
              </button>
            ))}
          </div>
        </Reveal>

        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {groups.map((group, index) => (
            <Reveal key={group.id} delay={index * 50}>
              <div className="card card-hover group flex h-full flex-col p-4">
                <div className="flex items-center justify-between">
                  <span className="font-mono text-[8px] uppercase tracking-[0.18em]" style={{ color: group.accent }}>
                    {group.category}
                  </span>
                  <span className="h-2 w-2 rounded-full" style={{ background: group.accent }} />
                </div>
                <h3 className="mt-2 text-sm font-extrabold">{group.name}</h3>
                <p className="mt-1.5 flex-1 text-[11px] leading-relaxed text-mist">{group.blurb}</p>
                <div className="mt-3 flex items-center justify-between font-mono text-[8px] uppercase tracking-widest text-mist">
                  <span>{group.members.toLocaleString()} members</span>
                  <span>{group.threads} threads</span>
                </div>
                <button
                  onClick={() => toast(`Joined ${group.name}. Threads are now in your feed.`)}
                  className="btn btn-ghost mt-3 w-full !py-2 !text-[10px] group-hover:border-sakura/50"
                >
                  Join group
                </button>
              </div>
            </Reveal>
          ))}
        </div>
      </section>

      <section className="relative border-y border-white/8 bg-black/25" id="recs">
        <div className="container-x section">
          <Reveal>
            <SectionHead
              kicker="Recommendations"
              title="The rec desk"
              copy="Hand-picked by the exec team. Ratings are out of 10 and completely subjective."
              action={
                <div className="flex flex-wrap gap-2">
                  {recTypes.map((type) => (
                    <button
                      key={type}
                      onClick={() => setRecType(type)}
                      className={`rounded-full border px-3 py-1.5 font-mono text-[8px] uppercase tracking-[0.14em] transition ${
                        recType === type
                          ? "border-flare/60 bg-flare/15 text-cream"
                          : "border-white/12 text-mist hover:text-cream"
                      }`}
                    >
                      {type}
                    </button>
                  ))}
                </div>
              }
            />
          </Reveal>

          <div className="grid gap-3 md:grid-cols-2">
            {recs.map((rec, index) => (
              <Reveal key={rec.id} delay={index * 50}>
                <div className="card card-hover flex h-full gap-4 p-4">
                  <div className="grid h-16 w-16 shrink-0 place-items-center rounded-xl border border-flare/25 bg-flare/[0.08]">
                    <span className="font-mono text-sm font-bold text-flare">{rec.rating}</span>
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="flex items-start justify-between gap-2">
                      <p className="truncate text-sm font-extrabold">{rec.title}</p>
                      <span className="chip !text-[8px]">{rec.type}</span>
                    </div>
                    <p className="mt-0.5 font-mono text-[8px] uppercase tracking-[0.16em] text-mist">
                      {rec.fandom} · rec by {rec.by}
                    </p>
                    <p className="mt-2 text-[11px] leading-relaxed text-mist">{rec.note}</p>
                  </div>
                </div>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      <section className="container-x section">
        <div className="grid gap-4 md:grid-cols-[1.2fr_0.8fr]">
          <Reveal>
            <div className="card p-6">
              <span className="kicker">Reading rooms</span>
              <h2 className="display mt-2 text-2xl md:text-3xl">How the hub works</h2>
              <div className="mt-4 grid gap-4 sm:grid-cols-2">
                {[
                  { title: "One room per fandom", body: "Each group has its own thread list, spoiler policy and fandom lead." },
                  { title: "Spoiler tags enforced", body: "Manga and anime threads are split so you can read at your own pace." },
                  { title: "Member-only comments", body: "Sign in once and your comments carry your leaderboard handle." },
                  { title: "Monthly rec drop", body: "The rec desk refreshes on the first Friday of every month." },
                ].map((item) => (
                  <div key={item.title}>
                    <p className="text-[12px] font-bold">{item.title}</p>
                    <p className="mt-1 text-[11px] leading-relaxed text-mist">{item.body}</p>
                  </div>
                ))}
              </div>
            </div>
          </Reveal>
          <Reveal delay={80}>
            <div className="card flex h-full flex-col justify-between p-6">
              <div>
                <p className="label-mono">Missing a fandom?</p>
                <p className="mt-2 text-lg font-extrabold">Request a room</p>
                <p className="mt-1 text-[11px] leading-relaxed text-mist">
                  Executive approval needs 25 member signatures. Drop the request in the Discord
                  suggestions channel and an exec will pick it up.
                </p>
              </div>
              <a href="https://discord.gg/otaku-vault" target="_blank" rel="noreferrer" className="btn btn-primary mt-4 w-full">
                Open Discord
              </a>
            </div>
          </Reveal>
        </div>
      </section>

      <section className="container-x pb-8">
        <div className="flex flex-col items-start justify-between gap-4 rounded-2xl border border-white/12 bg-white/[0.03] p-5 md:flex-row md:items-center md:p-7">
          <div>
            <p className="label-mono">For fandom leads</p>
            <p className="mt-1 text-lg font-extrabold">Publish recs and room updates.</p>
            <p className="mt-1 text-xs text-mist">The exec console handles fandom content, challenge answers and event copy.</p>
          </div>
          <Link href="/admin" className="btn btn-ghost">Open console</Link>
        </div>
      </section>
    </>
  );
}
