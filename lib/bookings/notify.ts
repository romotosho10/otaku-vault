import { doomsday } from "@/lib/event";
import { siteOrigin, ticketDesk } from "@/lib/site";
import { notifyExecs as pushExecs, pushConfigured, type PushResult } from "./push";
import { formatTicketNo } from "./refs";
import type { Booking } from "./types";

/**
 * The exec team has to hear about a booking before it can be confirmed, so
 * every event goes out on three channels:
 *
 *   - the exec Gmail inbox (Resend), so the trail lives in mail;
 *   - the Otaku Vault executive WhatsApp group (Whapi), so someone sees it now;
 *   - push, if an exec has enabled it on their phone.
 *
 * All three are best-effort: a notification failing never rolls back a booking
 * or a ticket that has already been written.
 */

export type NotifyKind = "claim" | "confirmed" | "rejected";

export type NotifyResult = {
  email: boolean;
  whatsapp: boolean;
  push: PushResult;
};

const money = (amount: number) => `₦${amount.toLocaleString("en-NG")}`;

/** Where booking alerts land. Overridable so the gc can add a second inbox. */
export function execInbox(): string {
  return process.env.EXEC_NOTIFY_EMAIL?.trim() || "otakuvault6@gmail.com";
}

function headline(kind: NotifyKind, booking: Booking): string {
  if (kind === "claim") return `New transfer claim · ${booking.reference}`;
  if (kind === "confirmed") return `Ticket issued · ${booking.reference} · desk copy`;
  return `Claim rejected · ${booking.reference}`;
}

function lines(kind: NotifyKind, booking: Booking): string[] {
  const when = `${doomsday.weekday} 18 Dec 2026 · ${doomsday.screen} · ${doomsday.venue}, ${doomsday.city}`;
  const common = [
    `Holder: ${booking.name}`,
    `Seats: ${booking.quantity}`,
    `Amount: ${money(booking.amount)}`,
    `Reference: ${booking.reference}`,
    `Email: ${booking.email}`,
    `WhatsApp: ${booking.phone}`,
    when,
  ];

  // Every alert names the queue, not just the claim, so an exec who reads an old
  // message still has the console address in front of them.
  const queue = `${siteUrl()}/exec/queue`;

  if (kind === "claim") {
    return [
      `Sender name: ${booking.claim?.senderName ?? "—"}`,
      `Claimed: ${booking.claim?.claimedAt ?? new Date().toISOString()}`,
      ...common,
      `Approve: ${queue}?ref=${booking.reference}`,
      `Queue: ${queue}`,
    ];
  }
  if (kind === "confirmed") {
    return [
      `Ticket: ${formatTicketNo(booking.ticketNo)} · ${booking.ticketId}`,
      `Approved by: ${booking.approvedBy ?? "—"}`,
      ...common,
      `Ticket image: ${siteUrl()}/api/tickets/${booking.ticketId}`,
      `Queue: ${queue}`,
    ];
  }
  return [
    `Reason: ${booking.rejectionReason ?? "No transfer found."}`,
    `Rejected by: ${booking.rejectedBy ?? "—"}`,
    ...common,
    `Queue: ${queue}`,
  ];
}

/**
 * The public origin used in the links we send execs. Vercel sets its own URL on
 * every deployment, so a missing NEXT_PUBLIC_SITE_URL cannot produce a dead
 * console link in the group.
 */
function siteUrl(): string {
  const configured =
    process.env.NEXT_PUBLIC_SITE_URL?.trim() ||
    (process.env.VERCEL_PROJECT_PRODUCTION_URL
      ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}`
      : "") ||
    (process.env.VERCEL_URL ? `https://${process.env.VERCEL_URL}` : "") ||
    siteOrigin;
  return configured.replace(/\/+$/, "");
}

function plainText(kind: NotifyKind, booking: Booking): string {
  return [headline(kind, booking), "", ...lines(kind, booking)].join("\n");
}

/* ------------------------------------------------------------------ email */

function emailConfigured(): boolean {
  return Boolean(process.env.RESEND_API_KEY?.trim());
}

function emailHtml(kind: NotifyKind, booking: Booking): string {
  const accent = kind === "confirmed" ? "#34d399" : kind === "rejected" ? "#ff4d2e" : "#ffb347";
  return `<!doctype html>
<html><body style="margin:0;background:#07070c;padding:28px;font-family:Helvetica,Arial,sans-serif;color:#f4ece1">
  <div style="max-width:560px;margin:0 auto;border:1px solid #2a2a38;border-radius:14px;overflow:hidden;background:#0d0d15">
    <div style="padding:20px 24px;border-bottom:1px solid #22222e">
      <p style="margin:0;font-size:10px;letter-spacing:3px;color:${accent}">OTAKU VAULT · EXEC DESK</p>
      <p style="margin:8px 0 0;font-size:20px;font-weight:bold">${headline(kind, booking)}</p>
    </div>
    <div style="padding:20px 24px">
      <table style="width:100%;font-size:13px;border-collapse:collapse">
        ${lines(kind, booking)
          .map((line) => {
            const index = line.indexOf(":");
            const key = index > 0 ? line.slice(0, index) : "";
            const value = index > 0 ? line.slice(index + 1).trim() : line;
            return `<tr><td style="padding:6px 0;color:#9b97a8;vertical-align:top">${key}</td><td style="text-align:right;font-weight:${index > 0 ? "bold" : "normal"}">${value}</td></tr>`;
          })
          .join("")}
      </table>
      <p style="margin:18px 0 0;font-size:11px;line-height:1.7;color:#9b97a8">
        Transfer account on file: ${ticketDesk.bank.bankName} · ${ticketDesk.bank.accountName} · ${ticketDesk.bank.accountNumber}.
        Match the reference and the exact amount before approving.
      </p>
    </div>
  </div>
</body></html>`;
}

async function sendEmail(kind: NotifyKind, booking: Booking): Promise<boolean> {
  if (!emailConfigured()) return false;

  const from = process.env.RESEND_FROM?.trim() || "Otaku Vault <tickets@otakuvault.club>";

  try {
    const response = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${process.env.RESEND_API_KEY!.trim()}`,
        "Content-Type": "application/json",
      },
      cache: "no-store",
      signal: AbortSignal.timeout(10_000),
      body: JSON.stringify({
        from,
        to: [execInbox()],
        reply_to: booking.email,
        subject: headline(kind, booking),
        text: plainText(kind, booking),
        html: emailHtml(kind, booking),
      }),
    });
    return response.ok;
  } catch {
    return false;
  }
}

/* --------------------------------------------------------------- WhatsApp */

function whatsappConfigured(): boolean {
  return Boolean(process.env.WHAPI_TOKEN?.trim() && process.env.WHATSAPP_GROUP_ID?.trim());
}

/**
 * Whapi.Cloud posts into an existing group with the group's id — an invite link
 * such as chat.whatsapp.com/… cannot be messaged, only joined. The group id
 * looks like 120363194020948049@g.us and is read from GET /groups once the
 * exec number is linked to Whapi.
 */
async function sendWhatsapp(kind: NotifyKind, booking: Booking): Promise<boolean> {
  if (!whatsappConfigured()) return false;

  try {
    const response = await fetch("https://gate.whapi.cloud/messages/text", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${process.env.WHAPI_TOKEN!.trim()}`,
        "Content-Type": "application/json",
      },
      cache: "no-store",
      signal: AbortSignal.timeout(10_000),
      body: JSON.stringify({
        to: process.env.WHATSAPP_GROUP_ID!.trim(),
        body: plainText(kind, booking),
      }),
    });
    return response.ok;
  } catch {
    return false;
  }
}

/* ------------------------------------------------------------------ Public */

export async function notifyExecTeam(
  booking: Booking,
  kind: NotifyKind,
): Promise<NotifyResult> {
  const [email, whatsapp, push] = await Promise.all([
    sendEmail(kind, booking).catch(() => false),
    sendWhatsapp(kind, booking).catch(() => false),
    kind === "claim" && pushConfigured()
      ? pushExecs(booking).catch(
          () => ({ sent: 0, pruned: 0, failed: 0, devices: 0 }) as PushResult,
        )
      : Promise.resolve({ sent: 0, pruned: 0, failed: 0, devices: 0 } as PushResult),
  ]);

  return { email, whatsapp, push };
}

export function notifyChannels(): { email: boolean; whatsapp: boolean; push: boolean } {
  return { email: emailConfigured(), whatsapp: whatsappConfigured(), push: pushConfigured() };
}
