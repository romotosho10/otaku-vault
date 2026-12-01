"use client";

import type { EventItem, Ticket } from "@/lib/types";
import { formatDate, formatTime, formatWeekday } from "@/lib/store";
import { partners } from "@/lib/site";
import { BrandLogo } from "./logo";

/** Deterministic block pattern so every ticket code draws its own mark. */
function codeGrid(seed: string) {
  const cells: number[] = [];
  let hash = 0;
  for (let i = 0; i < seed.length; i += 1) hash = (hash * 31 + seed.charCodeAt(i)) >>> 0;
  for (let i = 0; i < 121; i += 1) {
    hash = (hash * 1664525 + 1013904223) >>> 0;
    cells.push((hash >>> 20) & 1);
  }
  return cells;
}

export function VirtualTicket({ ticket, event }: { ticket: Ticket; event?: EventItem }) {
  const cells = codeGrid(ticket.code);

  return (
    <div className="on-dark overflow-hidden rounded-2xl border border-white/15 bg-[#0b0b12]">
      <div className="flex items-center justify-between gap-3 border-b border-white/10 bg-gradient-to-r from-ember/20 via-transparent to-flare/10 px-5 py-4">
        <div className="flex items-center gap-3">
          <BrandLogo className="h-11 w-11" />
          <div>
            <p className="text-[11px] font-extrabold uppercase tracking-[0.28em] text-cream">
              Otaku<span className="text-ember">_</span>Vault
            </p>
            <p className="font-mono text-[8px] uppercase tracking-[0.2em] text-mist">Admit one pass</p>
          </div>
        </div>
        <span
          className={`rounded-full border px-2.5 py-1 font-mono text-[8px] uppercase tracking-[0.16em] ${
            ticket.status === "confirmed"
              ? "border-emerald-300/40 bg-emerald-400/10 text-emerald-200"
              : "border-flare/40 bg-flare/10 text-flare"
          }`}
        >
          {ticket.status === "confirmed" ? "Confirmed" : "Awaiting transfer"}
        </span>
      </div>

      <div className="grid gap-5 p-5 sm:grid-cols-[1fr_auto]">
        <div className="min-w-0">
          <p className="font-mono text-[8px] uppercase tracking-[0.22em] text-flare">
            {event ? formatWeekday(event.date) : "Screening"}
            {event ? ` ${formatDate(event.date)} · ${formatTime(event.date)}` : ""}
          </p>
          <h4 className="mt-1.5 text-lg font-extrabold leading-tight">
            {event?.title ?? "Otaku Vault screening"}
          </h4>
          <p className="mt-1 text-[11px] text-mist">
            {event ? `${event.venue}, ${event.city}` : "Benin City"}
          </p>

          <dl className="mt-4 grid grid-cols-2 gap-3 text-[11px]">
            <div>
              <dt className="font-mono text-[8px] uppercase tracking-[0.18em] text-mist">Holder</dt>
              <dd className="mt-0.5 truncate font-semibold text-cream">{ticket.name}</dd>
            </div>
            <div>
              <dt className="font-mono text-[8px] uppercase tracking-[0.18em] text-mist">Seats</dt>
              <dd className="mt-0.5 font-semibold text-cream">{ticket.quantity}</dd>
            </div>
            <div>
              <dt className="font-mono text-[8px] uppercase tracking-[0.18em] text-mist">Paid</dt>
              <dd className="mt-0.5 font-semibold text-cream">
                ₦{ticket.amount.toLocaleString("en-NG")}
              </dd>
            </div>
            <div>
              <dt className="font-mono text-[8px] uppercase tracking-[0.18em] text-mist">Reference</dt>
              <dd className="mt-0.5 font-mono text-[11px] font-semibold text-flare">{ticket.reference}</dd>
            </div>
          </dl>
        </div>

        <div className="flex flex-col items-center justify-center gap-2 border-t border-dashed border-white/15 pt-4 sm:border-l sm:border-t-0 sm:pl-5 sm:pt-0">
          <div className="grid grid-cols-11 gap-[2px] rounded-lg bg-white p-2">
            {cells.map((cell, index) => (
              <span
                key={index}
                className={`h-[5px] w-[5px] rounded-[1px] ${cell ? "bg-[#0b0b12]" : "bg-white"}`}
              />
            ))}
          </div>
          <p className="font-mono text-[9px] tracking-[0.18em] text-cream">{ticket.code}</p>
          <p className="max-w-[110px] text-center font-mono text-[7px] uppercase leading-relaxed tracking-[0.14em] text-mist">
            Show this at the door
          </p>
        </div>
      </div>

      <div className="flex items-center justify-between gap-3 border-t border-white/10 px-5 py-3">
        <div className="flex items-center gap-2">
          {partners.map((partner) => (
            <span
              key={partner.name}
              title={`${partner.name} · ${partner.role}`}
              className={`grid h-8 place-items-center overflow-hidden rounded-md ${
                partner.wide ? "w-14 px-1.5" : "w-8"
              } ${partner.plate === "dark" ? "border border-white/20 bg-[#0b0b12]" : "bg-white"}`}
            >
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={partner.logo}
                alt={partner.name}
                className={partner.wide ? "h-3.5 w-auto" : "h-full w-full object-contain p-[3px]"}
              />
            </span>
          ))}
        </div>
        <p className="text-right font-mono text-[8px] uppercase tracking-[0.16em] text-mist">
          Otaku Vault &times; Filmhouse
        </p>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-2 border-t border-white/10 px-5 py-3">
        <p className="font-mono text-[8px] uppercase tracking-[0.18em] text-mist">
          Sent to {ticket.email}
        </p>
        <p className="font-mono text-[8px] uppercase tracking-[0.18em] text-mist/70">
          Otaku Vault · Benin City, Edo
        </p>
      </div>
    </div>
  );
}
