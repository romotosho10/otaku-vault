import { NextResponse } from "next/server";
import { ordersDbConfigured, paymentsConfigured } from "@/lib/payments/config";
import { verifyTransaction } from "@/lib/payments/monnify";
import { getOrder, updateOrder, type Order } from "@/lib/payments/store";
import { sendTicketEmail } from "@/lib/payments/mailer";
import { ticketCode } from "@/lib/payments/ticket";
import { ticketDesk } from "@/lib/site";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

/**
 * Returns one order, reconciling it with Monnify when it is still pending.
 * This is what the ticket desk polls after checkout.
 */
export async function GET(
  _request: Request,
  { params }: { params: Promise<{ reference: string }> },
) {
  const { reference } = await params;

  if (!/^OV-DM-[A-Z0-9]{4,12}$/i.test(reference)) {
    return NextResponse.json({ error: "Unknown reference." }, { status: 400 });
  }

  // Gateway-only mode: there is no order table, so Monnify is asked directly.
  // The reference and the amount paid are all the desk needs to confirm.
  if (paymentsConfigured() && !ordersDbConfigured()) {
    const transaction = await verifyTransaction(reference).catch(() => null);
    const paid = transaction?.paymentStatus === "PAID";
    const total = transaction
      ? transaction.amountPaid > 0
        ? transaction.amountPaid
        : transaction.amount
      : 0;
    const quantity = total > 0 ? Math.max(1, Math.round(total / ticketDesk.price)) : 1;

    return NextResponse.json(
      {
        reference,
        status: paid ? "paid" : "pending",
        quantity,
        amount: total || ticketDesk.price * quantity,
        code: ticketCode(reference),
        name: "",
        checkoutUrl: null,
        storage: "gateway",
      },
      { headers: { "Cache-Control": "no-store" } },
    );
  }

  let order: Order | null;
  try {
    order = await getOrder(reference);
  } catch {
    return NextResponse.json({ error: "Could not read that order." }, { status: 500 });
  }

  if (!order) return NextResponse.json({ error: "Order not found." }, { status: 404 });

  if (order.status !== "paid" && paymentsConfigured()) {
    try {
      const transaction = await verifyTransaction(order.reference);
      if (
        transaction &&
        transaction.paymentStatus === "PAID" &&
        transaction.amountPaid >= order.amount
      ) {
        order =
          (await updateOrder(order.reference, {
            status: "paid",
            paidAt: new Date().toISOString(),
            transactionReference: transaction.transactionReference || order.transactionReference,
          })) ?? order;
        await sendTicketEmail(order);
      }
    } catch {
      // Verification is retried on the next poll or by the webhook.
    }
  }

  return NextResponse.json(
    {
      reference: order.reference,
      status: order.status,
      quantity: order.quantity,
      amount: order.amount,
      code: order.code,
      name: order.name,
      checkoutUrl: order.checkoutUrl ?? null,
    },
    { headers: { "Cache-Control": "no-store" } },
  );
}
