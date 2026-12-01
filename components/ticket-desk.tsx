"use client";

import { useEffect, useMemo, useState } from "react";
import { useVault } from "@/lib/store";
import { site, ticketDesk } from "@/lib/site";
import type { EventItem, Ticket } from "@/lib/types";
import { BrandLogo } from "./logo";
import { VirtualTicket } from "./virtual-ticket";

type Step = "seats" | "details" | "pay" | "pass";

const steps: { id: Step; label: string; index: string }[] = [
  { id: "seats", label: "Seats", index: "01" },
  { id: "details", label: "Your details", index: "02" },
  { id: "pay", label: "Bank transfer", index: "03" },
  { id: "pass", label: "Your ticket", index: "04" },
];

export function TicketDesk({ event }: { event: EventItem }) {
  const { bookTicket, syncTicket, confirmTicket, rsvpCount } = useVault();
  const [step, setStep] = useState<Step>("seats");
  const [quantity, setQuantity] = useState(1);
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [agree, setAgree] = useState(false);
  const [ticket, setTicket] = useState<Ticket | null>(null);
  const [copied, setCopied] = useState<string | null>(null);
  const [checkoutUrl, setCheckoutUrl] = useState<string | null>(null);
  const [payNote, setPayNote] = useState<string | null>(null);

  const price = event.ticketPrice ?? ticketDesk.price;
  const total = price * quantity;
  const booked = rsvpCount(event.id);
  const left = Math.max(0, event.capacity - booked);
  const activeStep = steps.findIndex((item) => item.id === step);

  const mailto = useMemo(() => {
    if (!ticket) return "#";
    const body = [
      `Otaku Vault — ${event.title}`,
      `Date: ${new Date(event.date).toLocaleString("en-GB")}`,
      `Venue: ${event.venue}, ${event.city}`,
      `Holder: ${ticket.name}`,
      `Seats: ${ticket.quantity}`,
      `Amount: ₦${ticket.amount.toLocaleString("en-NG")}`,
      `Reference: ${ticket.reference}`,
      `Ticket code: ${ticket.code}`,
      "",
      "Show this email at the door.",
    ].join("\n");
    return `mailto:${ticket.email}?subject=${encodeURIComponent(
      `Your Otaku Vault ticket · ${ticket.code}`,
    )}&body=${encodeURIComponent(body)}`;
  }, [event, ticket]);

  const copy = async (value: string, key: string) => {
    try {
      await navigator.clipboard.writeText(value);
      setCopied(key);
      window.setTimeout(() => setCopied(null), 1800);
    } catch {
      setCopied(null);
    }
  };

  const submitDetails = async (formEvent: React.FormEvent) => {
    formEvent.preventDefault();
    if (!agree) return;
    const created = bookTicket({ eventId: event.id, name, email, phone, quantity });
    if (!created) return;
    setTicket(created);
    setCheckoutUrl(null);
    setPayNote(null);
    setStep("pay");

    try {
      const response = await fetch("/api/orders", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ eventId: event.id, name, email, phone, quantity }),
      });
      const data = (await response.json()) as {
        checkoutUrl?: string;
        error?: string;
        reference?: string;
        code?: string;
      };
      if (response.ok && data.checkoutUrl) {
        setCheckoutUrl(data.checkoutUrl);
        // The server minted the reference Monnify knows about, so adopt it.
        if (data.reference && data.code) {
          syncTicket(created.id, { reference: data.reference, code: data.code });
          setTicket({ ...created, reference: data.reference, code: data.code });
        }
      } else {
        setPayNote(data.error ?? "Online checkout is unavailable right now.");
      }
    } catch {
      setPayNote("Online checkout is unavailable right now. Use the transfer details below.");
    }
  };

  // While checkout is open, poll the order so the pass confirms on its own.
  useEffect(() => {
    if (step !== "pay" || !ticket) return;
    const reference = ticket.reference;
    const ticketId = ticket.id;

    const timer = window.setInterval(async () => {
      try {
        const response = await fetch(`/api/orders/${encodeURIComponent(reference)}`);
        if (!response.ok) return;
        const data = (await response.json()) as { status?: string };
        if (data.status === "paid") {
          confirmTicket(ticketId);
          setTicket((current) => (current ? { ...current, status: "confirmed" } : current));
          setStep("pass");
        }
      } catch {
        // Keep polling; the webhook may land first.
      }
    }, 5000);

    return () => window.clearInterval(timer);
  }, [step, ticket, confirmTicket]);

  const markPaid = () => {
    if (!ticket) return;
    confirmTicket(ticket.id);
    setTicket({ ...ticket, status: "confirmed" });
    setStep("pass");
  };

  return (
    <div className="card overflow-hidden">
      <div className="flex items-center justify-between gap-3 border-b border-white/8 px-5 py-4">
        <div>
          <p className="font-mono text-[8px] uppercase tracking-[0.24em] text-flare">Ticket desk</p>
          <p className="mt-1 text-sm font-bold">₦{price.toLocaleString("en-NG")} per seat</p>
        </div>
        <div className="text-right">
          <p className="font-mono text-[8px] uppercase tracking-[0.18em] text-mist">Screening</p>
          <p className="text-xs font-extrabold text-cream">IMAX · 18 Dec</p>
        </div>
      </div>

      <ol className="grid grid-cols-4 border-b border-white/8">
        {steps.map((item, index) => {
          const done = index < activeStep;
          const current = index === activeStep;
          return (
            <li
              key={item.id}
              className={`flex flex-col gap-1 px-3 py-2.5 ${
                current ? "bg-ember/[0.08]" : ""
              }`}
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
              One ticket per seat. Cosplay is allowed; outside food is not. Doors open 30 minutes
              before the screening.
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
                  onClick={() => setQuantity((value) => Math.min(Math.min(10, left), value + 1))}
                  aria-label="One seat more"
                  className="grid h-10 w-10 place-items-center rounded-full border border-white/15 text-lg text-cream transition hover:border-ember/60"
                >
                  +
                </button>
              </div>
            </div>

            <div className="mt-4 flex items-center justify-between text-sm">
              <span className="text-mist">Total</span>
              <span className="text-xl font-extrabold text-cream">₦{total.toLocaleString("en-NG")}</span>
            </div>

            <button
              type="button"
              onClick={() => setStep("details")}
              disabled={left === 0}
              className="btn btn-primary mt-5 w-full disabled:opacity-40"
            >
              {left === 0 ? "Sold out" : "Continue"}
            </button>
          </div>
        )}

        {step === "details" && (
          <form onSubmit={submitDetails} className="space-y-3">
            <h3 className="text-xl font-extrabold">Who is the ticket for?</h3>
            <p className="-mt-1 text-xs text-mist">
              Your ticket goes to this email, so use one you check.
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
                Email
              </label>
              <input
                id="ticket-email"
                type="email"
                className="input"
                value={email}
                onChange={(inputEvent) => setEmail(inputEvent.target.value)}
                placeholder="you@email.com"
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
              <p className="mt-1 text-[10px] text-mist/70">
                Used only if the screening changes at short notice.
              </p>
            </div>
            <label className="flex items-start gap-2.5 rounded-xl border border-white/10 bg-black/20 p-3 text-[11px] leading-relaxed text-mist">
              <input
                type="checkbox"
                checked={agree}
                onChange={(inputEvent) => setAgree(inputEvent.target.checked)}
                className="mt-0.5 h-4 w-4 accent-[#ff4d2e]"
                required
              />
              I understand the seat is held for {ticketDesk.paymentWindow} and the ticket is
              confirmed once the transfer lands.
            </label>
            <div className="flex gap-2">
              <button type="button" onClick={() => setStep("seats")} className="btn btn-ghost flex-1">
                Back
              </button>
              <button type="submit" disabled={!agree} className="btn btn-primary flex-1 disabled:opacity-40">
                Reserve · ₦{total.toLocaleString("en-NG")}
              </button>
            </div>
          </form>
        )}

        {step === "pay" && ticket && (
          <div>
            <h3 className="text-xl font-extrabold">Pay ₦{ticket.amount.toLocaleString("en-NG")}</h3>
            <p className="mt-1 text-xs leading-relaxed text-mist">
              Seats are held for {ticketDesk.paymentWindow}. Reference{" "}
              <span className="font-mono text-flare">{ticket.reference}</span> keeps the payment tied
              to this ticket.
            </p>

            {checkoutUrl ? (
              <div className="mt-4 rounded-xl border border-emerald-300/30 bg-emerald-400/[0.07] p-4">
                <p className="font-mono text-[9px] uppercase tracking-[0.18em] text-emerald-200">
                  Secure checkout open
                </p>
                <a href={checkoutUrl} className="btn btn-primary mt-2 w-full">
                  Pay ₦{ticket.amount.toLocaleString("en-NG")} with Monnify
                </a>
                <p className="mt-2 text-[10px] leading-relaxed text-mist">
                  Card or bank transfer on Monnify&apos;s page. This desk updates itself the moment
                  the payment clears, so you can close the checkout tab and come back.
                </p>
                <button
                  type="button"
                  onClick={() => setCheckoutUrl(null)}
                  className="mt-2 font-mono text-[9px] uppercase tracking-widest text-mist underline decoration-white/25 hover:text-cream"
                >
                  Pay by transfer instead
                </button>
              </div>
            ) : (
              <>
            <dl className="mt-4 divide-y divide-white/8 rounded-xl border border-white/10 bg-black/25">
              {[
                { label: "Bank", value: ticketDesk.bank.bankName },
                { label: "Account name", value: ticketDesk.bank.accountName },
                { label: "Account number", value: ticketDesk.bank.accountNumber, copyKey: "account" },
                { label: "Amount", value: `₦${ticket.amount.toLocaleString("en-NG")}` },
                { label: "Reference", value: ticket.reference, copyKey: "reference" },
              ].map((row) => (
                <div key={row.label} className="flex items-center justify-between gap-3 px-4 py-3">
                  <dt className="font-mono text-[8px] uppercase tracking-[0.18em] text-mist">{row.label}</dt>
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

            <div className="mt-3 rounded-xl border border-flare/30 bg-flare/[0.08] p-3 text-[10px] leading-relaxed text-mist">
              Execs: confirm the receiving account before launch. It lives in{" "}
              <span className="font-mono text-flare">lib/site.ts</span>. Until then this desk shows a
              placeholder number.
            </div>

            <div className="mt-4 flex flex-col gap-2 sm:flex-row">
              <button type="button" onClick={markPaid} className="btn btn-primary flex-1">
                I have sent the transfer
              </button>
              <button type="button" onClick={() => setStep("pass")} className="btn btn-ghost">
                Skip for now
              </button>
            </div>
            <p className="mt-2 text-center text-[10px] text-mist/70">
              A transfer takes a moment to clear. The exec team confirms it and your pass becomes
              valid.
            </p>
              </>
            )}

            {payNote && (
              <p className="mt-3 rounded-xl border border-flare/25 bg-flare/[0.06] px-3 py-2 text-[10px] leading-relaxed text-mist">
                {payNote}
              </p>
            )}
          </div>
        )}

        {step === "pass" && ticket && (
          <div className="space-y-4">
            <div className="flex items-start gap-3">
              <BrandLogo className="mt-0.5 h-8 w-8 shrink-0" />
              <div>
                <h3 className="text-lg font-extrabold">
                  {ticket.status === "confirmed" ? "You are in." : "Seat held."}
                </h3>
                <p className="text-[11px] leading-relaxed text-mist">
                  {ticket.status === "confirmed"
                    ? `Ticket ${ticket.code} is confirmed and booked to ${ticket.email}.`
                    : `Finish the transfer with reference ${ticket.reference} to confirm.`}
                </p>
              </div>
            </div>

            <VirtualTicket ticket={ticket} event={event} />

            <div className="grid gap-2 sm:grid-cols-3">
              <a href={mailto} className="btn btn-primary !py-2.5 !text-[11px]">
                Email my pass
              </a>
              <button
                type="button"
                onClick={() => window.print()}
                className="btn btn-ghost !py-2.5 !text-[11px]"
              >
                Print / save PDF
              </button>
              <a
                href={site.whatsapp}
                target="_blank"
                rel="noreferrer"
                className="btn btn-whatsapp !py-2.5 !text-[11px]"
              >
                Ask an exec
              </a>
            </div>

            <p className="text-center text-[10px] leading-relaxed text-mist/70">
              Keep the code. Door checks are manual, and the exec team can look you up by reference.
            </p>

            <button
              type="button"
              onClick={() => {
                setStep("seats");
                setTicket(null);
                setName("");
                setEmail("");
                setPhone("");
                setAgree(false);
                setQuantity(1);
              }}
              className="w-full font-mono text-[9px] uppercase tracking-widest text-mist underline decoration-white/25 hover:text-cream"
            >
              Book another seat
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
