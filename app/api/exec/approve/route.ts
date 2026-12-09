import { NextResponse } from "next/server";
import { currentExec } from "@/lib/bookings/session";
import { approveBooking, BookError, markEmailed } from "@/lib/bookings/store";
import { sendTicketEmail } from "@/lib/bookings/mail";
import { notifyExecTeam } from "@/lib/bookings/notify";
import { formatTicketNo } from "@/lib/bookings/refs";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

/**
 * One-tap approval.
 *
 * The session is re-checked here, the booking transition happens inside the
 * compare-and-swap, and only the request that actually flipped the row sends
 * the email. A double-tap or a second exec sees `already: true`.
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
    const { booking, already } = await approveBooking(reference, exec);

    if (already) {
      return NextResponse.json(
        {
          ok: true,
          already: true,
          reference: booking.reference,
          ticketNo: booking.ticketNo,
          ticketId: booking.ticketId,
          approvedBy: booking.approvedBy,
          approvedAt: booking.approvedAt,
        },
        { headers: { "Cache-Control": "no-store" } },
      );
    }

    const emailId = await sendTicketEmail(booking).catch(() => null);
    await markEmailed(booking.reference, emailId ?? undefined).catch(() => null);

    // The gc and the exec inbox both get the issued ticket, so the confirmation
    // is in the group chat and in mail even when the buyer's mail bounces.
    const alerts = await notifyExecTeam(booking, "confirmed").catch(() => null);

    return NextResponse.json(
      {
        ok: true,
        already: false,
        reference: booking.reference,
        ticketNo: booking.ticketNo,
        ticketLabel: formatTicketNo(booking.ticketNo),
        ticketId: booking.ticketId,
        ticketUrl: `/api/tickets/${booking.ticketId}`,
        emailed: Boolean(emailId),
        /** Who the buyer's copy actually went to, so the desk can confirm it. */
        sentTo: booking.email,
        notified: {
          email: alerts?.email ?? false,
          whatsapp: alerts?.whatsapp ?? false,
        },
        approvedBy: booking.approvedBy,
        approvedAt: booking.approvedAt,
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
    return NextResponse.json({ error: "Could not approve that claim." }, { status: 500 });
  }
}
