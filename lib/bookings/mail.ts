import { doomsday } from "@/lib/event";
import { site, siteOrigin, ticketDesk } from "@/lib/site";
import { formatTicketNo } from "./refs";
import { renderTicketPng, ticketFilename } from "./render-ticket";
import type { Booking } from "./types";

/**
 * Ticket dispatch. The rendered PNG is attached to the email, and the message
 * also carries the reference, ticket number and the WhatsApp group link so a
 * buyer never has to hunt for where to go next.
 */

const money = (amount: number) => `₦${amount.toLocaleString("en-NG")}`;

export function mailConfigured(): boolean {
  return Boolean(process.env.RESEND_API_KEY?.trim());
}

/**
 * One origin for both halves of the mail: the configured site, else the
 * deployment the visitor is on, else the public domain.
 */
function publicOrigin(): string {
  return (
    process.env.NEXT_PUBLIC_SITE_URL?.replace(/\/+$/, "") ||
    (process.env.VERCEL_PROJECT_PRODUCTION_URL
      ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}`
      : "") ||
    (process.env.VERCEL_URL ? `https://${process.env.VERCEL_URL}` : "") ||
    siteOrigin
  ).replace(/\/+$/, "");
}

function ticketHtml(booking: Booking): string {
  const origin = publicOrigin();
  const link = `${origin}/api/tickets/${booking.ticketId}`;
  // The same URL the page uses: `download=1` makes the server answer with
  // Content-Disposition: attachment, so Gmail saves a file instead of opening
  // the image in a viewer the buyer cannot keep.
  const download = `${link}?download=1`;

  return `<!doctype html>
<html><body style="margin:0;background:#07070c;padding:32px;font-family:Helvetica,Arial,sans-serif;color:#f4ece1">
  <div style="max-width:600px;margin:0 auto;border:1px solid #2a2a38;border-radius:16px;overflow:hidden;background:#0d0d15">
    <div style="padding:24px 26px;border-bottom:1px solid #22222e">
      <p style="margin:0;font-size:11px;letter-spacing:3px;color:#ffb347">OTAKU_VAULT × FILMHOUSE</p>
      <p style="margin:8px 0 0;font-size:26px;font-weight:bold">You are in, ${booking.name.split(" ")[0]}.</p>
      <p style="margin:6px 0 0;font-size:13px;color:#b8b2c0">Ticket ${formatTicketNo(booking.ticketNo)} · ${booking.ticketId}</p>
    </div>
    <div style="padding:24px 26px">
      <p style="margin:0 0 18px;font-size:14px;color:#b8b2c0;line-height:1.7">
        ${doomsday.title} · private ${doomsday.screen} screening<br>
        ${doomsday.weekday} 18 Dec 2026, 11:00 AM (doors ${doomsday.doors})<br>
        ${doomsday.venue}, ${doomsday.city}
      </p>
      <table style="width:100%;font-size:13px;border-collapse:collapse">
        <tr><td style="padding:8px 0;color:#9b97a8">Holder</td><td style="text-align:right;font-weight:bold">${booking.name}</td></tr>
        <tr><td style="padding:8px 0;color:#9b97a8">Seats</td><td style="text-align:right;font-weight:bold">${booking.quantity} · ${booking.seatLabel}</td></tr>
        <tr><td style="padding:8px 0;color:#9b97a8">Paid</td><td style="text-align:right;font-weight:bold">${money(booking.amount)}</td></tr>
        <tr><td style="padding:8px 0;color:#9b97a8">Reference</td><td style="text-align:right;font-family:monospace;color:#ffb347">${booking.reference}</td></tr>
        <tr><td style="padding:8px 0;color:#9b97a8">Ticket no.</td><td style="text-align:right;font-family:monospace;color:#ffb347">${formatTicketNo(booking.ticketNo)}</td></tr>
      </table>
      <p style="margin:24px 0 0">
        <a href="${download}" style="display:inline-block;background:#ff4d2e;color:#170705;font-size:13px;font-weight:bold;padding:13px 24px;border-radius:999px;text-decoration:none">
          Download your ticket
        </a>
      </p>
      <p style="margin:10px 0 0;font-size:12px;color:#9b97a8">
        Or open <a href="${download}" style="color:#ffb347">${download}</a> in your browser.
      </p>
      <p style="margin:16px 0 0;font-size:12px;line-height:1.8;color:#9b97a8">
        The same pass is attached to this email as a PNG — tap the attachment to save it to your
        phone, or use the download link above. It stays valid until the screening.
      </p>
      <p style="margin:12px 0 0;font-size:12px;line-height:1.8;color:#9b97a8">
        Lost it later? Go to <a href="${origin}/tickets" style="color:#ffb347">${origin}/tickets</a>
        and enter reference <span style="font-family:monospace;color:#ffb347">${booking.reference}</span>
        with this Gmail address to download your ticket again, any time before the screening.
      </p>
      <p style="margin:12px 0 0;font-size:11px;line-height:1.8;color:#9b97a8">
        Show it at the door — the QR is signed, so one scan admits one seat and screenshots cannot
        be reused.
      </p>
      <p style="margin:16px 0 0;font-size:12px;line-height:1.8;color:#9b97a8">
        Join the Doomsday group: <a href="${site.whatsappGroup}" style="color:#ffb347">Otaku Vault WhatsApp group</a>
      </p>
    </div>
    <div style="padding:16px 26px;border-top:1px solid #22222e;font-size:10px;letter-spacing:2px;color:#6f6a7c">
      ${ticketDesk.bank.bankName} · ${ticketDesk.bank.accountName} · ${ticketDesk.bank.accountNumber} · otakuvault.dpdns.org
    </div>
  </div>
</body></html>`;
}

/**
 * Plain-text twin of the ticket mail. Gmail shows this when it blocks HTML,
 * and it keeps the download URL selectable so the ticket can always be saved.
 */
function ticketText(booking: Booking): string {
  const origin = publicOrigin();
  const download = `${origin}/api/tickets/${booking.ticketId}?download=1`;

  return [
    `You are in, ${booking.name.split(" ")[0]}.`,
    "",
    `${doomsday.title} · private ${doomsday.screen} screening`,
    `${doomsday.weekday} 18 Dec 2026 (doors ${doomsday.doors})`,
    `${doomsday.venue}, ${doomsday.city}`,
    "",
    `Holder: ${booking.name}`,
    `Seats: ${booking.quantity} · ${booking.seatLabel}`,
    `Paid: ${money(booking.amount)}`,
    `Reference: ${booking.reference}`,
    `Ticket no.: ${formatTicketNo(booking.ticketNo)}`,
    "",
    `Download your ticket: ${download}`,
    `Find it again later: ${origin}/tickets`,
    `Lost it? Use reference ${booking.reference} and this email address.`,
    "",
    "Show the pass at the door — the QR is signed, so one scan admits one seat.",
  ].join("\n");
}

/** Returns the mail provider's message id, or null when it could not be sent. */
export async function sendTicketEmail(booking: Booking): Promise<string | null> {
  if (!mailConfigured() || !booking.ticketId) return null;

  const from = process.env.RESEND_FROM?.trim() || "Otaku Vault <tickets@otakuvault.club>";

  try {
    const png = Buffer.from(await renderTicketPng(booking));
    const response = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${process.env.RESEND_API_KEY!.trim()}`,
        "Content-Type": "application/json",
      },
      cache: "no-store",
      signal: AbortSignal.timeout(15_000),
      body: JSON.stringify({
        from,
        to: [booking.email],
        bcc: process.env.TICKETS_BCC?.trim() ? [process.env.TICKETS_BCC.trim()] : undefined,
        subject: `${formatTicketNo(booking.ticketNo)} · ${doomsday.title} · ${booking.reference}`,
        html: ticketHtml(booking),
        text: ticketText(booking),
        attachments: [
          {
            filename: ticketFilename(booking),
            content: png.toString("base64"),
          },
        ],
      }),
    });

    if (!response.ok) return null;
    const data = (await response.json().catch(() => null)) as { id?: string } | null;
    return data?.id ?? "sent";
  } catch {
    return null;
  }
}
