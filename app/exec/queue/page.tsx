"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";

/**
 * The transfer confirmation portal.
 *
 * Everything here is server-checked: the queue will not load without an exec
 * session, and approve/reject/check-in reject anonymous callers outright.
 */

type Claim = {
  senderName: string;
  note?: string;
  receipt?: string;
  claimedAt: string;
  ip: string;
};

type Booking = {
  reference: string;
  ticketNo: number | null;
  ticketId: string | null;
  name: string;
  email: string;
  phone: string;
  quantity: number;
  amount: number;
  status: string;
  seatLabel: string;
  createdAt: string;
  expiresAt: string;
  claim?: Claim;
  approvedBy?: string;
  approvedAt?: string;
  rejectedBy?: string;
  rejectedAt?: string;
  rejectionReason?: string;
  checkedInAt?: string;
  emailId?: string;
};

type QueuePayload = {
  email: string;
  storage: "supabase" | "file";
  push: { configured: boolean };
  pending: Booking[];
  recent: Booking[];
  stats: {
    seatsLeft: number;
    pendingCount: number;
    confirmedSeats: number;
    checkedIn: number;
    revenue: number;
  };
};

const money = (amount: number) => `₦${amount.toLocaleString("en-NG")}`;

function clock(iso?: string) {
  if (!iso) return "—";
  return new Date(iso).toLocaleTimeString("en-GB", {
    hour: "2-digit",
    minute: "2-digit",
    timeZone: "Africa/Lagos",
  });
}

function ago(iso?: string) {
  if (!iso) return "—";
  const seconds = Math.max(0, Math.round((Date.now() - Date.parse(iso)) / 1000));
  if (seconds < 60) return `${seconds}s ago`;
  const minutes = Math.round(seconds / 60);
  if (minutes < 60) return `${minutes}m ago`;
  const hours = Math.round(minutes / 60);
  if (hours < 24) return `${hours}h ago`;
  return `${Math.round(hours / 24)}d ago`;
}

function urlBase64ToUint8Array(base64: string): Uint8Array {
  const padded = (base64 + "=".repeat((4 - (base64.length % 4)) % 4))
    .replace(/-/g, "+")
    .replace(/_/g, "/");
  const raw = window.atob(padded);
  const output = new Uint8Array(raw.length);
  for (let i = 0; i < raw.length; i += 1) output[i] = raw.charCodeAt(i);
  return output;
}

export default function ExecQueuePage() {
  const router = useRouter();
  const [data, setData] = useState<QueuePayload | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState<string | null>(null);
  const [note, setNote] = useState<string | null>(null);
  const [pushOn, setPushOn] = useState(false);
  const [pushNote, setPushNote] = useState<string | null>(null);
  const [code, setCode] = useState("");
  const [scan, setScan] = useState<{ ok: boolean; message: string } | null>(null);
  const [focus, setFocus] = useState<string | null>(null);
  const focused = useRef<string | null>(null);

  const load = useCallback(async () => {
    try {
      const response = await fetch("/api/exec/queue", { cache: "no-store" });
      if (response.status === 401) {
        router.replace("/exec/login");
        return;
      }
      if (!response.ok) {
        setError("Could not load the queue.");
        return;
      }
      const payload = (await response.json()) as QueuePayload;
      setData(payload);
      setError(null);
      if (focused.current) {
        const card = document.getElementById(`claim-${focused.current}`);
        card?.scrollIntoView({ behavior: "smooth", block: "center" });
        focused.current = null;
      }
    } catch {
      setError("Could not reach the desk.");
    }
  }, [router]);

  useEffect(() => {
    const ref = new URLSearchParams(window.location.search).get("ref");
    if (ref) {
      focused.current = ref.toUpperCase();
      setFocus(ref.toUpperCase());
      window.setTimeout(() => setFocus(null), 6000);
    }
    load();
    const timer = window.setInterval(load, 15_000);
    return () => window.clearInterval(timer);
  }, [load]);

  useEffect(() => {
    if (typeof navigator === "undefined" || !("serviceWorker" in navigator)) return;
    navigator.serviceWorker
      .getRegistration("/sw.js")
      .then(async (registration) => {
        const subscription = await registration?.pushManager.getSubscription();
        setPushOn(Boolean(subscription));
      })
      .catch(() => null);
  }, []);

  const enablePush = async () => {
    setPushNote(null);
    if (!("serviceWorker" in navigator) || !("PushManager" in window)) {
      setPushNote(
        "This browser cannot show push alerts. On iPhone, tap Share → Add to Home Screen, then open the app from that icon.",
      );
      return;
    }
    try {
      const registration = await navigator.serviceWorker.register("/sw.js");
      await navigator.serviceWorker.ready;
      const permission = await Notification.requestPermission();
      if (permission !== "granted") {
        setPushNote("Notifications are blocked for this site. Allow them in browser settings.");
        return;
      }
      const keyResponse = await fetch("/api/exec/push", { cache: "no-store" });
      const keyData = (await keyResponse.json()) as { key?: string; configured?: boolean };
      if (!keyData.configured || !keyData.key) {
        setPushNote("Push keys are not set on the server yet (VAPID_PUBLIC_KEY / VAPID_PRIVATE_KEY).");
        return;
      }
      const subscription = await registration.pushManager.subscribe({
        userVisibleOnly: true,
        applicationServerKey: urlBase64ToUint8Array(keyData.key) as unknown as BufferSource,
      });
      const saved = await fetch("/api/exec/push", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ subscription: subscription.toJSON() }),
      });
      if (!saved.ok) {
        setPushNote("Could not save this device.");
        return;
      }
      setPushOn(true);
      setPushNote("Phone alerts are on for this device.");
    } catch {
      setPushNote("Could not enable alerts on this device.");
    }
  };

  const emailAgain = async (booking: Booking) => {
    setBusy(booking.reference);
    setNote(null);
    try {
      const response = await fetch("/api/exec/resend", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ reference: booking.reference }),
      });
      const result = (await response.json()) as { error?: string; sentTo?: string };
      setNote(
        response.ok
          ? `${booking.reference} · ticket emailed again to ${result.sentTo ?? booking.email}.`
          : (result.error ?? "Could not send that mail."),
      );
      await load();
    } catch {
      setNote("Could not reach the server.");
    } finally {
      setBusy(null);
    }
  };

  const approve = async (booking: Booking) => {
    setBusy(booking.reference);
    setNote(null);
    try {
      const response = await fetch("/api/exec/approve", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ reference: booking.reference }),
      });
      const result = (await response.json()) as {
        error?: string;
        already?: boolean;
        ticketLabel?: string;
        ticketId?: string;
        emailed?: boolean;
        sentTo?: string;
      };
      if (!response.ok) {
        setNote(result.error ?? "Could not approve that claim.");
        return;
      }
      setNote(
        result.already
          ? `${booking.reference} was already approved. No second ticket was issued.`
          : `${booking.reference} approved · ${result.ticketLabel} · ${
              result.emailed
                ? `ticket emailed to ${result.sentTo ?? booking.email}`
                : "email not configured — download and share the ticket"
            }.`,
      );
      await load();
    } catch {
      setNote("Could not reach the server.");
    } finally {
      setBusy(null);
    }
  };

  const reject = async (booking: Booking) => {
    const reason = window.prompt(
      `Reject ${booking.reference}? Add a short reason for the buyer:`,
      "Transfer not found",
    );
    if (reason === null) return;
    setBusy(booking.reference);
    setNote(null);
    try {
      const response = await fetch("/api/exec/reject", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ reference: booking.reference, reason }),
      });
      const result = (await response.json()) as { error?: string };
      if (!response.ok) {
        setNote(result.error ?? "Could not reject that claim.");
        return;
      }
      setNote(`${booking.reference} rejected.`);
      await load();
    } catch {
      setNote("Could not reach the server.");
    } finally {
      setBusy(null);
    }
  };

  const checkIn = async (formEvent: React.FormEvent) => {
    formEvent.preventDefault();
    setScan(null);
    try {
      const response = await fetch("/api/exec/checkin", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ code }),
      });
      const result = (await response.json()) as {
        error?: string;
        name?: string;
        seats?: number;
        ticketNo?: string;
        checkedInAt?: string;
      };
      if (!response.ok) {
        setScan({ ok: false, message: result.error ?? "Ticket refused." });
        return;
      }
      setScan({
        ok: true,
        message: `${result.ticketNo} · ${result.name} · ${result.seats} seat(s) admitted at ${clock(result.checkedInAt)}.`,
      });
      setCode("");
      await load();
    } catch {
      setScan({ ok: false, message: "Could not reach the server." });
    }
  };

  const signOut = async () => {
    await fetch("/api/exec/login", { method: "DELETE" });
    router.replace("/exec/login");
  };

  if (!data) {
    return (
      <section className="container-x py-20 text-center">
        <p className="font-mono text-[10px] uppercase tracking-[0.24em] text-mist">
          {error ?? "Opening the confirmation queue…"}
        </p>
        {error && (
          <Link href="/exec/login" className="btn btn-primary mt-4">
            Sign in
          </Link>
        )}
      </section>
    );
  }

  return (
    <section className="container-x py-8 md:py-12">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <p className="font-mono text-[9px] uppercase tracking-[0.24em] text-flare">
            Transfer confirmation portal
          </p>
          <h1 className="display mt-2 text-3xl md:text-4xl">Approval queue</h1>
          <p className="mt-2 text-xs text-mist">
            Signed in as <span className="text-cream">{data.email}</span> · every decision is logged
            against this address.
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <button onClick={enablePush} className={`btn !py-2 !text-[10px] ${pushOn ? "btn-ghost" : "btn-primary"}`}>
            {pushOn ? "Alerts already on" : "Enable phone alerts"}
          </button>
          <Link href="/admin" className="btn btn-ghost !py-2 !text-[10px]">
            Site console
          </Link>
          <button onClick={signOut} className="btn btn-ghost !py-2 !text-[10px]">
            Sign out
          </button>
        </div>
      </div>

      {pushNote && (
        <p className="mt-3 rounded-xl border border-flare/25 bg-flare/[0.06] px-4 py-2 text-[11px] text-mist">
          {pushNote}
        </p>
      )}

      {data.storage === "file" && (
        <p className="mt-3 rounded-xl border border-amber-300/30 bg-amber-300/[0.07] px-4 py-3 text-[11px] leading-relaxed text-amber-100/85">
          Storage is local (no SUPABASE_URL / SUPABASE_SERVICE_ROLE_KEY on this deployment). Bookings
          live in a file on this machine and will not survive a redeploy. Add the Supabase keys
          before taking real money — see DEPLOY.md.
        </p>
      )}

      {note && (
        <p className="mt-3 rounded-xl border border-emerald-300/25 bg-emerald-400/[0.07] px-4 py-2 text-[11px] text-emerald-100">
          {note}
        </p>
      )}

      <div className="mt-5 grid grid-cols-2 gap-3 md:grid-cols-5">
        <Metric label="Claims waiting" value={String(data.stats.pendingCount)} />
        <Metric label="Seats sold" value={String(data.stats.confirmedSeats)} />
        <Metric label="Checked in" value={String(data.stats.checkedIn)} />
        <Metric label="Seats left" value={String(data.stats.seatsLeft)} />
        <Metric label="Collected" value={money(data.stats.revenue)} />
      </div>

      <div className="mt-6 space-y-3">
        {data.pending.length === 0 && (
          <div className="card p-6 text-center">
            <p className="text-sm font-bold">No claims waiting.</p>
            <p className="mt-1 text-[11px] text-mist">
              New transfers appear here the moment a buyer taps “I have sent the transfer”, and every
              subscribed exec phone gets a lock-screen alert.
            </p>
          </div>
        )}

        {data.pending.map((booking) => (
          <div
            key={booking.reference}
            id={`claim-${booking.reference}`}
            className={`card p-5 ${focus === booking.reference ? "ring-2 ring-flare/60" : ""}`}
          >
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div>
                <p className="font-mono text-[9px] uppercase tracking-[0.2em] text-mist">
                  {ago(booking.claim?.claimedAt ?? booking.createdAt)}
                  {booking.expiresAt && Date.parse(booking.expiresAt) < Date.now()
                    ? " · lock lapsed, inside grace window"
                    : ""}
                </p>
                <p className="mt-1 text-2xl font-extrabold text-flare">{booking.reference}</p>
                <p className="mt-0.5 text-sm font-bold">
                  {money(booking.amount)} · {booking.quantity} seat
                  {booking.quantity > 1 ? "s" : ""} · {booking.seatLabel}
                </p>
              </div>
              <div className="text-right">
                <p className="font-mono text-[8px] uppercase tracking-[0.18em] text-mist">Sender name</p>
                <p className="text-sm font-bold">{booking.claim?.senderName ?? "—"}</p>
                <p className="font-mono text-[9px] text-mist">
                  expected exactly {money(booking.amount)}
                </p>
              </div>
            </div>

            <dl className="mt-4 grid gap-3 rounded-xl border border-white/10 bg-black/25 p-4 text-[11px] sm:grid-cols-3">
              <div>
                <dt className="font-mono text-[8px] uppercase tracking-[0.18em] text-mist">Holder</dt>
                <dd className="mt-0.5 truncate font-semibold text-cream">{booking.name}</dd>
              </div>
              <div>
                <dt className="font-mono text-[8px] uppercase tracking-[0.18em] text-mist">Gmail</dt>
                <dd className="mt-0.5 truncate font-semibold text-cream">{booking.email}</dd>
              </div>
              <div>
                <dt className="font-mono text-[8px] uppercase tracking-[0.18em] text-mist">WhatsApp</dt>
                <dd className="mt-0.5 font-semibold text-cream">{booking.phone}</dd>
              </div>
            </dl>

            {booking.claim?.note && (
              <p className="mt-2 text-[11px] text-mist">Note: {booking.claim.note}</p>
            )}

            {booking.claim?.receipt && (
              <a href={booking.claim.receipt} target="_blank" rel="noreferrer" className="mt-3 block">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={booking.claim.receipt}
                  alt={`Receipt for ${booking.reference}`}
                  className="max-h-56 w-auto rounded-lg border border-white/15"
                />
              </a>
            )}

            <div className="mt-4 flex flex-wrap gap-2">
              <button
                onClick={() => approve(booking)}
                disabled={busy === booking.reference}
                className="btn btn-primary !py-2.5 !text-[11px] disabled:opacity-50"
              >
                {busy === booking.reference ? "Working…" : "Approve & send ticket"}
              </button>
              <button
                onClick={() => reject(booking)}
                disabled={busy === booking.reference}
                className="btn btn-ghost !py-2.5 !text-[11px] !text-ember disabled:opacity-50"
              >
                Reject
              </button>
            </div>
          </div>
        ))}
      </div>

      <div className="mt-8 grid gap-4 md:grid-cols-[1.1fr_0.9fr]">
        <form onSubmit={checkIn} className="card p-5">
          <p className="label-mono">Door check-in</p>
          <p className="mt-1 text-[11px] leading-relaxed text-mist">
            Scan the QR into this field or type the ticket ID. First scan admits the seat; a second
            scan is refused.
          </p>
          <div className="mt-3 flex gap-2">
            <input
              className="input"
              value={code}
              onChange={(event) => setCode(event.target.value)}
              placeholder="TKT-OV-8841-X9"
              aria-label="Ticket code"
            />
            <button type="submit" className="btn btn-primary shrink-0 !py-2 !text-[11px]">
              Check in
            </button>
          </div>
          {scan && (
            <p
              className={`mt-3 rounded-lg px-3 py-2 text-[11px] ${
                scan.ok
                  ? "border border-emerald-300/30 bg-emerald-400/[0.08] text-emerald-100"
                  : "border border-flare/30 bg-flare/[0.08] text-flare"
              }`}
            >
              {scan.ok ? "Admitted · " : "Refused · "}
              {scan.message}
            </p>
          )}
        </form>

        <div className="card p-5">
          <p className="label-mono">Recently handled</p>
          <div className="mt-3 max-h-72 space-y-2 overflow-y-auto pr-1">
            {data.recent.length === 0 && (
              <p className="text-[11px] text-mist">Nothing handled yet.</p>
            )}
            {data.recent.map((booking) => (
              <div key={booking.reference} className="rounded-lg border border-white/8 px-3 py-2">
                <div className="flex items-center justify-between gap-2">
                  <span className="font-mono text-[10px] text-cream">{booking.reference}</span>
                  <span className="font-mono text-[9px] uppercase tracking-widest text-mist">
                    {booking.status.toLowerCase()}
                  </span>
                </div>
                <p className="mt-0.5 text-[10px] text-mist">
                  {booking.name} · {money(booking.amount)}
                  {booking.ticketNo !== null ? ` · No. ${String(booking.ticketNo).padStart(6, "0")}` : ""}
                </p>
                {booking.approvedBy && (
                  <p className="font-mono text-[8px] uppercase tracking-[0.14em] text-emerald-300/80">
                    Approved by {booking.approvedBy} at {clock(booking.approvedAt)}
                  </p>
                )}
                {(booking.status === "CONFIRMED" || booking.status === "CHECKED_IN") && (
                  <div className="mt-1 flex items-center gap-2">
                    <span className="text-[9px] text-mist">
                      {booking.emailId
                        ? `Ticket emailed to ${booking.email}`
                        : "No ticket email on record"}
                    </span>
                    <button
                      type="button"
                      onClick={() => emailAgain(booking)}
                      disabled={busy === booking.reference}
                      className="ml-auto font-mono text-[9px] uppercase tracking-[0.14em] text-ember underline disabled:opacity-50"
                    >
                      Email again
                    </button>
                  </div>
                )}
                {booking.rejectedBy && (
                  <p className="font-mono text-[8px] uppercase tracking-[0.14em] text-ember/80">
                    Rejected by {booking.rejectedBy} at {clock(booking.rejectedAt)} ·{" "}
                    {booking.rejectionReason}
                  </p>
                )}
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}

function Metric({ label, value }: { label: string; value: string }) {
  return (
    <div className="card p-4">
      <p className="font-mono text-[8px] uppercase tracking-[0.18em] text-mist">{label}</p>
      <p className="mt-1 text-xl font-extrabold tabular-nums text-cream">{value}</p>
    </div>
  );
}
