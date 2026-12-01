import { mailConfigured } from "./config";
import type { Order } from "./store";

const naira = (amount: number) => `₦${amount.toLocaleString("en-NG")}`;

function ticketHtml(order: Order): string {
  return `<!doctype html>
<html><body style="margin:0;background:#07070c;padding:32px;font-family:Helvetica,Arial,sans-serif;color:#f4ece1">
  <div style="max-width:560px;margin:0 auto;border:1px solid #2a2a38;border-radius:16px;overflow:hidden;background:#0d0d15">
    <div style="padding:24px 26px;border-bottom:1px solid #22222e">
      <p style="margin:0;font-size:11px;letter-spacing:3px;color:#ffb347">OTAKU_VAULT × FILMHOUSE</p>
      <p style="margin:8px 0 0;font-size:24px;font-weight:bold">You are in.</p>
    </div>
    <div style="padding:24px 26px">
      <p style="margin:0 0 16px;font-size:14px;color:#b8b2c0">Avengers: Doomsday · private IMAX screening<br>Thu 18 Dec 2026, 6:00 PM · Filmhouse Cinemas, Benin City</p>
      <table style="width:100%;font-size:13px;border-collapse:collapse">
        <tr><td style="padding:8px 0;color:#9b97a8">Holder</td><td style="text-align:right;font-weight:bold">${order.name}</td></tr>
        <tr><td style="padding:8px 0;color:#9b97a8">Seats</td><td style="text-align:right;font-weight:bold">${order.quantity}</td></tr>
        <tr><td style="padding:8px 0;color:#9b97a8">Paid</td><td style="text-align:right;font-weight:bold">${naira(order.amount)}</td></tr>
        <tr><td style="padding:8px 0;color:#9b97a8">Reference</td><td style="text-align:right;font-family:monospace;color:#ffb347">${order.reference}</td></tr>
        <tr><td style="padding:8px 0;color:#9b97a8">Ticket code</td><td style="text-align:right;font-family:monospace;color:#ffb347">${order.code}</td></tr>
      </table>
      <p style="margin:22px 0 0;font-size:11px;line-height:1.7;color:#9b97a8">Show this email at the door. One entry per seat. Cosplay welcome, spoilers embargoed until 11 PM.</p>
    </div>
    <div style="padding:16px 26px;border-top:1px solid #22222e;font-size:10px;letter-spacing:2px;color:#6f6a7c">OTAKUVAULT.CLUB/EVENTS</div>
  </div>
</body></html>`;
}

/** Best-effort ticket email. A mail failure never blocks a confirmed payment. */
export async function sendTicketEmail(order: Order): Promise<boolean> {
  if (!mailConfigured()) return false;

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
        to: [order.email],
        subject: `Your Otaku Vault pass · ${order.code}`,
        html: ticketHtml(order),
      }),
    });
    return response.ok;
  } catch {
    return false;
  }
}
