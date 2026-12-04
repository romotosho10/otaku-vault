"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { site, ticketDesk } from "@/lib/site";
import type { EventItem } from "@/lib/types";
import { BrandLogo } from "./logo";

/**
 * The buyer's side of the Doomsday protocol:
 *   lock a seat -> read the exact amount + narration -> claim the transfer
 *   -> wait for an exec -> download the server-rendered ticket.
 *
 * Every price, reference and ticket number shown here comes from the server.
 */

type Step = "seats" | "details" | "pay" | "waiting" | "pass";

type BookingState = {
  reference: string;
  status: string;
  quantity: number;
  amount: number;
  name: string;
  expiresAt: string;
  ticketNo: number | null;
  ticketId: string | null;
  ticketUrl: string | null;
  claimedAt: string | null;
  rejectionReason: string | null;
};

const steps: { id: Step; label: string; index: string }[] = [
  { id: "seats", label: "Seats", index: "01" },
  { id: "details", label: "Details", index: "02" },
  { id: "pay", label: "Transfer", index: "03" },
  { id: "waiting", label: "Confirm", index: "04" },
  { id: "pass", label: "Ticket", index: "05" },
];

const money = (amount: number) => `₦${amount.toLocaleString("en-NG")}`;

/** Remembered in this browser so /tickets opens straight on the buyer's pass. */
function rememberTicket(reference: string, email: string) {
  try {
    window.localStorage.setItem("ov:ticket", JSON.stringify({ reference, email: email.trim().toLowerCase() }));
  } catch {
    // Private mode: nothing is stored, the desk still works.
  }
}

export function TicketDesk({ event }: { event: EventItem }) {
  const [step, setStep] = useState<Step>("seats");
  const [quantity, setQuantity] = useState(1);
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [agree, setAgree] = useState(false);
  const [booking, setBooking] = useState<BookingState | null>(null);
  const [claimName, setClaimName] = useState("");
  const [receipt, setReceipt] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [copied, setCopied] = useState<string | null>(null);
  const [left, setLeft] = useState<number | null>(null);
  const [price, setPrice] = useState(ticketDesk.price);
  const [seatsLeft, setSeatsLeft] = useState<number | null>(null);
  const fileRef = useRef<HTMLInputElement | null>(null);

  const total = price * quantity;
  const activeStep = steps.findIndex((item) => item.id === step);

  useEffect(() => {
    let alive = true;
    fetch("/api/bookings")
      .then((response) => (response.ok ? response.json() : null))
      .then((data: { price?: number; seatsLeft?: number } | null) => {
        if (!alive || !data) return;
        if (typeof data.price === "number") setPrice(data.price);
        if (typeof data.seatsLeft === "number") setSeatsLeft(data.seatsLeft);
      })
      .catch(() => null);
    return () => {
      alive = false;
    };
  }, []);

  const secondsLeft = useCallback(() => {
    if (!booking) return null;
    return Math.max(0, Math.round((Date.parse(booking.expiresAt) - Date.now()) / 1000));
  }, [booking]);

  useEffect(() => {
    if (!booking) return;
    const update = () => setLeft(secondsLeft());
    update();
    const timer = window.setInterval(update, 1000);
    return () => window.clearInterval(timer);
  }, [booking, secondsLeft]);

  const apply = useCallback((data: Partial<BookingState>) => {
    setBooking((current) => (current ? { ...current, ...data } : current));
  }, []);

  /* While a claim is open, poll the desk. The exec decision lands here. */
  useEffect(() => {
    if (!booking || (booking.status !== "AWAITING_EXEC_APPROVAL" && booking.status !== "PENDING_PAYMENT")) {
      return;
    }
    const reference = booking.reference;
    const timer = window.setInterval(async () => {
      try {
        const response = await fetch(`/api/bookings/${encodeURIComponent(reference)}`, {
          cache: "no-store",
        });
        if (!response.ok) return;
        const data = (await response.json()) as Partial<BookingState> & { status?: string };
        if (!data.status) return;
        apply(data);
        if (data.status === "CONFIRMED" || data.status === "CHECKED_IN") {
          setStep("pass");
          if (email) rememberTicket(reference, email);
        }
      } catch {
        // Keep waiting; a network blip is not a rejection.
      }
    }, 5000);
    return () => window.clearInterval(timer);
  }, [apply, booking]);

  const copy = async (value: string, key: string) => {
    try {
      await navigator.clipboard.writeText(value);
      setCopied(key);
      window.setTimeout(() => setCopied(null), 1800);
    } catch {
      setCopied(null);
    }
  };

  const reserve = async (formEvent: React.FormEvent) => {
    formEvent.preventDefault();
    if (!agree) return;
    setBusy(true);
    setError(null);
    try {
      const response = await fetch("/api/bookings", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ eventId: event.id, name, email, phone, quantity }),
      });
      const data = (await response.json()) as Record<string, unknown>;
      if (!response.ok) {
        setError(String(data.error ?? "Could not lock that seat."));
        return;
      }
      setBooking({
        reference: String(data.reference),
        status: String(data.status ?? "PENDING_PAYMENT"),
        quantity: Number(data.quantity ?? quantity),
        amount: Number(data.amount ?? total),
        name,
        expiresAt: String(data.expiresAt),
        ticketNo: null,
        ticketId: null,
        ticketUrl: null,
        claimedAt: null,
        rejectionReason: null,
      });
      setClaimName(name);
      rememberTicket(String(data.reference), email);
      if (typeof data.price === "number") setPrice(data.price);
      setStep("pay");
      if (typeof data.seatsLeft === "number") setSeatsLeft(data.seatsLeft);
    } catch {
      setError("Could not reach the ticket desk. Check your connection and try again.");
    } finally {
      setBusy(false);
    }
  };

  const readReceipt = (file: File | undefined) => {
    if (!file) {
      setReceipt(null);
      return;
    }
    if (file.size > 1_300_000) {
      setError("That receipt is too large. A screenshot under 1 MB is plenty.");
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      setError(null);
      setReceipt(typeof reader.result === "string" ? reader.result : null);
    };
    reader.readAsDataURL(file);
  };

  const claim = async () => {
    if (!booking) return;
    setBusy(true);
    setError(null);
    try {
      const response = await fetch(
        `/api/bookings/${encodeURIComponent(booking.reference)}/claim`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ senderName: claimName, receipt: receipt ?? undefined }),
        },
      );
      const data = (await response.json()) as Record<string, unknown>;
      if (!response.ok) {
        setError(String(data.error ?? "Could not log that claim."));
        return;
      }
      apply({ status: String(data.status ?? "AWAITING_EXEC_APPROVAL") });
      setStep("waiting");
    } catch {
      setError("Could not reach the desk. Try again in a moment.");
    } finally {
      setBusy(false);
    }
  };

  const reset = () => {
    setStep("seats");
    setBooking(null);
    setName("");
    setEmail("");
    setPhone("");
    setAgree(false);
    setQuantity(1);
    setClaimName("");
    setReceipt(null);
    setError(null);
  };

  const timerLabel = useMemo(() => {
    if (left === null) return null;
    if (left <= 0) return "lock lapsed";
    const minutes = Math.floor(left / 60);
    const seconds = left % 60;
    return `${minutes}:${String(seconds).padStart(2, "0")}`;
  }, [left]);

  return (
    <div className="card overflow-hidden">
      <div className="flex items-center justify-between gap-3 border-b border-white/8 px-5 py-4">
        <div>
          <p className="font-mono text-[8px] uppercase tracking-[0.24em] text-flare">Ticket desk</p>
          <p className="mt-1 text-sm font-bold">{money(price)} per seat</p>
        </div>
        <div className="text-right">
          <p className="font-mono text-[8px] uppercase tracking-[0.18em] text-mist">Screening</p>
          <p className="text-xs font-extrabold text-cream">
            IMAX · 18 Dec
            {seatsLeft !== null ? ` · ${seatsLeft} left` : ""}
          </p>
        </div>
      </div>

      <ol className="grid grid-cols-5 border-b border-white/8">
        {steps.map((item, index) => {
          const done = index < activeStep;
          const current = index === activeStep;
          return (
            <li
              key={item.id}
              className={`flex flex-col gap-1 px-2 py-2.5 ${current ? "bg-ember/[0.08]" : ""}`}
            >
              <span
                className={`font-mono text-[8px] uppercase tracking-[0.16em] ${
                  current ? "text-flare" : done ? "text-emerald-300/80" : "text-mist/60"
                }`}
              >
                {done ? "done" : item.index}
              </span>
              <span className={`text-[10px] font-semibold ${current ? "text-cream" : "text-mist"}`}>
                {item.label}
              </span>
            </li>
          );
        })}
      </ol>

      <div className="p-5">
        {step === "seats" && (
          <div>
            <h3 className="text-xl font-extrabold">How many seats?</h3>
            <p className="mt-1 text-xs leading-relaxed text-mist">
              One ticket per seat at {money(price)}. A seat is held for{" "}
              {ticketDesk.paymentWindow} while you send the transfer.
            </p>

            <div className="mt-5 flex items-center justify-between rounded-xl border border-white/10 bg-black/25 p-4">
              <div>
                <p className="font-mono text-[8px] uppercase tracking-[0.18em] text-mist">Seats</p>
                <p className="mt-1 text-2xl font-extrabold tabular-nums">{quantity}</p>
              </div>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setQuantity((value) => Math.max(1, value - 1))}
                  aria-label="One seat fewer"
                  className="grid h-10 w-10 place-items-center rounded-full border border-white/15 text-lg text-cream transition hover:border-ember/60"
                >
                  −
                </button>
                <button
                  type="button"
                  onClick={() => setQuantity((value) => Math.min(10, value + 1))}
                  aria-label="One seat more"
                  className="grid h-10 w-10 place-items-center rounded-full border border-white/15 text-lg text-cream transition hover:border-ember/60"
                >
                  +
                </button>
              </div>
            </div>

            <div className="mt-4 flex items-center justify-between text-sm">
              <span className="text-mist">Exact transfer total</span>
              <span className="text-xl font-extrabold text-cream">{money(total)}</span>
            </div>

            <button
              type="button"
              onClick={() => setStep("details")}
              disabled={seatsLeft === 0}
              className="btn btn-primary mt-5 w-full disabled:opacity-40"
            >
              {seatsLeft === 0 ? "Sold out" : "Continue"}
            </button>

            <p className="mt-3 text-center text-[10px] leading-relaxed text-mist/70">
              Already paid?{" "}
              <Link href="/tickets" className="text-flare underline">
                Find and download your ticket
              </Link>{" "}
              with your reference and Gmail address.
            </p>
          </div>
        )}

        {step === "details" && (
          <form onSubmit={reserve} className="space-y-3">
            <h3 className="text-xl font-extrabold">Who is the ticket for?</h3>
            <p className="-mt-1 text-xs text-mist">
              Your ticket is Gmail-ed to this address once an exec clears the transfer.
            </p>
            <div>
              <label className="label" htmlFor="ticket-name">
                Full name
              </label>
              <input
                id="ticket-name"
                className="input"
                value={name}
                onChange={(inputEvent) => setName(inputEvent.target.value)}
                placeholder="Amara Okafor"
                required
              />
            </div>
            <div>
              <label className="label" htmlFor="ticket-email">
                Gmail address
              </label>
              <input
                id="ticket-email"
                type="email"
                className="input"
                value={email}
                onChange={(inputEvent) => setEmail(inputEvent.target.value)}
                placeholder="you@gmail.com"
                required
              />
            </div>
            <div>
              <label className="label" htmlFor="ticket-phone">
                WhatsApp number
              </label>
              <input
                id="ticket-phone"
                type="tel"
                className="input"
                value={phone}
                onChange={(inputEvent) => setPhone(inputEvent.target.value)}
                placeholder="080 0000 0000"
                required
              />
            </div>
            <label className="flex items-start gap-2.5 rounded-xl border border-white/10 bg-black/20 p-3 text-[11px] leading-relaxed text-mist">
              <input
                type="checkbox"
                checked={agree}
                onChange={(inputEvent) => setAgree(inputEvent.target.checked)}
                className="mt-0.5 h-4 w-4 accent-[#ff4d2e]"
                required
              />
              I will transfer exactly {money(total)} within {ticketDesk.paymentWindow} and put the
              booking reference in the narration.
            </label>
            {error && (
              <p className="rounded-lg border border-flare/30 bg-flare/[0.08] px-3 py-2 text-[11px] text-flare">
                {error}
              </p>
            )}
            <div className="flex gap-2">
              <button type="button" onClick={() => setStep("seats")} className="btn btn-ghost flex-1">
                Back
              </button>
              <button type="submit" disabled={!agree || busy} className="btn btn-primary flex-1 disabled:opacity-40">
                {busy ? "Locking seat…" : `Reserve · ${money(total)}`}
              </button>
            </div>
          </form>
        )}

        {step === "pay" && booking && (
          <div>
            <div className="flex items-start justify-between gap-3">
              <div>
                <h3 className="text-xl font-extrabold">Send exactly {money(booking.amount)}</h3>
                <p className="mt-1 text-xs leading-relaxed text-mist">
                  Seat locked for <span className="font-mono text-flare">{timerLabel ?? "20:00"}</span>.
                  Late transfers inside two hours can still be rescued by an exec.
                </p>
              </div>
            </div>

            <dl className="mt-4 divide-y divide-white/8 rounded-xl border border-white/10 bg-black/25">
              {[
                { label: "Bank", value: ticketDesk.bank.bankName },
                { label: "Account name", value: ticketDesk.bank.accountName },
                { label: "Account number", value: ticketDesk.bank.accountNumber, copyKey: "account" },
                { label: "Exact amount", value: money(booking.amount), copyKey: "amount" },
                { label: "Narration", value: booking.reference, copyKey: "reference" },
              ].map((row) => (
                <div key={row.label} className="flex items-center justify-between gap-3 px-4 py-3">
                  <dt className="font-mono text-[8px] uppercase tracking-[0.18em] text-mist">
                    {row.label}
                  </dt>
                  <dd className="flex items-center gap-2 text-right text-[12px] font-semibold text-cream">
                    <span className="truncate">{row.value}</span>
                    {row.copyKey && (
                      <button
                        type="button"
                        onClick={() => copy(row.value, row.copyKey!)}
                        className="shrink-0 font-mono text-[9px] uppercase tracking-widest text-flare hover:underline"
                      >
                        {copied === row.copyKey ? "copied" : "copy"}
                      </button>
                    )}
                  </dd>
                </div>
              ))}
            </dl>

            <p className="mt-3 rounded-xl border border-flare/25 bg-flare/[0.06] px-3 py-2 text-[10px] leading-relaxed text-mist">
              Put <span className="font-mono text-flare">{booking.reference}</span> in your bank
              app&apos;s narration field — the exec team matches on it and on the exact{" "}
              {money(booking.amount)}.
            </p>

            <div className="mt-4 space-y-3">
              <div>
                <label className="label" htmlFor="sender-name">
                  Sender account name
                </label>
                <input
                  id="sender-name"
                  className="input"
                  value={claimName}
                  onChange={(inputEvent) => setClaimName(inputEvent.target.value)}
                  placeholder="The name on the account you sent from"
                  required
                />
              </div>
              <div>
                <label className="label" htmlFor="receipt">
                  Receipt screenshot (optional)
                </label>
                <input
                  id="receipt"
                  ref={fileRef}
                  type="file"
                  accept="image/*"
                  onChange={(inputEvent) => readReceipt(inputEvent.target.files?.[0])}
                  className="w-full text-[11px] text-mist file:mr-3 file:rounded-full file:border-0 file:bg-white/10 file:px-3 file:py-1.5 file:text-[10px] file:font-semibold file:text-cream"
                />
                {receipt && (
                  <button
                    type="button"
                    onClick={() => {
                      setReceipt(null);
                      if (fileRef.current) fileRef.current.value = "";
                    }}
                    className="mt-1 font-mono text-[9px] uppercase tracking-widest text-flare hover:underline"
                  >
                    remove attachment
                  </button>
                )}
              </div>
            </div>

            {error && (
              <p className="mt-3 rounded-lg border border-flare/30 bg-flare/[0.08] px-3 py-2 text-[11px] text-flare">
                {error}
              </p>
            )}

            <button
              type="button"
              onClick={claim}
              disabled={busy || claimName.trim().length < 3}
              className="btn btn-primary mt-4 w-full disabled:opacity-40"
            >
              {busy ? "Logging claim…" : "I have sent the transfer"}
            </button>
            <p className="mt-2 text-center text-[10px] leading-relaxed text-mist/70">
              This pings every exec phone. They check the bank alert and send your ticket.
            </p>
          </div>
        )}

        {step === "waiting" && booking && (
          <div className="space-y-4">
            <div className="flex items-center gap-3">
              <span className="relative flex h-2.5 w-2.5">
                <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-flare/60" />
                <span className="relative inline-flex h-2.5 w-2.5 rounded-full bg-flare" />
              </span>
              <h3 className="text-lg font-extrabold">Claim sent. Waiting for an exec.</h3>
            </div>
            <p className="text-[11px] leading-relaxed text-mist">
              Reference <span className="font-mono text-flare">{booking.reference}</span> ·{" "}
              {money(booking.amount)} · {booking.quantity} seat
              {booking.quantity > 1 ? "s" : ""}. This page updates itself the moment the transfer is
              cleared — no need to refresh.
            </p>

            <div className="rounded-xl border border-white/10 bg-black/25 p-4">
              <p className="font-mono text-[9px] uppercase tracking-[0.18em] text-mist">What happens next</p>
              <ol className="mt-2 space-y-1.5 text-[11px] leading-relaxed text-mist">
                <li>1. An exec checks the bank alert for {money(booking.amount)} and {booking.reference}.</li>
                <li>2. They tap Approve and send ticket.</li>
                <li>3. Your ticket lands here and in your Gmail.</li>
              </ol>
            </div>

            <div className="rounded-xl border border-emerald-300/25 bg-emerald-400/[0.06] p-4">
              <p className="text-[11px] font-semibold text-emerald-100">The exec team has been pinged</p>
              <p className="mt-1 text-[10px] leading-relaxed text-mist">
                Your reference went to the Otaku Vault executive WhatsApp group and to their inbox.
                One of them matches the transfer against the bank alert, approves it, and your ticket
                is issued here and sent to your Gmail. Nothing else is needed from you.
              </p>
            </div>

            <button
              type="button"
              onClick={reset}
              className="w-full font-mono text-[9px] uppercase tracking-widest text-mist underline decoration-white/25 hover:text-cream"
            >
              Book another seat
            </button>
          </div>
        )}

        {step === "pass" && booking && (
          <div className="space-y-4">
            <div className="flex items-start gap-3">
              <BrandLogo className="mt-0.5 h-8 w-8 shrink-0" />
              <div>
                <h3 className="text-lg font-extrabold">You are in.</h3>
                <p className="text-[11px] leading-relaxed text-mist">
                  Ticket No. {booking.ticketNo ?? "—"} · {booking.ticketId}. Booked to {booking.name}.
                  The QR is signed, so one scan admits one seat.
                </p>
              </div>
            </div>

            {booking.ticketUrl ? (
              <a href={booking.ticketUrl} target="_blank" rel="noreferrer" className="block">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={booking.ticketUrl}
                  alt={`Otaku Vault ticket ${booking.ticketId ?? ""}`}
                  className="w-full rounded-2xl border border-white/15"
                />
              </a>
            ) : (
              <p className="rounded-xl border border-white/10 bg-black/25 p-4 text-[11px] text-mist">
                Rendering your ticket…
              </p>
            )}

            <div className="grid gap-2 sm:grid-cols-3">
              {booking.ticketUrl && (
                <a
                  href={`${booking.ticketUrl}?download=1`}
                  className="btn btn-primary !py-2.5 !text-[11px]"
                >
                  Download ticket
                </a>
              )}
              <a
                href={site.whatsappGroup}
                target="_blank"
                rel="noreferrer"
                className="btn btn-whatsapp !py-2.5 !text-[11px]"
              >
                Doomsday group
              </a>
              <button type="button" onClick={reset} className="btn btn-ghost !py-2.5 !text-[11px]">
                Book another
              </button>
            </div>

            <p className="text-center text-[10px] leading-relaxed text-mist/70">
              Keep ticket No. {booking.ticketNo ?? "—"} handy. The exec team can look you up by
              reference {booking.reference}.
            </p>
          </div>
        )}

        {booking?.status === "REJECTED" && step !== "pass" && (
          <p className="mt-3 rounded-lg border border-flare/30 bg-flare/[0.08] px-3 py-2 text-[11px] text-flare">
            {booking.rejectionReason ?? "An exec could not match that transfer."} Ask in the{" "}
            <a className="underline" href={site.whatsappGroup} target="_blank" rel="noreferrer">
              WhatsApp group
            </a>
            .
          </p>
        )}
      </div>
    </div>
  );
}
