import { NextResponse } from "next/server";
import { currentExec } from "@/lib/bookings/session";
import { BookError, rejectBooking } from "@/lib/bookings/store";
import { notifyExecTeam } from "@/lib/bookings/notify";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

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
  const reason = String(body.reason ?? "").trim();

  if (!reference) {
    return NextResponse.json({ error: "Missing booking reference." }, { status: 400 });
  }
  if (reason.length < 3) {
    return NextResponse.json(
      { error: "Add a reason so the buyer knows what went wrong." },
      { status: 400 },
    );
  }

  try {
    const booking = await rejectBooking(reference, exec, reason);

    // The exec team sees the rejection too, so nobody chases a dead claim.
    await notifyExecTeam(booking, "rejected").catch(() => null);

    return NextResponse.json(
      {
        ok: true,
        reference: booking.reference,
        rejectionReason: booking.rejectionReason,
        rejectedBy: booking.rejectedBy,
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
    return NextResponse.json({ error: "Could not reject that claim." }, { status: 500 });
  }
}
