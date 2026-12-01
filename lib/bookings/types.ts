/**
 * Booking records for the Doomsday screening.
 *
 * The whole payment protocol lives on this shape: a seat lock expires after 20
 * minutes, a transfer claim moves the booking to the exec queue, and only an
 * authenticated exec decision can mint a ticket number.
 */

export type BookingStatus =
  | "PENDING_PAYMENT"
  | "AWAITING_EXEC_APPROVAL"
  | "CONFIRMED"
  | "REJECTED"
  | "EXPIRED"
  | "CHECKED_IN";

export type Claim = {
  senderName: string;
  note?: string;
  /** Optional receipt image as a data URL, capped on the server. */
  receipt?: string;
  claimedAt: string;
  ip: string;
};

export type Booking = {
  /** Deterministic, human-readable narration code, e.g. OV-492A. */
  reference: string;
  /** Assigned at approval, in order of purchase. 1 is the first buyer. */
  ticketNo: number | null;
  /** Signed ticket identity, e.g. TKT-OV-8841-X9. */
  ticketId: string | null;
  eventId: string;
  name: string;
  email: string;
  phone: string;
  quantity: number;
  /** Exact Naira total. 6,500 per seat, no decimals. */
  amount: number;
  status: BookingStatus;
  seatLabel: string;
  createdAt: string;
  /** When the public seat lock lapses (20 minutes after booking). */
  expiresAt: string;
  claim?: Claim;
  approvedBy?: string;
  approvedAt?: string;
  rejectedBy?: string;
  rejectedAt?: string;
  rejectionReason?: string;
  checkedInAt?: string;
  /** Mail provider message id, when the ticket email actually left. */
  emailId?: string;
};

export type PushSubscriptionRecord = {
  endpoint: string;
  keys: { p256dh: string; auth: string };
  email: string;
  createdAt: string;
};

/** The single stored document. Written with compare-and-swap, never in place. */
export type VaultDoc = {
  bookings: Booking[];
  push: PushSubscriptionRecord[];
  nextTicketNo: number;
};

export function emptyDoc(): VaultDoc {
  return { bookings: [], push: [], nextTicketNo: 1 };
}
