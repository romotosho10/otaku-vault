import { NextResponse } from "next/server";
import { BookError, lookupBooking } from "@/lib/bookings/store";
import { StorageError } from "@/lib/bookings/db";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

/**
 * Ticket desk recovery. A buyer types the reference from their narration and
 * the address the ticket was booked to, and gets the same server-rendered
 * ticket back. Both fields must match — a reference alone is not enough.
 */

const hits = new Map<string, number[]>();

function clientIp(request: Request): string {
  return (
    request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ||
    request.headers.get("x-real-ip") ||
    "local"
  );
}

function allowed(ip: string): boolean {
  const now = Date.now();
  const recent = (hits.get(ip) ?? []).filter((time) => now - time < 10 * 60_000);
  recent.push(now);
  hits.set(ip, recent);
  return recent.length <= 20;
}

export async function POST(request: Request) {
  if (!allowed(clientIp(request))) {
    return NextResponse.json(
      { error: "Too many lookups from this connection. Try again in a few minutes." },
      { status: 429 },
    );
  }

  let body: Record<string, unknown>;
  try {
    body = (await request.json()) as Record<string, unknown>;
  } catch {
    return NextResponse.json({ error: "Invalid request body." }, { status: 400 });
  }

  const reference = String(body.reference ?? "").trim().toUpperCase();
  const email = String(body.email ?? "").trim().toLowerCase();

  if (!/^OV-[A-Z0-9]{4}$/.test(reference)) {
    return NextResponse.json(
      { error: "A booking reference looks like OV-492A — four characters after OV-." },
      { status: 400 },
    );
  }
  if (!email.includes("@") || email.length > 160) {
    return NextResponse.json(
      { error: "Enter the email address the ticket was booked with." },
      { status: 400 },
    );
  }

  try {
    const booking = await lookupBooking(reference, email);

    return NextResponse.json(
      {
        reference: booking.reference,
        status: booking.status,
        name: booking.name,
        quantity: booking.quantity,
        amount: booking.amount,
        seatLabel: booking.seatLabel,
        ticketNo: booking.ticketNo,
        ticketId: booking.ticketId,
        ticketUrl: booking.ticketId ? `/api/tickets/${booking.ticketId}` : null,
        approvedAt: booking.approvedAt ?? null,
        rejectionReason: booking.rejectionReason ?? null,
      },
      { headers: { "Cache-Control": "no-store" } },
    );
  } catch (error) {
    if (error instanceof BookError) {
      return NextResponse.json({ error: error.message }, { status: error.status });
    }
    if (error instanceof StorageError) {
      console.error(`[lookup] ${error.code}: ${error.message}`, error.detail ?? "");
      return NextResponse.json(
        { error: error.message, code: error.code },
        { status: error.status },
      );
    }
    return NextResponse.json({ error: "Could not read that ticket." }, { status: 500 });
  }
}
