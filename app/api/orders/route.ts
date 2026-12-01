import { randomInt } from "node:crypto";
import { NextResponse } from "next/server";
import { ticketDesk } from "@/lib/site";
import { ordersDbConfigured, paymentsConfigured } from "@/lib/payments/config";
import { initializeTransaction } from "@/lib/payments/monnify";
import { createOrder, updateOrder, type Order } from "@/lib/payments/store";
import { ticketCode } from "@/lib/payments/ticket";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const ALPHABET = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
const EVENT_ID = "doomsday";
const MAX_SEATS = 10;

/** Small in-process throttle. Good enough to stop casual abuse on one instance. */
const hits = new Map<string, number[]>();

function throttle(ip: string): boolean {
  const now = Date.now();
  const window = (hits.get(ip) ?? []).filter((time) => now - time < 60_000);
  window.push(now);
  hits.set(ip, window);
  return window.length <= 10;
}

function token(length: number): string {
  let out = "";
  for (let i = 0; i < length; i += 1) out += ALPHABET[randomInt(ALPHABET.length)];
  return out;
}

const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

export async function POST(request: Request) {
  const ip =
    request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ||
    request.headers.get("x-real-ip") ||
    "local";

  if (!throttle(ip)) {
    return NextResponse.json({ error: "Too many attempts. Try again in a minute." }, { status: 429 });
  }

  let body: Record<string, unknown>;
  try {
    body = (await request.json()) as Record<string, unknown>;
  } catch {
    return NextResponse.json({ error: "Invalid request body." }, { status: 400 });
  }

  const name = String(body.name ?? "").trim();
  const email = String(body.email ?? "").trim().toLowerCase();
  const phone = String(body.phone ?? "").trim();
  const eventId = String(body.eventId ?? EVENT_ID).trim() || EVENT_ID;
  const quantity = Number(body.quantity ?? 1);

  if (name.length < 2 || name.length > 80) {
    return NextResponse.json({ error: "Enter the ticket holder's full name." }, { status: 400 });
  }
  if (!emailPattern.test(email) || email.length > 160) {
    return NextResponse.json({ error: "Enter a valid email address." }, { status: 400 });
  }
  if (phone.replace(/[^\d]/g, "").length < 7 || phone.length > 24) {
    return NextResponse.json({ error: "Enter a valid phone number." }, { status: 400 });
  }
  if (!Number.isInteger(quantity) || quantity < 1 || quantity > MAX_SEATS) {
    return NextResponse.json({ error: `Book between 1 and ${MAX_SEATS} seats.` }, { status: 400 });
  }
  if (eventId !== EVENT_ID) {
    return NextResponse.json({ error: "Unknown event." }, { status: 400 });
  }

  // The price is server-side only. A client cannot change what a seat costs.
  const amount = ticketDesk.price * quantity;

  if (!paymentsConfigured()) {
    return NextResponse.json(
      {
        error:
          "Online checkout is not configured yet. Add the Monnify keys on the server, or pay by transfer using the account shown on the events page.",
        code: "PAYMENTS_NOT_CONFIGURED",
      },
      { status: 503 },
    );
  }

  const reference = `OV-DM-${token(6)}`;
  const order: Order = {
    reference,
    eventId,
    name,
    email,
    phone,
    quantity,
    amount,
    code: ticketCode(reference),
    status: "pending",
    provider: "monnify",
    createdAt: new Date().toISOString(),
  };

  // With a database every booking is written down. Without one the gateway is
  // the record: Monnify holds the reference, and the ticket code is derived
  // from it, so a sale works with nothing but the Monnify keys configured.
  const persisted = ordersDbConfigured();

  if (persisted) {
    try {
      await createOrder(order);
    } catch {
      return NextResponse.json({ error: "Could not reserve that seat. Try again." }, { status: 500 });
    }
  }

  try {
    const checkout = await initializeTransaction({
      reference,
      amount,
      customerName: name,
      customerEmail: email,
      description: `Otaku Vault · Avengers: Doomsday · ${quantity} seat${quantity > 1 ? "s" : ""}`,
    });

    if (persisted) {
      await updateOrder(reference, {
        checkoutUrl: checkout.checkoutUrl,
        transactionReference: checkout.transactionReference,
      }).catch(() => null);
    }

    return NextResponse.json({
      reference,
      checkoutUrl: checkout.checkoutUrl,
      amount,
      quantity,
      code: order.code,
      storage: persisted ? "database" : "gateway",
    });
  } catch (error) {
    return NextResponse.json(
      {
        error:
          error instanceof Error
            ? `Could not open checkout: ${error.message}`
            : "Could not open checkout.",
        reference,
      },
      { status: 502 },
    );
  }
}
