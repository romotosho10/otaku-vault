import { NextResponse } from "next/server";
import { currentExec } from "@/lib/bookings/session";
import { checkIn, BookError } from "@/lib/bookings/store";
import { formatTicketNo } from "@/lib/bookings/refs";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

/**
 * Door scan. The QR payload is signed, so a forwarded screenshot is refused the
 * second time it is presented: the first scan is what marks the seat used.
 */
export async function POST(request: Request) {
  const exec = await currentExec();
  if (!exec) {
    return NextResponse.json({ error: "Sign in as an exec." }, { status: 401 });
  }

  let body: Record<string, unknown>;
  try {
    body = (await request.json()) as Record<string, unknown>;
  } catch {
    return NextResponse.json({ error: "Invalid request body." }, { status: 400 });
  }

  const code = String(body.code ?? "").trim();
  if (!code) {
    return NextResponse.json({ error: "Scan or type a ticket code." }, { status: 400 });
  }

  try {
    const booking = await checkIn(code, exec);
    return NextResponse.json(
      {
        ok: true,
        admissable: true,
        name: booking.name,
        seats: booking.quantity,
        ticketNo: formatTicketNo(booking.ticketNo),
        reference: booking.reference,
        checkedInAt: booking.checkedInAt,
      },
      { headers: { "Cache-Control": "no-store" } },
    );
  } catch (error) {
    if (error instanceof BookError) {
      return NextResponse.json(
        { error: error.message, code: error.code, admissable: false },
        { status: error.status },
      );
    }
    return NextResponse.json({ error: "Could not read that ticket." }, { status: 500 });
  }
}
