import { NextResponse } from "next/server";
import { BookError, claimTransfer } from "@/lib/bookings/store";
import { StorageError } from "@/lib/bookings/db";
import { notifyExecTeam } from "@/lib/bookings/notify";
import { doomsday } from "@/lib/event";
import { ticketDesk } from "@/lib/site";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

/** Max receipt image size inside the JSON body. */
const MAX_RECEIPT_BYTES = 1_400_000;

/** Three claims per hour per address + email, so exec phones are not spammed. */
const claimHits = new Map<string, number[]>();

function claimAllowed(key: string): boolean {
  const now = Date.now();
  const recent = (claimHits.get(key) ?? []).filter((time) => now - time < 3_600_000);
  recent.push(now);
  claimHits.set(key, recent);
  return recent.length <= 3;
}

function clientIp(request: Request): string {
  return (
    request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ||
    request.headers.get("x-real-ip") ||
    "local"
  );
}

export async function POST(
  request: Request,
  { params }: { params: Promise<{ reference: string }> },
) {
  const { reference } = await params;

  let body: Record<string, unknown>;
  try {
    body = (await request.json()) as Record<string, unknown>;
  } catch {
    return NextResponse.json({ error: "Invalid request body." }, { status: 400 });
  }

  const senderName = String(body.senderName ?? "").trim();
  const note = String(body.note ?? "").trim();
  const receipt = typeof body.receipt === "string" ? body.receipt : undefined;

  if (senderName.length < 3 || senderName.length > 80) {
    return NextResponse.json(
      { error: "Enter the name on the account you sent the transfer from." },
      { status: 400 },
    );
  }
  if (receipt) {
    if (!receipt.startsWith("data:image/") || receipt.length > MAX_RECEIPT_BYTES) {
      return NextResponse.json(
        { error: "Attach a receipt image under about 1 MB." },
        { status: 400 },
      );
    }
  }

  const ip = clientIp(request);
  if (!claimAllowed(`${ip}:${reference.toUpperCase()}`)) {
    return NextResponse.json(
      { error: "You have already sent a claim for this booking. Give the execs a moment." },
      { status: 429 },
    );
  }

  try {
    const booking = await claimTransfer(reference, { senderName, note, receipt, ip });

    // The alert goes out only after the claim is safely written: the executive
    // WhatsApp group, the exec Gmail inbox and any enabled phones.
    const alerts = await notifyExecTeam(booking, "claim").catch(() => null);

    return NextResponse.json(
      {
        ok: true,
        reference: booking.reference,
        status: booking.status,
        amount: booking.amount,
        price: ticketDesk.price,
        seats: doomsday.capacity,
        alerts: {
          email: alerts?.email ?? false,
          whatsapp: alerts?.whatsapp ?? false,
          push: alerts?.push.sent ?? 0,
        },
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
    if (error instanceof StorageError) {
      console.error(`[claim] ${error.code}: ${error.message}`, error.detail ?? "");
      return NextResponse.json(
        { error: error.message, code: error.code },
        { status: error.status },
      );
    }
    return NextResponse.json({ error: "Could not log that claim." }, { status: 500 });
  }
}
