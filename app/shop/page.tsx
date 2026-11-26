"use client";

import { useState } from "react";
import Link from "next/link";
import { MerchCard } from "@/components/cards";
import { Countdown } from "@/components/countdown";
import { Reveal, SectionHead, StatTile } from "@/components/ui";
import { formatDate, useVault } from "@/lib/store";

export default function ShopPage() {
  const { state, toast } = useVault();
  const categories = ["All", ...Array.from(new Set(state.merch.map((item) => item.category)))];
  const [category, setCategory] = useState("All");
  const items = state.merch.filter((item) => category === "All" || item.category === category);
  const drop = state.drops[0];
  const secondDrop = state.drops[1];

  return (
    <>
      <header className="relative overflow-hidden border-b border-white/8">
        <div className="orb right-10 top-0 h-64 w-64 bg-sakura/20" />
        <div className="container-x relative py-12 md:py-16">
          <span className="kicker">Shop · Limited drops</span>
          <h1 className="display mt-3 max-w-3xl text-4xl md:text-6xl">
            Small runs. <span className="text-gradient">No restocks.</span>
          </h1>
          <p className="mt-4 max-w-xl text-sm leading-relaxed text-mist">
            Designed in-house by the vault design desk. Every piece is numbered and made in limited
            quantities — when it is gone, it stays gone.
          </p>
          <div className="mt-7 grid max-w-2xl grid-cols-3 gap-3">
            <StatTile label="Pieces" value={state.merch.length} hint="In the vault" />
            <StatTile label="Drops live" value={state.drops.length} hint="This month" />
            <StatTile label="Restocks" value={0} hint="Ever" />
          </div>
        </div>
      </header>

      <section className="container-x section" id="drops">
        <Reveal>
          <SectionHead
            kicker="Limited drops"
            title="Countdown to close"
            copy="Drop alerts go to members 12 hours early. Once the timer hits zero the store closes."
          />
        </Reveal>

        <div className="grid gap-4 md:grid-cols-2">
          {[drop, secondDrop].map((item, index) => (
            <Reveal key={item.id} delay={index * 80}>
              <div className="on-dark relative overflow-hidden rounded-2xl border border-flare/25 bg-gradient-to-br from-flare/[0.1] via-[#0c0c14] to-ember/[0.07] p-5 md:p-6">
                <div className="orb -right-10 -top-10 h-32 w-32 bg-ember/30" />
                <div className="relative">
                  <div className="flex items-center justify-between">
                    <span className="chip !border-ember/40 !bg-black/40 !text-flare">
                      <span className="ticker-dot h-1.5 w-1.5 rounded-full bg-ember" /> Drop {String(index + 1).padStart(2, "0")}
                    </span>
                    <span className="font-mono text-[9px] uppercase tracking-widest text-mist">{item.pieces} pieces</span>
                  </div>
                  <h3 className="mt-3 text-xl font-extrabold">{item.title}</h3>
                  <p className="mt-1 text-xs text-mist">{item.note}</p>
                  <div className="mt-4 flex flex-wrap items-end justify-between gap-3">
                    <div>
                      <p className="font-mono text-[8px] uppercase tracking-widest text-mist">Closes</p>
                      <p className="mt-1 font-mono text-[10px] uppercase tracking-widest text-flare">{formatDate(item.ends)}</p>
                    </div>
                    <Countdown target={item.ends} />
                  </div>
                  <button
                    onClick={() => toast("You are on the drop list. Members get first access.")}
                    className="btn btn-primary mt-4 w-full !py-2.5 !text-[11px]"
                  >
                    Notify me at launch
                  </button>
                </div>
              </div>
            </Reveal>
          ))}
        </div>
      </section>

      <section className="container-x section pt-0">
        <Reveal>
          <SectionHead
            kicker="The shop"
            title="Everything in the vault"
            copy="Prices in Naira. Pickup in Benin City or nationwide delivery at checkout."
          />
        </Reveal>

        <Reveal>
          <div className="no-scrollbar -mx-4 mb-5 flex gap-2 overflow-x-auto px-4 md:mx-0 md:px-0">
            {categories.map((item) => (
              <button
                key={item}
                onClick={() => setCategory(item)}
                className={`shrink-0 rounded-full border px-3.5 py-1.5 font-mono text-[9px] uppercase tracking-[0.14em] transition ${
                  category === item
                    ? "border-ember bg-ember/15 text-cream"
                    : "border-white/12 text-mist hover:border-white/25 hover:text-cream"
                }`}
              >
                {item}
              </button>
            ))}
          </div>
        </Reveal>

        <div className="grid grid-cols-2 gap-3 md:grid-cols-3 md:gap-4 lg:grid-cols-4">
          {items.map((item, index) => (
            <Reveal key={item.id} delay={index * 50}>
              <MerchCard item={item} />
            </Reveal>
          ))}
        </div>

        {items.length === 0 && (
          <p className="rounded-xl border border-dashed border-white/12 p-8 text-center text-sm text-mist">
            Nothing in this category yet. New pieces drop every other Friday.
          </p>
        )}
      </section>

      <section className="container-x section pt-0">
        <div className="grid gap-4 md:grid-cols-3">
          {[
            { title: "Made to order", body: "Drops are produced after the window closes. Allow 10–14 days for delivery." },
            { title: "Benin pickup", body: "Free pickup from the Filmhouse Benin lobby on screening nights." },
            { title: "Member pricing", body: "Vault members get 10% off and early access links by email." },
          ].map((note, index) => (
            <Reveal key={note.title} delay={index * 60}>
              <div className="card h-full p-5">
                <p className="font-mono text-[9px] uppercase tracking-[0.18em] text-flare">0{index + 1}</p>
                <p className="mt-2 text-sm font-bold">{note.title}</p>
                <p className="mt-1 text-[11px] leading-relaxed text-mist">{note.body}</p>
              </div>
            </Reveal>
          ))}
        </div>
      </section>

      <section className="container-x pb-6">
        <div className="flex flex-col items-start justify-between gap-4 rounded-2xl border border-white/12 bg-white/[0.03] p-5 md:flex-row md:items-center md:p-7">
          <div>
            <p className="label-mono">For execs</p>
            <p className="mt-1 text-lg font-extrabold">Upload a new shirt or ad in minutes.</p>
            <p className="mt-1 text-xs text-mist">Add merch, prices and stock from the admin console. Changes appear here instantly.</p>
          </div>
          <Link href="/admin" className="btn btn-ghost">Open merch manager</Link>
        </div>
      </section>
    </>
  );
}
