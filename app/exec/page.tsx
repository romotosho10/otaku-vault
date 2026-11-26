"use client";

import Link from "next/link";
import { Reveal, SectionHead } from "@/components/ui";
import { site } from "@/lib/site";
import { useVault } from "@/lib/store";

export default function ExecPage() {
  const { state } = useVault();

  return (
    <>
      <header className="relative overflow-hidden border-b border-white/8">
        <div className="orb left-1/3 top-0 h-56 w-56 bg-flare/20" />
        <div className="container-x relative py-12 md:py-16">
          <span className="kicker">Exec team</span>
          <h1 className="display mt-3 max-w-3xl text-4xl md:text-6xl">
            Six people. <span className="text-gradient">One vault.</span>
          </h1>
          <p className="mt-4 max-w-xl text-sm leading-relaxed text-mist">
            The exec team runs content, events, partnerships, design, moderation and the tech that
            keeps this thing online. Every one of them can publish and update the site.
          </p>
          <div className="mt-6 flex flex-wrap gap-3">
            <Link href="/admin" className="btn btn-primary">Open exec console</Link>
            <a href={`mailto:${site.email}`} className="btn btn-ghost">{site.email}</a>
          </div>
        </div>
      </header>

      <section className="container-x section">
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {state.execs.map((exec, index) => (
            <Reveal key={exec.id} delay={index * 60}>
              <article className="card card-hover relative h-full overflow-hidden p-5">
                <div
                  className="absolute -right-10 -top-10 h-28 w-28 rounded-full blur-2xl"
                  style={{ background: `${exec.accent}44` }}
                />
                <div className="relative flex items-start justify-between">
                  <span
                    className="grid h-14 w-14 place-items-center rounded-2xl text-base font-extrabold"
                    style={{ background: `linear-gradient(140deg, ${exec.accent}88, rgba(255,255,255,0.05))` }}
                  >
                    {exec.name.split(" ").map((part) => part[0]).join("")}
                  </span>
                  <span className="chip !text-[8px]">Exec</span>
                </div>
                <h2 className="relative mt-4 text-lg font-extrabold leading-tight">{exec.name}</h2>
                <p className="relative font-mono text-[9px] uppercase tracking-[0.16em]" style={{ color: exec.accent }}>
                  {exec.role}
                </p>
                <p className="relative mt-2 text-[12px] leading-relaxed text-mist">{exec.blurb}</p>
                <p className="relative mt-4 font-mono text-[9px] uppercase tracking-widest text-mist/60">{exec.handle}</p>
              </article>
            </Reveal>
          ))}
        </div>
      </section>

      <section className="relative border-y border-white/8 bg-black/25">
        <div className="container-x section">
          <Reveal>
            <SectionHead
              kicker="Admin access"
              title="What execs can do"
              copy="The console is passcode-protected and built for quick updates between episodes."
            />
          </Reveal>
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
            {[
              { title: "Polls & voting", body: "Create polls, reset votes, edit counts, close matches and advance bracket winners." },
              { title: "RSVP counters", body: "Check Doomsday signups, adjust the seat counter and export the guest list as CSV." },
              { title: "Events & archive", body: "Add events, update past attendance numbers and publish recap copy." },
              { title: "Merch & drops", body: "Upload new pieces, set prices, stock and status in seconds." },
              { title: "Newsroom", body: "Publish, delete and manage the daily feed and comments." },
              { title: "Fanart queue", body: "Approve or remove fanart and meme submissions." },
              { title: "Challenge control", body: "Set the answer, update entries and reset the weekly challenge." },
              { title: "Leaderboard", body: "Adjust XP after events or challenge wins." },
            ].map((item, index) => (
              <Reveal key={item.title} delay={index * 40}>
                <div className="card h-full p-4">
                  <p className="text-[12px] font-bold">{item.title}</p>
                  <p className="mt-1 text-[11px] leading-relaxed text-mist">{item.body}</p>
                </div>
              </Reveal>
            ))}
          </div>
          <div className="mt-6 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-ember/25 bg-ember/[0.06] p-5">
            <div>
              <p className="text-sm font-bold">Passcode supplied by the founder.</p>
              <p className="mt-1 text-[11px] text-mist">Default demo passcode: <span className="font-mono text-flare">vault2026</span> — change it in the code before launch.</p>
            </div>
            <Link href="/admin" className="btn btn-primary">Enter console</Link>
          </div>
        </div>
      </section>

      <section className="container-x section">
        <div className="grid gap-4 md:grid-cols-3">
          <div className="card p-5 md:col-span-2">
            <p className="label-mono">Partnerships</p>
            <p className="mt-2 text-lg font-extrabold">Filmhouse, cinemas, brands, studios.</p>
            <p className="mt-1 text-[12px] leading-relaxed text-mist">
              We co-host screenings and build fandom campaigns for anime-adjacent brands. If you
              have a screen, a venue or a product, the events desk will get back within 48 hours.
            </p>
            <div className="mt-4 flex flex-wrap gap-2">
              <a href={`mailto:${site.email}`} className="btn btn-primary !py-2 !text-[11px]">Email the team</a>
              <a href={site.whatsapp} target="_blank" rel="noreferrer" className="btn btn-whatsapp !py-2 !text-[11px]">WhatsApp channel</a>
            </div>
          </div>
          <div className="card p-5">
            <p className="label-mono">Follow</p>
            <div className="mt-3 space-y-2">
              {[
                { label: "Instagram", href: site.instagram },
                { label: "X / Twitter", href: site.x },
                { label: "TikTok", href: site.tiktok },
                { label: "Discord", href: site.discord },
              ].map((item) => (
                <a key={item.label} href={item.href} target="_blank" rel="noreferrer" className="flex items-center justify-between rounded-lg border border-white/8 px-3 py-2 text-[11px] text-mist transition hover:border-white/25 hover:text-cream">
                  {item.label} <span>↗</span>
                </a>
              ))}
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
