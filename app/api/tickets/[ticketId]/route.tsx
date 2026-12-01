import { NextResponse } from "next/server";
import { bookingByTicketId } from "@/lib/bookings/store";
import { renderTicketPng, ticketFilename } from "@/lib/bookings/render-ticket";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

/**
 * The rendered ticket. Generated from the booking row on every request, so the
 * image always matches what the database says — a buyer cannot edit their copy.
 */
export async function GET(
  request: Request,
  { params }: { params: Promise<{ ticketId: string }> },
) {
  const { ticketId } = await params;

  if (!/^TKT-OV-[A-Z0-9]{4}-[A-Z0-9]{4}$/i.test(ticketId)) {
    return NextResponse.json({ error: "Unknown ticket." }, { status: 404 });
  }

  const booking = await bookingByTicketId(ticketId.toUpperCase()).catch(() => null);
  if (!booking) {
    return NextResponse.json({ error: "Unknown ticket." }, { status: 404 });
  }

  try {
    const png = await renderTicketPng(booking);
    const download = new URL(request.url).searchParams.get("download") === "1";

    return new NextResponse(png, {
      headers: {
        "Content-Type": "image/png",
        "Cache-Control": "no-store",
        "Content-Disposition": `${download ? "attachment" : "inline"}; filename="${ticketFilename(booking)}"`,
      },
    });
  } catch {
    return NextResponse.json({ error: "Could not render that ticket." }, { status: 500 });
  }
}
