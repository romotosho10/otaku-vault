import { ordersDbConfigured } from "./config";

/**
 * Ticket order storage.
 *
 * Production uses Supabase's REST API with the service-role key, so the table is
 * never reachable from the browser (RLS is on and no policies are granted).
 * Without those env vars a process-local map keeps local development working;
 * it is not durable and must not be used in production.
 */

export type OrderStatus = "pending" | "paid" | "failed";

export type Order = {
  reference: string;
  eventId: string;
  name: string;
  email: string;
  phone: string;
  quantity: number;
  amount: number;
  code: string;
  status: OrderStatus;
  provider: "monnify" | "manual";
  transactionReference?: string;
  checkoutUrl?: string;
  createdAt: string;
  paidAt?: string;
};

type OrderRow = {
  reference: string;
  event_id: string;
  name: string;
  email: string;
  phone: string;
  quantity: number;
  amount: number;
  code: string;
  status: OrderStatus;
  provider: "monnify" | "manual";
  transaction_reference: string | null;
  checkout_url: string | null;
  created_at: string;
  paid_at: string | null;
};

const memory = (() => {
  const key = "__otakuVaultOrders";
  const scope = globalThis as unknown as Record<string, Map<string, Order> | undefined>;
  if (!scope[key]) scope[key] = new Map<string, Order>();
  return scope[key] as Map<string, Order>;
})();

function headers(): Record<string, string> {
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY!.trim();
  return {
    apikey: key,
    Authorization: `Bearer ${key}`,
    "Content-Type": "application/json",
  };
}

function base(): string {
  return process.env.SUPABASE_URL!.trim().replace(/\/+$/, "");
}

function toOrder(row: OrderRow): Order {
  return {
    reference: row.reference,
    eventId: row.event_id,
    name: row.name,
    email: row.email,
    phone: row.phone,
    quantity: row.quantity,
    amount: Number(row.amount),
    code: row.code,
    status: row.status,
    provider: row.provider,
    transactionReference: row.transaction_reference ?? undefined,
    checkoutUrl: row.checkout_url ?? undefined,
    createdAt: row.created_at,
    paidAt: row.paid_at ?? undefined,
  };
}

function toRow(order: Order): OrderRow {
  return {
    reference: order.reference,
    event_id: order.eventId,
    name: order.name,
    email: order.email,
    phone: order.phone,
    quantity: order.quantity,
    amount: order.amount,
    code: order.code,
    status: order.status,
    provider: order.provider,
    transaction_reference: order.transactionReference ?? null,
    checkout_url: order.checkoutUrl ?? null,
    created_at: order.createdAt,
    paid_at: order.paidAt ?? null,
  };
}

export async function createOrder(order: Order): Promise<Order> {
  if (!ordersDbConfigured()) {
    memory.set(order.reference, order);
    return order;
  }

  const response = await fetch(`${base()}/rest/v1/orders`, {
    method: "POST",
    headers: { ...headers(), Prefer: "return=representation" },
    cache: "no-store",
    signal: AbortSignal.timeout(10_000),
    body: JSON.stringify(toRow(order)),
  });

  if (!response.ok) {
    throw new Error(`Could not store order (${response.status})`);
  }

  return order;
}

export async function getOrder(reference: string): Promise<Order | null> {
  if (!ordersDbConfigured()) return memory.get(reference) ?? null;

  const response = await fetch(
    `${base()}/rest/v1/orders?reference=eq.${encodeURIComponent(reference)}&select=*&limit=1`,
    { headers: headers(), cache: "no-store", signal: AbortSignal.timeout(10_000) },
  );

  if (!response.ok) throw new Error(`Could not read order (${response.status})`);
  const rows = (await response.json()) as OrderRow[];
  return rows.length ? toOrder(rows[0]) : null;
}

export async function updateOrder(reference: string, patch: Partial<Order>): Promise<Order | null> {
  const current = await getOrder(reference);
  if (!current) return null;

  const next: Order = { ...current, ...patch, reference: current.reference };

  if (!ordersDbConfigured()) {
    memory.set(reference, next);
    return next;
  }

  const patchRow: Partial<OrderRow> = {};
  if (patch.status !== undefined) patchRow.status = patch.status;
  if (patch.paidAt !== undefined) patchRow.paid_at = patch.paidAt;
  if (patch.checkoutUrl !== undefined) patchRow.checkout_url = patch.checkoutUrl;
  if (patch.transactionReference !== undefined) patchRow.transaction_reference = patch.transactionReference;

  const response = await fetch(`${base()}/rest/v1/orders?reference=eq.${encodeURIComponent(reference)}`, {
    method: "PATCH",
    headers: { ...headers(), Prefer: "return=representation" },
    cache: "no-store",
    signal: AbortSignal.timeout(10_000),
    body: JSON.stringify(patchRow),
  });

  if (!response.ok) throw new Error(`Could not update order (${response.status})`);
  return next;
}
