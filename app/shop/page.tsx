"use client";

import { useState } from "react";
import Link from "next/link";
import { Countdown } from "@/components/countdown";
import { VaultMark } from "@/components/logo";
import { Reveal, SectionHead } from "@/components/ui";
import { site } from "@/lib/site";
import { useVault } from "@/lib/store";

export default function ShopPage() {
  const { state, subscribe } = useVault();
  const [email, setEmail] = useState("");
  const drop = state.drops[0];

  const submit = (event: React.FormEvent) => {
    event.preventDefault();
    if (subscribe(email)) setEmail("");
  };

  return (
    <>
      <section className="relative overflow-hidden border-b border-white/8">
        <div className="container-x relative grid gap-10 py-14 md:py-20 lg:grid-cols-[1.1fr_0.9fr] lg:items-center">
          <div>
            <span className="kicker">The vault market</span>
            <h1 className="display mt-3 text-4xl leading-[0.92] md:text-6xl">
              Not open yet.
              <br />
              <span className="text-gradient">Worth the wait.</span>
            </h1>
            <p className="mt-4 max-w-lg text-sm leading-relaxed text-mist">
              Hoodies, tees, prints and the Doomsday capsule. Designed in Benin, made in small runs,
              never restocked. The market opens right after the screening.
            </p>

            <div className="mt-7 flex flex-wrap items-end gap-6">
              <div>
                <p className="font-mono text-[8px] uppercase tracking-[0.2em] text-mist">Opens in</p>
                <div className="mt-2">
                  <Countdown target={drop.ends} />
                </div>
              </div>
              <div>
                <p className="font-mono text-[8px] uppercase tracking-[0.2em] text-mist">First drop</p>
                <p className="mt-2 text-lg font-extrabold">{drop.pieces} pieces</p>
              </div>
            </div>

            <form onSubmit={submit} className="mt-7 flex max-w-md flex-col gap-2 sm:flex-row">
              <input
                type="email"
                required
                value={email}
                onChange={(event) => setEmail(event.target.value)}
                placeholder="you@email.com"
                aria-label="Email for the drop alert"
                className="input"
              />
              <button type="submit" className="btn btn-primary shrink-0">
                Get the drop alert
              </button>
            </form>
            <p className="mt-2 text-[10px] text-mist/70">
              Members get the link 12 hours early. No spam, one email per drop.
            </p>
          </div>

          <Reveal>
            <div className="relative mx-auto w-full max-w-sm">
              <div className="brand-halo absolute -inset-6 rounded-[2.5rem] border border-white/10" />
              <div className="relative overflow-hidden rounded-3xl border border-white/12 bg-[#0b0b12] p-8 text-center">
                <div className="absolute inset-0 animate-spinSlow bg-[conic-gradient(from_0deg,transparent_25%,rgba(255,77,46,0.35)_50%,transparent_72%)]" />
                <div className="relative rounded-2xl border border-white/10 bg-[#08080e] px-6 py-10">
                  <span className="mx-auto grid h-16 w-16 place-items-center rounded-2xl border border-flare/30 bg-flare/[0.08]">
                    <VaultMark className="h-9 w-9 animate-pulseGlow text-flare" />
                  </span>
                  <p className="mt-5 font-mono text-[9px] uppercase tracking-[0.3em] text-flare">
                    Coming soon
                  </p>
                  <p className="mt-2 text-2xl font-extrabold leading-tight">
                    The merch market
                    <br />
                    opens after Doomsday
                  </p>
                  <p className="mt-3 text-[11px] leading-relaxed text-mist">
                    Six numbered pieces in the first drop. Priced in Naira, pickup in Benin City.
                  </p>
                </div>
              </div>
            </div>
          </Reveal>
        </div>
      </section>

      <section className="container-x section">
        <Reveal>
          <SectionHead
            kicker="In the cutting room"
            title="What the drop looks like"
            copy="Locked previews. Full photos and prices go live on launch day."
          />
        </Reveal>
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {[
            { name: "Vault Core Hoodie", kind: "Heavyweight fleece", tone: "linear-gradient(155deg,#141420,#2a2a44 60%,#ff4d2e)" },
            { name: "Doomsday Tee", kind: "Screening drop", tone: "linear-gradient(155deg,#1a0d0d,#5c1313 60%,#ffb347)" },
            { name: "JARTS Print Series", kind: "Numbered prints", tone: "linear-gradient(155deg,#0f1c12,#2f6b34 60%,#a4d65e)" },
            { name: "Vault Pin Set", kind: "Enamel, four pieces", tone: "linear-gradient(155deg,#1b1330,#4c2f8a 60%,#a06bff)" },
          ].map((item, index) => (
            <Reveal key={item.name} delay={index * 60}>
              <div className="group relative aspect-[4/5] overflow-hidden rounded-2xl border border-white/10">
                <div className="absolute inset-0 opacity-70 blur-sm" style={{ background: item.tone }} />
                <div className="absolute inset-0 grid place-items-center">
                  <VaultMark className="h-16 w-16 text-white/25" />
                </div>
                <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/30 to-transparent" />
                <span className="absolute left-3 top-3 rounded-full border border-white/25 bg-black/50 px-2.5 py-1 font-mono text-[8px] uppercase tracking-[0.16em] text-white/70">
                  Locked
                </span>
                <div className="absolute inset-x-0 bottom-0 p-4">
                  <p className="text-sm font-bold text-white">{item.name}</p>
                  <p className="font-mono text-[8px] uppercase tracking-[0.16em] text-white/55">{item.kind}</p>
                </div>
              </div>
            </Reveal>
          ))}
        </div>
      </section>

      <section className="container-x pb-12">
        <div className="flex flex-col items-start justify-between gap-4 rounded-2xl border border-white/12 bg-white/[0.03] p-5 md:flex-row md:items-center md:p-7">
          <div>
            <p className="label-mono">While you wait</p>
            <p className="mt-1 text-lg font-extrabold">The Doomsday screening is booking now.</p>
            <p className="mt-1 text-xs text-mist">₦7,000 a seat. Filmhouse Benin, 18 December.</p>
          </div>
          <div className="flex flex-wrap gap-2">
            <Link href="/events#book" className="btn btn-primary">
              Book a seat
            </Link>
            <Link href="/feed" className="btn btn-ghost">
              Read the feed
            </Link>
          </div>
        </div>
        <p className="mt-4 text-center font-mono text-[9px] uppercase tracking-[0.18em] text-mist">
          Pickup in Benin City · Nationwide delivery at launch · {site.state}
        </p>
      </section>
    </>
  );
}
