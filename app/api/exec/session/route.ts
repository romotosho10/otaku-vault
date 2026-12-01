import { NextResponse } from "next/server";
import { currentExec } from "@/lib/bookings/session";
import { storageMode } from "@/lib/bookings/db";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET() {
  const email = await currentExec();
  return NextResponse.json(
    { email, storage: storageMode() },
    { headers: { "Cache-Control": "no-store" } },
  );
}
