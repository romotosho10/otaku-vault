import { NextResponse } from "next/server";
import { currentExec } from "@/lib/bookings/session";
import { getBooking, BookError, markEmailed } from "@/lib/bookings/store";
import { sendTicketEmail } from "@/lib/bookings/mail";
import { formatTicketNo } from "@/lib/bookings/refs";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

/**
 * Send the buyer's ticket again.
 *
 * A lost mail, a wrong address or a sender that was not set up yet can all be
 * fixed with one tap here. Only a booking that already has a ticket can be
 * re-sent, so this can never mint a second pass.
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

  const reference = String(body.reference ?? "").trim().toUpperCase();
  if (!reference) {
    return NextResponse.json({ error: "Missing booking reference." }, { status: 400 });
  }

  try {
    const booking = await getBooking(reference);

    if (booking.status !== "CONFIRMED" && booking.status !== "CHECKED_IN") {
      return NextResponse.json(
        { error: "Approve the claim first. There is no ticket to send yet." },
        { status: 409 },
      );
    }

    if (!booking.ticketId) {
      return NextResponse.json({ error: "That booking has no ticket." }, { status: 409 });
    }

    const emailId = await sendTicketEmail(booking);
    await markEmailed(booking.reference, emailId ?? undefined).catch(() => null);

    if (!emailId) {
      return NextResponse.json(
        {
          error:
            "The mail did not leave. Check GMAIL_USER and GMAIL_APP_PASSWORD in Vercel, then try again.",
        },
        { status: 502 },
      );
    }

    return NextResponse.json(
      {
        ok: true,
        reference: booking.reference,
        ticketLabel: formatTicketNo(booking.ticketNo),
        ticketId: booking.ticketId,
        sentTo: booking.email,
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
    return NextResponse.json({ error: "Could not send that mail." }, { status: 500 });
  }
}
