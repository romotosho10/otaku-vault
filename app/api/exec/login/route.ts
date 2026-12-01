import { NextResponse } from "next/server";
import { cookies } from "next/headers";
import { checkPassword, EXEC_COOKIE, sessionCookie } from "@/lib/bookings/session";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

/** No passcode is ever rendered on screen; wrong email and wrong password look alike. */
const attempts = new Map<string, number[]>();

export async function POST(request: Request) {
  const ip =
    request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ||
    request.headers.get("x-real-ip") ||
    "local";

  const now = Date.now();
  const recent = (attempts.get(ip) ?? []).filter((time) => now - time < 10 * 60_000);
  recent.push(now);
  attempts.set(ip, recent);
  if (recent.length > 12) {
    return NextResponse.json(
      { error: "Too many attempts. Wait ten minutes and try again." },
      { status: 429 },
    );
  }

  let body: Record<string, unknown>;
  try {
    body = (await request.json()) as Record<string, unknown>;
  } catch {
    return NextResponse.json({ error: "Invalid request body." }, { status: 400 });
  }

  const email = String(body.email ?? "").trim().toLowerCase();
  const password = String(body.password ?? "");

  if (!email || !password || !checkPassword(password, email)) {
    return NextResponse.json(
      { error: "That email and password combination is not on the exec list." },
      { status: 401 },
    );
  }

  const cookie = sessionCookie(email);
  const jar = await cookies();
  jar.set(cookie.name, cookie.value, cookie.options as Parameters<typeof jar.set>[2]);

  return NextResponse.json(
    { ok: true, email },
    { headers: { "Cache-Control": "no-store" } },
  );
}

export async function DELETE() {
  const jar = await cookies();
  jar.delete(EXEC_COOKIE);
  return NextResponse.json({ ok: true });
}
