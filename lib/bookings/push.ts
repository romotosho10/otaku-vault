import * as webpush from "web-push";
import { site, siteOrigin } from "@/lib/site";
import { removePushSubscription, pushSubscriptions } from "./store";
import type { Booking } from "./types";

/**
 * Lock-screen alerts for the exec team. Dead endpoints (404/410) are pruned the
 * moment a push service rejects them, so the list never fills with silent
 * phones.
 */

export function pushConfigured(): boolean {
  return Boolean(
    process.env.VAPID_PUBLIC_KEY?.trim() && process.env.VAPID_PRIVATE_KEY?.trim(),
  );
}

export function vapidPublicKey(): string {
  return process.env.VAPID_PUBLIC_KEY?.trim() ?? "";
}

let ready = false;

function prepare() {
  if (ready || !pushConfigured()) return;
  webpush.setVapidDetails(
    process.env.VAPID_SUBJECT?.trim() || `mailto:${site.email}`,
    process.env.VAPID_PUBLIC_KEY!.trim(),
    process.env.VAPID_PRIVATE_KEY!.trim(),
  );
  ready = true;
}

export type PushResult = { sent: number; pruned: number; failed: number; devices: number };

export async function notifyExecs(booking: Booking): Promise<PushResult> {
  const result: PushResult = { sent: 0, pruned: 0, failed: 0, devices: 0 };
  if (!pushConfigured()) return result;

  prepare();
  const subs = await pushSubscriptions();
  result.devices = subs.length;

  const amount = `₦${booking.amount.toLocaleString("en-NG")}`;
  const payload = JSON.stringify({
    title: `New transfer claim · ${booking.reference}`,
    body: `${amount} · Sender: ${booking.claim?.senderName ?? booking.name} · ${booking.email}`,
    reference: booking.reference,
    url: `${siteOrigin}/exec/queue?ref=${booking.reference}`,
    tag: booking.reference,
  });

  await Promise.all(
    subs.map(async (subscription) => {
      try {
        await webpush.sendNotification(
          { endpoint: subscription.endpoint, keys: subscription.keys },
          payload,
          { TTL: 900 },
        );
        result.sent += 1;
      } catch (error) {
        const status = (error as { statusCode?: number }).statusCode;
        if (status === 404 || status === 410) {
          await removePushSubscription(subscription.endpoint).catch(() => null);
          result.pruned += 1;
        } else {
          result.failed += 1;
        }
      }
    }),
  );

  return result;
}
