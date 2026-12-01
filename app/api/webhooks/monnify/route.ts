import { NextResponse } from "next/server";
import { ordersDbConfigured, paymentsConfigured } from "@/lib/payments/config";
import { verifyTransaction, verifyWebhookSignature } from "@/lib/payments/monnify";
import { getOrder, updateOrder } from "@/lib/payments/store";
import { sendTicketEmail } from "@/lib/payments/mailer";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

type MonnifyEvent = {
  eventType?: string;
  eventData?: {
    paymentReference?: string;
    transactionReference?: string;
    amountPaid?: number;
    paymentStatus?: string;
  };
};

/**
 * Monnify webhook.
 *
 * The signature is checked against the raw body before anything is parsed, and
 * the transaction is then re-verified with Monnify so a replayed or forged body
 * cannot mark a seat paid.
 */
export async function POST(request: Request) {
  if (!paymentsConfigured()) {
    return NextResponse.json({ error: "Payments are not configured." }, { status: 503 });
  }

  const raw = await request.text();
  const signature = request.headers.get("monnify-signature");

  if (!verifyWebhookSignature(raw, signature)) {
    return NextResponse.json({ error: "Invalid signature." }, { status: 401 });
  }

  let event: MonnifyEvent;
  try {
    event = JSON.parse(raw) as MonnifyEvent;
  } catch {
    return NextResponse.json({ error: "Invalid payload." }, { status: 400 });
  }

  // Gateway-only mode: Monnify is the record and the ticket desk polls it
  // directly, so there is nothing to write and no email to de-duplicate.
  if (!ordersDbConfigured()) {
    return NextResponse.json({ ok: true, storage: "gateway" });
  }

  const data = event.eventData;
  if (event.eventType !== "SUCCESSFUL_TRANSACTION" || !data?.paymentReference) {
    // Acknowledge everything else so Monnify stops retrying.
    return NextResponse.json({ ok: true, ignored: true });
  }

  const order = await getOrder(data.paymentReference).catch(() => null);
  if (!order) return NextResponse.json({ ok: true, ignored: true });
  if (order.status === "paid") return NextResponse.json({ ok: true, already: true });

  const transaction = await verifyTransaction(order.reference).catch(() => null);
  if (!transaction || transaction.paymentStatus !== "PAID" || transaction.amountPaid < order.amount) {
    return NextResponse.json({ ok: true, unverified: true });
  }

  const updated =
    (await updateOrder(order.reference, {
      status: "paid",
      paidAt: new Date().toISOString(),
      transactionReference: transaction.transactionReference || data.transactionReference || "",
    })) ?? order;

  await sendTicketEmail(updated);

  return NextResponse.json({ ok: true });
}
