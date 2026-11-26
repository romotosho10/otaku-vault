"use client";

import { useState } from "react";
import { formatDate, formatTime, useVault } from "@/lib/store";
import type { EventItem } from "@/lib/types";
import { ProgressBar } from "./ui";

export function RsvpForm({ event }: { event: EventItem }) {
  const { rsvp, rsvpCount } = useVault();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [guests, setGuests] = useState(1);
  const [done, setDone] = useState(false);
  const count = rsvpCount(event.id);
  const pct = Math.min(100, Math.round((count / Math.max(event.capacity, 1)) * 100));

  const submit = (submitEvent: React.FormEvent) => {
    submitEvent.preventDefault();
    if (rsvp(event.id, name, email, guests)) {
      setDone(true);
      setName("");
      setEmail("");
      setGuests(1);
    }
  };

  return (
    <div className="card overflow-hidden">
      <div className="relative h-40 overflow-hidden md:h-48">
        {event.poster.startsWith("/") ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={event.poster} alt="" className="h-full w-full object-cover" />
        ) : (
          <div className="h-full w-full" style={{ background: event.poster }} />
        )}
        <div className="absolute inset-0 bg-gradient-to-t from-coal via-coal/40 to-transparent" />
        <div className="absolute bottom-4 left-4 right-4 flex flex-wrap items-center gap-2">
          {event.tags.map((tag) => (
            <span key={tag} className="chip !border-white/25 !bg-black/40 !text-cream">{tag}</span>
          ))}
        </div>
      </div>

      <div className="p-5 md:p-6">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <h3 className="text-xl font-extrabold leading-tight md:text-2xl">{event.title}</h3>
            <p className="mt-1 text-xs text-mist">
              {formatDate(event.date, { weekday: "short" })} · {formatTime(event.date)} · {event.venue}, {event.city}
            </p>
          </div>
          <span className="chip !border-ember/30 !bg-ember/10 !text-[#ffb9a8]">
            {event.rsvps > 150 ? "Filling fast" : "RSVP open"}
          </span>
        </div>

        <p className="mt-3 text-xs leading-relaxed text-mist">{event.blurb}</p>

        <div className="mt-5 grid grid-cols-3 gap-3 rounded-xl border border-white/10 bg-black/25 p-3">
          <div>
            <p className="font-mono text-[8px] uppercase tracking-widest text-mist">Attending</p>
            <p className="mt-1 text-lg font-extrabold tabular-nums">{count.toLocaleString()}</p>
          </div>
          <div>
            <p className="font-mono text-[8px] uppercase tracking-widest text-mist">Capacity</p>
            <p className="mt-1 text-lg font-extrabold tabular-nums">{event.capacity}</p>
          </div>
          <div>
            <p className="font-mono text-[8px] uppercase tracking-widest text-mist">Seats left</p>
            <p className="mt-1 text-lg font-extrabold tabular-nums text-flare">
              {Math.max(0, event.capacity - count)}
            </p>
          </div>
        </div>
        <div className="mt-3">
          <ProgressBar value={count} max={event.capacity} />
          <p className="mt-1.5 text-right font-mono text-[9px] uppercase tracking-widest text-mist">{pct}% full</p>
        </div>

        {done ? (
          <div className="mt-4 rounded-xl border border-emerald-400/30 bg-emerald-400/[0.07] p-4 text-center">
            <p className="text-sm font-bold text-[#a9f5cf]">You are on the list ✓</p>
            <p className="mt-1 text-[11px] leading-relaxed text-mist">
              Your pass is #{(count + 1).toLocaleString()}. A QR code and reminder will be sent to your email.
            </p>
            <button onClick={() => setDone(false)} className="mt-3 font-mono text-[9px] uppercase tracking-widest text-cream underline decoration-white/30">
              RSVP another guest
            </button>
          </div>
        ) : (
          <form onSubmit={submit} className="mt-4 space-y-3">
            <div className="grid gap-3 sm:grid-cols-2">
              <div>
                <label className="label" htmlFor={`rsvp-name-${event.id}`}>Full name</label>
                <input
                  id={`rsvp-name-${event.id}`}
                  className="input !py-2.5 !text-xs"
                  value={name}
                  onChange={(inputEvent) => setName(inputEvent.target.value)}
                  placeholder="Your name"
                  required
                />
              </div>
              <div>
                <label className="label" htmlFor={`rsvp-email-${event.id}`}>Email</label>
                <input
                  id={`rsvp-email-${event.id}`}
                  type="email"
                  className="input !py-2.5 !text-xs"
                  value={email}
                  onChange={(inputEvent) => setEmail(inputEvent.target.value)}
                  placeholder="you@email.com"
                  required
                />
              </div>
            </div>
            <div className="flex items-end gap-3">
              <div className="w-28">
                <label className="label" htmlFor={`rsvp-guests-${event.id}`}>Guests</label>
                <select
                  id={`rsvp-guests-${event.id}`}
                  className="input !py-2.5 !text-xs"
                  value={guests}
                  onChange={(inputEvent) => setGuests(Number(inputEvent.target.value))}
                >
                  {[1, 2, 3, 4, 5].map((value) => (
                    <option key={value} value={value} className="bg-coal">{value}</option>
                  ))}
                </select>
              </div>
              <button type="submit" className="btn btn-primary flex-1 !py-2.5 !text-xs">
                Reserve my seat
              </button>
            </div>
            <p className="text-center text-[10px] text-mist/60">Free for vault members. One RSVP per email.</p>
          </form>
        )}
      </div>
    </div>
  );
}
