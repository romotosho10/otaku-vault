"use client";

import { useState } from "react";
import { useVault } from "@/lib/store";

export function NewsletterBand() {
  const { subscribe, state } = useVault();
  const [email, setEmail] = useState("");

  const submit = (event: React.FormEvent) => {
    event.preventDefault();
    if (subscribe(email)) setEmail("");
  };

  return (
    <section className="container-x section">
      <div className="on-dark relative overflow-hidden rounded-3xl border border-white/12 bg-gradient-to-br from-[#1a0d0c] via-[#0c0c14] to-[#150f26] p-6 md:p-12">
        <div className="orb -right-20 -top-24 h-64 w-64 bg-ember/30" />
        <div className="orb -bottom-24 left-1/4 h-56 w-56 bg-sakura/20" />
        <div className="relative grid gap-8 md:grid-cols-[1.2fr_0.8fr] md:items-center">
          <div>
            <span className="kicker">The Friday dispatch</span>
            <h2 className="display mt-3 text-3xl md:text-[2.6rem]">
              Chapter takes, drops and bracket results. <span className="text-gradient">One email.</span>
            </h2>
            <p className="mt-3 max-w-md text-sm leading-relaxed text-mist">
              No spam, no leaks, no 3am pings. Just the week in the vault, every Friday at 6PM WAT.
            </p>
            <div className="mt-4 flex flex-wrap gap-4 font-mono text-[9px] uppercase tracking-[0.18em] text-mist/70">
              <span>{state.newsletter.length + 2400} readers</span>
              <span>· Weekly</span>
              <span>· Unsubscribe anytime</span>
            </div>
          </div>
          <form onSubmit={submit} className="space-y-3">
            <label className="label" htmlFor="newsletter-email">Email address</label>
            <input
              id="newsletter-email"
              type="email"
              required
              value={email}
              onChange={(event) => setEmail(event.target.value)}
              placeholder="you@email.com"
              className="input"
            />
            <button type="submit" className="btn btn-primary w-full">Join the dispatch</button>
            <p className="text-center text-[10px] text-mist/60">By subscribing you agree to the vault code of conduct.</p>
          </form>
        </div>
      </div>
    </section>
  );
}
