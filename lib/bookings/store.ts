import { doomsday } from "@/lib/event";
import { ticketDesk } from "@/lib/site";
import { mutate, readDoc } from "./db";
import { bookingRef, newTicketId, readTicketCode } from "./refs";
import type { Booking, BookingStatus, PushSubscriptionRecord, VaultDoc } from "./types";

/**
 * The seat desk. Every mutation re-checks the booking's state inside the
 * compare-and-swap, so a double-tapped Approve or two execs racing the same
 * claim can only ever mint one ticket.
 */

const LOCK_MS = ticketDesk.paymentWindowMinutes * 60_000;
const GRACE_MS = ticketDesk.graceMinutes * 60_000;

export class BookError extends Error {
  code: string;
  status: number;

  constructor(code: string, message: string, status = 400) {
    super(message);
    this.code = code;
    this.status = status;
  }
}

const ACTIVE: BookingStatus[] = [
  "PENDING_PAYMENT",
  "AWAITING_EXEC_APPROVAL",
  "CONFIRMED",
  "CHECKED_IN",
];

/** Flips lapsed locks to EXPIRED and forgets ones older than the grace window. */
function sweep(doc: VaultDoc, now: number): VaultDoc {
  const bookings = doc.bookings
    .map((booking) => {
      if (booking.status === "PENDING_PAYMENT" && Date.parse(booking.expiresAt) <= now) {
        return { ...booking, status: "EXPIRED" as BookingStatus };
      }
      return booking;
    })
    .filter((booking) => {
      if (booking.status !== "EXPIRED" && booking.status !== "REJECTED") return true;
      return now - Date.parse(booking.expiresAt) < GRACE_MS;
    });

  return { ...doc, bookings };
}

/** Seats held or sold. A lapsed lock is not counted until an exec revives it. */
function seatsUsed(doc: VaultDoc, ignoreReference?: string): number {
  return doc.bookings
    .filter((booking) => booking.reference !== ignoreReference && ACTIVE.includes(booking.status))
    .reduce((total, booking) => total + booking.quantity, 0);
}

export function seatsLeft(doc: VaultDoc): number {
  return Math.max(0, doomsday.capacity - seatsUsed(doc));
}

function find(doc: VaultDoc, reference: string): Booking {
  const booking = doc.bookings.find(
    (entry) => entry.reference.toUpperCase() === reference.trim().toUpperCase(),
  );
  if (!booking) throw new BookError("not_found", "That booking reference does not exist.", 404);
  return booking;
}

export type CreateInput = {
  name: string;
  email: string;
  phone: string;
  quantity: number;
  eventId?: string;
};

export async function createBooking(input: CreateInput): Promise<Booking> {
  const now = Date.now();
  const quantity = Math.max(1, Math.min(doomsday.seatsPerBooking, Math.round(input.quantity) || 1));

  return mutate((doc) => {
    const next = sweep(doc, now);
    const left = seatsLeft(next);

    if (left < quantity) {
      throw new BookError(
        "sold_out",
        left === 0
          ? "This screening is sold out. Join the WhatsApp group for returns."
          : `Only ${left} seat${left === 1 ? "" : "s"} left on this desk.`,
        409,
      );
    }

    const taken = new Set(next.bookings.map((booking) => booking.reference));
    let reference = bookingRef();
    for (let i = 0; i < 24 && taken.has(reference); i += 1) reference = bookingRef();

    const booking: Booking = {
      reference,
      ticketNo: null,
      ticketId: null,
      eventId: input.eventId || doomsday.id,
      name: input.name.trim(),
      email: input.email.trim().toLowerCase(),
      phone: input.phone.trim(),
      quantity,
      amount: ticketDesk.price * quantity,
      status: "PENDING_PAYMENT",
      seatLabel: "General",
      createdAt: new Date(now).toISOString(),
      expiresAt: new Date(now + LOCK_MS).toISOString(),
    };

    return {
      doc: { ...next, bookings: [booking, ...next.bookings] },
      result: booking,
    };
  });
}

export async function getBooking(reference: string): Promise<Booking> {
  const now = Date.now();
  return mutate((doc) => {
    const next = sweep(doc, now);
    const booking = find(next, reference);
    return {
      doc: next,
      result: next.bookings.find((entry) => entry.reference === booking.reference) as Booking,
    };
  });
}

export async function claimTransfer(
  reference: string,
  input: { senderName: string; note?: string; receipt?: string; ip: string },
): Promise<Booking> {
  const now = Date.now();

  return mutate((doc) => {
    const next = sweep(doc, now);
    const booking = find(next, reference);
    const current = next.bookings.find((entry) => entry.reference === booking.reference)!;

    if (current.status === "CONFIRMED" || current.status === "CHECKED_IN") {
      return { doc: next, result: current };
    }
    if (current.status === "REJECTED") {
      throw new BookError(
        "rejected",
        "This booking was rejected. Start a new one or ask an exec in the group.",
        409,
      );
    }
    if (current.status === "EXPIRED" && now > Date.parse(current.expiresAt) + GRACE_MS) {
      throw new BookError(
        "expired",
        "This seat lock has lapsed. Book again — the exec team cannot approve it any more.",
        409,
      );
    }

    const claimed: Booking = {
      ...current,
      status: "AWAITING_EXEC_APPROVAL",
      // A late claim inside the grace window re-locks the seat for the exec.
      expiresAt:
        current.status === "EXPIRED"
          ? new Date(now + LOCK_MS).toISOString()
          : current.expiresAt,
      claim: {
        senderName: input.senderName.trim(),
        note: input.note?.trim() || undefined,
        receipt: input.receipt,
        claimedAt: new Date(now).toISOString(),
        ip: input.ip,
      },
    };

    return {
      doc: {
        ...next,
        bookings: next.bookings.map((entry) =>
          entry.reference === claimed.reference ? claimed : entry,
        ),
      },
      result: claimed,
    };
  });
}

export type ApprovalResult = {
  booking: Booking;
  /** True when this request arrived after the booking was already approved. */
  already: boolean;
};

export async function approveBooking(
  reference: string,
  execEmail: string,
): Promise<ApprovalResult> {
  const now = Date.now();

  return mutate<ApprovalResult>((doc) => {
    const next = sweep(doc, now);
    const found = find(next, reference);
    const booking = next.bookings.find((entry) => entry.reference === found.reference)!;

    // Idempotency: a second tap sees the first decision and exits cleanly.
    if (booking.status === "CONFIRMED" || booking.status === "CHECKED_IN") {
      return { doc: next, result: { booking, already: true } };
    }
    if (booking.status === "REJECTED") {
      throw new BookError("rejected", "That booking was already rejected.", 409);
    }
    if (booking.status === "PENDING_PAYMENT") {
      throw new BookError(
        "not_claimed",
        "No transfer has been claimed for this booking yet.",
        409,
      );
    }
    if (booking.status === "EXPIRED") {
      const graceLeft = Date.parse(booking.expiresAt) + GRACE_MS - now;
      if (graceLeft <= 0) {
        throw new BookError(
          "expired",
          "This booking lapsed more than two hours ago. Ask the buyer to book again.",
          409,
        );
      }
      if (seatsUsed(next, booking.reference) + booking.quantity > doomsday.capacity) {
        throw new BookError(
          "seat_taken",
          "The seat was resold while this transfer was late. Reassign it manually.",
          409,
        );
      }
    }

    const approved: Booking = {
      ...booking,
      status: "CONFIRMED",
      ticketNo: next.nextTicketNo,
      ticketId: booking.ticketId ?? newTicketId(),
      approvedBy: execEmail,
      approvedAt: new Date(now).toISOString(),
    };

    return {
      doc: {
        ...next,
        nextTicketNo: next.nextTicketNo + 1,
        bookings: next.bookings.map((entry) =>
          entry.reference === approved.reference ? approved : entry,
        ),
      },
      result: { booking: approved, already: false },
    };
  });
}

export async function rejectBooking(
  reference: string,
  execEmail: string,
  reason: string,
): Promise<Booking> {
  const now = Date.now();

  return mutate((doc) => {
    const next = sweep(doc, now);
    const found = find(next, reference);
    const booking = next.bookings.find((entry) => entry.reference === found.reference)!;

    if (booking.status === "CONFIRMED" || booking.status === "CHECKED_IN") {
      throw new BookError("confirmed", "This ticket is already confirmed.", 409);
    }

    const rejected: Booking = {
      ...booking,
      status: "REJECTED",
      rejectedBy: execEmail,
      rejectedAt: new Date(now).toISOString(),
      rejectionReason: reason.trim().slice(0, 240) || "No transfer found.",
    };

    return {
      doc: {
        ...next,
        bookings: next.bookings.map((entry) =>
          entry.reference === rejected.reference ? rejected : entry,
        ),
      },
      result: rejected,
    };
  });
}

/** First scan wins; every later scan reports the original entry time. */
export async function checkIn(code: string, execEmail: string): Promise<Booking> {
  const ticketId = readTicketCode(code);
  if (!ticketId) {
    throw new BookError("bad_code", "That is not a valid Otaku Vault ticket code.", 400);
  }
  const now = Date.now();

  return mutate((doc) => {
    const next = sweep(doc, now);
    const booking = next.bookings.find((entry) => entry.ticketId === ticketId);
    if (!booking) throw new BookError("unknown_ticket", "No ticket matches that code.", 404);

    if (booking.status !== "CONFIRMED" && booking.status !== "CHECKED_IN") {
      throw new BookError("not_confirmed", "That ticket is not confirmed.", 409);
    }
    if (booking.status === "CHECKED_IN") {
      throw new BookError(
        "already_checked_in",
        `Already admitted at ${new Date(booking.checkedInAt ?? now).toLocaleTimeString("en-GB")}.`,
        409,
      );
    }

    const admitted: Booking = {
      ...booking,
      status: "CHECKED_IN",
      checkedInAt: new Date(now).toISOString(),
    };

    return {
      doc: {
        ...next,
        bookings: next.bookings.map((entry) =>
          entry.reference === admitted.reference ? admitted : entry,
        ),
      },
      result: { ...admitted, approvedBy: execEmail },
    };
  });
}

export type Queue = {
  pending: Booking[];
  recent: Booking[];
  stats: {
    seatsLeft: number;
    pendingCount: number;
    confirmedSeats: number;
    checkedIn: number;
    revenue: number;
  };
};

export async function loadQueue(): Promise<Queue> {
  const now = Date.now();
  const doc = await mutate((current) => {
    const next = sweep(current, now);
    return { doc: next, result: next };
  });

  const pending = doc.bookings
    .filter((booking) => booking.status === "AWAITING_EXEC_APPROVAL")
    .sort((a, b) => Date.parse(b.claim?.claimedAt ?? b.createdAt) - Date.parse(a.claim?.claimedAt ?? a.createdAt));

  const recent = doc.bookings
    .filter((booking) => booking.status !== "AWAITING_EXEC_APPROVAL")
    .sort((a, b) => Date.parse(b.approvedAt ?? b.checkedInAt ?? b.createdAt) - Date.parse(a.approvedAt ?? a.checkedInAt ?? a.createdAt))
    .slice(0, 40);

  const confirmed = doc.bookings.filter(
    (booking) => booking.status === "CONFIRMED" || booking.status === "CHECKED_IN",
  );

  return {
    pending,
    recent,
    stats: {
      seatsLeft: seatsLeft(doc),
      pendingCount: pending.length,
      confirmedSeats: confirmed.reduce((total, booking) => total + booking.quantity, 0),
      checkedIn: doc.bookings
        .filter((booking) => booking.status === "CHECKED_IN")
        .reduce((total, booking) => total + booking.quantity, 0),
      revenue: confirmed.reduce((total, booking) => total + booking.amount, 0),
    },
  };
}

/* ------------------------------------------------------- Push subscriptions */

export async function savePushSubscription(
  record: PushSubscriptionRecord,
): Promise<number> {
  return mutate((doc) => {
    const push = doc.push.filter((entry) => entry.endpoint !== record.endpoint);
    push.push(record);
    return { doc: { ...doc, push }, result: push.length };
  });
}

export async function removePushSubscription(endpoint: string): Promise<number> {
  return mutate((doc) => {
    const push = doc.push.filter((entry) => entry.endpoint !== endpoint);
    return { doc: { ...doc, push }, result: push.length };
  });
}

export async function pushSubscriptions(): Promise<PushSubscriptionRecord[]> {
  const doc = await readDoc();
  return doc.push;
}

/**
 * The buyer's way back in: a reference plus the address it was booked with. Both
 * have to match, so a guessed reference alone never exposes someone's ticket.
 */
export async function lookupBooking(reference: string, email: string): Promise<Booking> {
  const doc = await readDoc();
  const wanted = reference.trim().toUpperCase();
  const mail = email.trim().toLowerCase();

  const booking = doc.bookings.find(
    (entry) =>
      entry.reference.toUpperCase() === wanted && entry.email.trim().toLowerCase() === mail,
  );

  if (!booking) {
    throw new BookError(
      "not_found",
      "No booking matches that reference and email address. Check the reference in your bank narration.",
      404,
    );
  }

  return booking;
}

export async function bookingByTicketId(ticketId: string): Promise<Booking | null> {
  const doc = await readDoc();
  return doc.bookings.find((booking) => booking.ticketId === ticketId) ?? null;
}

export async function markEmailed(reference: string, emailId: string | undefined) {
  return mutate((doc) => ({
    doc: {
      ...doc,
      bookings: doc.bookings.map((booking) =>
        booking.reference === reference ? { ...booking, emailId } : booking,
      ),
    },
    result: true,
  }));
}
