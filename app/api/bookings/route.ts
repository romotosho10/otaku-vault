import { NextResponse } from "next/server";
import { doomsday } from "@/lib/event";
import { ticketDesk } from "@/lib/site";
import { createBooking, BookError, seatsLeft } from "@/lib/bookings/store";
import { storageReport, StorageError } from "@/lib/bookings/db";
import { notifyChannels } from "@/lib/bookings/notify";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

/** Small in-process throttle against junk bookings from one address. */
const hits = new Map<string, number[]>();

function clientIp(request: Request): string {
  return (
    request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ||
    request.headers.get("x-real-ip") ||
    "local"
  );
}

function throttle(ip: string, limit: number, windowMs: number): boolean {
  const now = Date.now();
  const recent = (hits.get(ip) ?? []).filter((time) => now - time < windowMs);
  recent.push(now);
  hits.set(ip, recent);
  return recent.length <= limit;
}

export async function GET() {
  const report = await storageReport();
  const alerts = notifyChannels();

  if (!report.ok) {
    return NextResponse.json(
      {
        error: report.error,
        code: report.code,
        storage: report.mode,
        storageHost: report.host,
        alerts,
      },
      { status: 503, headers: { "Cache-Control": "no-store" } },
    );
  }

  return NextResponse.json(
    {
      price: ticketDesk.price,
      seatsLeft: seatsLeft(report.doc),
      capacity: doomsday.capacity,
      window: ticketDesk.paymentWindow,
      storage: report.mode,
      storageHost: report.host,
      alerts,
    },
    { headers: { "Cache-Control": "no-store" } },
  );
}

export async function POST(request: Request) {
  const ip = clientIp(request);
  if (!throttle(ip, 8, 10 * 60_000)) {
    return NextResponse.json(
      { error: "Too many bookings from this connection. Try again shortly." },
      { status: 429 },
    );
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
  if (!Number.isInteger(quantity) || quantity < 1 || quantity > doomsday.seatsPerBooking) {
    return NextResponse.json(
      { error: `Book between 1 and ${doomsday.seatsPerBooking} seats.` },
      { status: 400 },
    );
  }

  try {
    const booking = await createBooking({ name, email, phone, quantity });

    return NextResponse.json(
      {
        reference: booking.reference,
        amount: booking.amount,
        quantity: booking.quantity,
        price: ticketDesk.price,
        expiresAt: booking.expiresAt,
        status: booking.status,
        window: ticketDesk.paymentWindow,
        bank: ticketDesk.bank,
      },
      { headers: { "Cache-Control": "no-store" } },
    );
  } catch (error) {
    if (error instanceof BookError) {
      return NextResponse.json(
        { error: error.message, code: error.code },
        { status: error.status },
      );
    }

    // A database that is configured but broken: name it, log it, and tell the
    // buyer the desk is down rather than "try again" forever.
    if (error instanceof StorageError) {
      console.error(`[bookings] ${error.code}: ${error.message}`, error.detail ?? "");
      return NextResponse.json(
        {
          error: error.message,
          code: error.code,
          storage: "supabase",
        },
        { status: error.status },
      );
    }

    // Read-only filesystem and no database: say so instead of a bare 500.
    const detail = error instanceof Error ? error.message : "";
    console.error("[bookings] reservation failed", detail);
    if (/writable directory/i.test(detail)) {
      return NextResponse.json(
        {
          error:
            "The seat desk has nowhere to save bookings on this host. Add SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY (Supabase free tier) or set VAULT_DATA_DIR to a writable disk, then redeploy.",
          code: "STORAGE_NOT_CONFIGURED",
        },
        { status: 503 },
      );
    }

    return NextResponse.json(
      { error: "Could not lock that seat. Try again." },
      { status: 500 },
    );
  }
}
