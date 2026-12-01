import { NextResponse } from "next/server";
import { BookError, getBooking } from "@/lib/bookings/store";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

/** What the buyer's desk polls while it waits for an exec decision. */
export async function GET(
  _request: Request,
  { params }: { params: Promise<{ reference: string }> },
) {
  const { reference } = await params;

  try {
    const booking = await getBooking(reference);
    return NextResponse.json(
      {
        reference: booking.reference,
        status: booking.status,
        quantity: booking.quantity,
        amount: booking.amount,
        name: booking.name,
        expiresAt: booking.expiresAt,
        ticketNo: booking.ticketNo,
        ticketId: booking.ticketId,
        ticketUrl: booking.ticketId ? `/api/tickets/${booking.ticketId}` : null,
        claimedAt: booking.claim?.claimedAt ?? null,
        approvedAt: booking.approvedAt ?? null,
        rejectionReason: booking.rejectionReason ?? null,
      },
      { headers: { "Cache-Control": "no-store" } },
    );
  } catch (error) {
    if (error instanceof BookError) {
      return NextResponse.json({ error: error.message }, { status: error.status });
    }
    return NextResponse.json({ error: "Could not read that booking." }, { status: 500 });
  }
}
