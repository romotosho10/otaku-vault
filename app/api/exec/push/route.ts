import { NextResponse } from "next/server";
import { currentExec } from "@/lib/bookings/session";
import { removePushSubscription, savePushSubscription } from "@/lib/bookings/store";
import { pushConfigured, vapidPublicKey } from "@/lib/bookings/push";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

/** The public half of the VAPID pair, so an exec device can subscribe. */
export async function GET() {
  const exec = await currentExec();
  if (!exec) {
    return NextResponse.json({ error: "Sign in as an exec." }, { status: 401 });
  }
  return NextResponse.json(
    { key: vapidPublicKey(), configured: pushConfigured() },
    { headers: { "Cache-Control": "no-store" } },
  );
}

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

  const subscription = body.subscription as
    | { endpoint?: string; keys?: { p256dh?: string; auth?: string } }
    | undefined;

  if (!subscription?.endpoint || !subscription.keys?.p256dh || !subscription.keys?.auth) {
    return NextResponse.json({ error: "That subscription is incomplete." }, { status: 400 });
  }

  const devices = await savePushSubscription({
    endpoint: subscription.endpoint,
    keys: { p256dh: subscription.keys.p256dh, auth: subscription.keys.auth },
    email: exec,
    createdAt: new Date().toISOString(),
  });

  return NextResponse.json({ ok: true, devices }, { headers: { "Cache-Control": "no-store" } });
}

export async function DELETE(request: Request) {
  const exec = await currentExec();
  if (!exec) {
    return NextResponse.json({ error: "Sign in as an exec." }, { status: 401 });
  }

  let endpoint = "";
  try {
    const body = (await request.json()) as { endpoint?: string };
    endpoint = String(body.endpoint ?? "");
  } catch {
    endpoint = "";
  }
  if (!endpoint) {
    return NextResponse.json({ error: "Missing endpoint." }, { status: 400 });
  }

  const devices = await removePushSubscription(endpoint);
  return NextResponse.json({ ok: true, devices }, { headers: { "Cache-Control": "no-store" } });
}
