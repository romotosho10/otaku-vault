"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { site } from "@/lib/site";

/**
 * Ticket desk recovery. A buyer who closed the tab, cleared their phone, or
 * never saved the email types the reference from their narration plus the
 * address they booked with and gets the same server-rendered ticket back.
 * The reference and email are remembered in this browser so the page opens on
 * their ticket next time.
 */

type Found = {
  reference: string;
  status: string;
  name: string;
  quantity: number;
  amount: number;
  seatLabel: string;
  ticketNo: number | null;
  ticketId: string | null;
  ticketUrl: string | null;
  approvedAt: string | null;
  rejectionReason: string | null;
};

const STORE_KEY = "ov:ticket";

const money = (amount: number) => `₦${amount.toLocaleString("en-NG")}`;

const labels: Record<string, string> = {
  CONFIRMED: "Confirmed",
  CHECKED_IN: "Checked in",
  AWAITING_EXEC_APPROVAL: "Waiting for an exec",
  PENDING_PAYMENT: "Transfer not claimed yet",
  REJECTED: "Rejected",
  EXPIRED: "Seat lock lapsed",
};

export default function TicketsPage() {
  const [reference, setReference] = useState("");
  const [email, setEmail] = useState("");
  const [booking, setBooking] = useState<Found | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  const lookup = useCallback(async (ref: string, mail: string) => {
    setBusy(true);
    setError(null);
    try {
      const response = await fetch("/api/bookings/lookup", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ reference: ref, email: mail }),
        cache: "no-store",
      });
      const data = (await response.json()) as Found & { error?: string };
      if (!response.ok) {
        setBooking(null);
        setError(data.error ?? "Could not find that ticket.");
        return;
      }
      setBooking(data);
      try {
        window.localStorage.setItem(
          STORE_KEY,
          JSON.stringify({ reference: data.reference, email: mail.trim().toLowerCase() }),
        );
      } catch {
        // Private mode: the lookup still works, it just will not be remembered.
      }
    } catch {
      setError("Could not reach the desk. Check your connection and try again.");
    } finally {
      setBusy(false);
    }
  }, []);

  /* Returning buyers land straight on their ticket. */
  useEffect(() => {
    let saved: { reference?: string; email?: string } | null = null;
    try {
      const raw = window.localStorage.getItem(STORE_KEY);
      saved = raw ? (JSON.parse(raw) as { reference?: string; email?: string }) : null;
    } catch {
      saved = null;
    }
    if (!saved?.reference || !saved.email) return;
    setReference(saved.reference);
    setEmail(saved.email);
    void lookup(saved.reference, saved.email);
  }, [lookup]);

  const submit = (formEvent: React.FormEvent) => {
    formEvent.preventDefault();
    void lookup(reference, email);
  };

  const confirmed = booking && (booking.status === "CONFIRMED" || booking.status === "CHECKED_IN");

  return (
    <section className="container-x py-12 md:py-16">
      <div className="mx-auto max-w-3xl">
        <p className="font-mono text-[9px] uppercase tracking-[0.24em] text-flare">Ticket desk</p>
        <h1 className="display mt-3 text-4xl md:text-5xl">Find your ticket.</h1>
        <p className="mt-3 max-w-xl text-sm leading-relaxed text-mist">
          Already paid and confirmed? Enter the booking reference from your bank narration and the
          Gmail address you booked with. Your pass comes back — download it as many times as you
          need before the screening.
        </p>

        <form onSubmit={submit} className="card mt-7 grid gap-3 p-5 sm:grid-cols-[1fr_1.2fr_auto] sm:items-end">
          <div>
            <label className="label" htmlFor="lookup-reference">
              Booking reference
            </label>
            <input
              id="lookup-reference"
              className="input uppercase"
              value={reference}
              onChange={(event) => setReference(event.target.value.toUpperCase())}
              placeholder="OV-492A"
              autoComplete="off"
              required
            />
          </div>
          <div>
            <label className="label" htmlFor="lookup-email">
              Gmail address
            </label>
            <input
              id="lookup-email"
              type="email"
              className="input"
              value={email}
              onChange={(event) => setEmail(event.target.value)}
              placeholder="you@gmail.com"
              autoComplete="email"
              required
            />
          </div>
          <button type="submit" disabled={busy} className="btn btn-primary disabled:opacity-50">
            {busy ? "Looking…" : "Get my ticket"}
          </button>
        </form>

        {error && (
          <p className="mt-4 rounded-xl border border-flare/30 bg-flare/[0.08] px-4 py-3 text-[12px] text-flare">
            {error}{" "}
            <a href={site.whatsappGroup} target="_blank" rel="noreferrer" className="underline">
              Ask an exec in the group
            </a>
            .
          </p>
        )}

        {booking && (
          <div className="card mt-6 overflow-hidden">
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-white/8 px-5 py-4">
              <div>
                <p className="font-mono text-[9px] uppercase tracking-[0.2em] text-mist">Reference</p>
                <p className="mt-1 font-mono text-lg font-bold text-flare">{booking.reference}</p>
              </div>
              <span
                className={`rounded-full border px-3 py-1.5 font-mono text-[9px] uppercase tracking-[0.16em] ${
                  confirmed
                    ? "border-emerald-300/40 bg-emerald-400/10 text-emerald-200"
                    : "border-white/15 bg-white/[0.04] text-mist"
                }`}
              >
                {labels[booking.status] ?? booking.status}
              </span>
            </div>

            <div className="space-y-4 p-5">
              <p className="text-[12px] leading-relaxed text-mist">
                {booking.name} · {booking.quantity} seat{booking.quantity > 1 ? "s" : ""} ·{" "}
                {booking.seatLabel} · {money(booking.amount)}
                {booking.ticketNo !== null ? ` · Ticket No. ${booking.ticketNo}` : ""}
              </p>

              {confirmed && booking.ticketUrl && (
                <>
                  <a href={booking.ticketUrl} target="_blank" rel="noreferrer" className="block">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={booking.ticketUrl}
                      alt={`Otaku Vault ticket ${booking.ticketId ?? ""}`}
                      className="w-full rounded-2xl border border-white/15"
                    />
                  </a>
                  <div className="grid gap-2 sm:grid-cols-2">
                    <a
                      href={`${booking.ticketUrl}?download=1`}
                      className="btn btn-primary !py-2.5 !text-[11px]"
                    >
                      Download ticket
                    </a>
                    <a
                      href={site.whatsappGroup}
                      target="_blank"
                      rel="noreferrer"
                      className="btn btn-whatsapp !py-2.5 !text-[11px]"
                    >
                      Doomsday group
                    </a>
                  </div>
                  <p className="text-center text-[10px] leading-relaxed text-mist/70">
                    Ticket {booking.ticketId} · show the QR at the door. One scan admits one seat.
                  </p>
                </>
              )}

              {booking.status === "AWAITING_EXEC_APPROVAL" && (
                <p className="rounded-xl border border-white/10 bg-black/25 p-4 text-[11px] leading-relaxed text-mist">
                  Your transfer claim is with the exec team. The moment it is approved your ticket is
                  issued and emailed to you — refresh this page to check again.
                </p>
              )}

              {booking.status === "PENDING_PAYMENT" && (
                <p className="rounded-xl border border-white/10 bg-black/25 p-4 text-[11px] leading-relaxed text-mist">
                  This seat is still holding — the transfer has not been logged yet. Open the{" "}
                  <Link href="/events" className="text-flare underline">
                    ticket desk
                  </Link>{" "}
                  and claim your transfer with this reference.
                </p>
              )}

              {(booking.status === "REJECTED" || booking.status === "EXPIRED") && (
                <p className="rounded-xl border border-flare/30 bg-flare/[0.08] p-4 text-[11px] leading-relaxed text-flare">
                  {booking.rejectionReason ??
                    "This booking lapsed and no ticket was issued. An exec can still rescue a late transfer."}{" "}
                  Ask in the{" "}
                  <a href={site.whatsappGroup} target="_blank" rel="noreferrer" className="underline">
                    WhatsApp group
                  </a>
                  .
                </p>
              )}
            </div>
          </div>
        )}

        <div className="mt-8 flex flex-wrap gap-3">
          <Link href="/events" className="btn btn-ghost !py-2.5 !text-[11px]">
            Back to the ticket desk
          </Link>
          <a
            href={site.whatsappGroup}
            target="_blank"
            rel="noreferrer"
            className="btn btn-whatsapp !py-2.5 !text-[11px]"
          >
            Doomsday group
          </a>
        </div>
      </div>
    </section>
  );
}
