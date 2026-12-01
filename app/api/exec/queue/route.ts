import { NextResponse } from "next/server";
import { currentExec } from "@/lib/bookings/session";
import { loadQueue } from "@/lib/bookings/store";
import { storageMode } from "@/lib/bookings/db";
import { pushConfigured } from "@/lib/bookings/push";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

/** The confirmation queue. Server-side role check on every request. */
export async function GET() {
  const email = await currentExec();
  if (!email) {
    return NextResponse.json({ error: "Sign in as an exec." }, { status: 401 });
  }

  const queue = await loadQueue();

  return NextResponse.json(
    {
      email,
      storage: storageMode(),
      push: { configured: pushConfigured() },
      ...queue,
    },
    { headers: { "Cache-Control": "no-store" } },
  );
}
