import { createHmac, timingSafeEqual } from "node:crypto";
import { monnifyConfig } from "./config";

/**
 * Minimal Monnify REST client.
 *
 * Auth tokens are cached until just before they expire. Nothing here is ever
 * called from the browser: the API key and secret key stay on the server.
 */

type CachedToken = { value: string; expiresAt: number };

let cachedToken: CachedToken | null = null;

type MonnifyEnvelope<T> = {
  requestSuccessful?: boolean;
  responseMessage?: string;
  responseBody?: T;
};

function authHeader(): string {
  const { apiKey, secretKey } = monnifyConfig();
  return `Basic ${Buffer.from(`${apiKey}:${secretKey}`).toString("base64")}`;
}

async function getToken(): Promise<string> {
  if (cachedToken && cachedToken.expiresAt > Date.now() + 30_000) return cachedToken.value;

  const { baseUrl } = monnifyConfig();
  const response = await fetch(`${baseUrl}/api/v1/auth/login`, {
    method: "POST",
    headers: { Authorization: authHeader(), "Content-Type": "application/json" },
    cache: "no-store",
    signal: AbortSignal.timeout(12_000),
  });

  const payload = (await response.json().catch(() => null)) as
    | MonnifyEnvelope<{ accessToken?: string; expiresIn?: number }>
    | null;

  const token = payload?.responseBody?.accessToken;
  if (!response.ok || !payload?.requestSuccessful || !token) {
    throw new Error(payload?.responseMessage || `Monnify auth failed (${response.status})`);
  }

  const ttl = Number(payload.responseBody?.expiresIn ?? 3600) * 1000;
  cachedToken = { value: token, expiresAt: Date.now() + Math.max(ttl, 60_000) };
  return token;
}

export type InitInput = {
  reference: string;
  amount: number;
  customerName: string;
  customerEmail: string;
  description: string;
};

export type InitResult = {
  checkoutUrl: string;
  transactionReference: string;
};

export async function initializeTransaction(input: InitInput): Promise<InitResult> {
  const config = monnifyConfig();
  const token = await getToken();

  const response = await fetch(`${config.baseUrl}/api/v2/transactions/initialize`, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${token}`,
      "Content-Type": "application/json",
    },
    cache: "no-store",
    signal: AbortSignal.timeout(15_000),
    body: JSON.stringify({
      amount: input.amount,
      customerName: input.customerName,
      customerEmail: input.customerEmail,
      paymentReference: input.reference,
      paymentDescription: input.description,
      currencyCode: "NGN",
      contractCode: config.contractCode,
      redirectUrl: config.redirectUrl || undefined,
      paymentMethods: ["CARD", "ACCOUNT_TRANSFER"],
    }),
  });

  const payload = (await response.json().catch(() => null)) as
    | MonnifyEnvelope<{ checkoutUrl?: string; transactionReference?: string }>
    | null;

  const body = payload?.responseBody;
  if (!response.ok || !payload?.requestSuccessful || !body?.checkoutUrl) {
    throw new Error(payload?.responseMessage || `Monnify checkout failed (${response.status})`);
  }

  return {
    checkoutUrl: body.checkoutUrl,
    transactionReference: body.transactionReference ?? "",
  };
}

export type VerifiedTransaction = {
  paymentStatus: string;
  amountPaid: number;
  /** The amount the transaction was opened for, paid or not. */
  amount: number;
  transactionReference: string;
  paymentReference: string;
};

export async function verifyTransaction(reference: string): Promise<VerifiedTransaction | null> {
  const config = monnifyConfig();
  const token = await getToken();

  const response = await fetch(
    `${config.baseUrl}/api/v2/transactions/verify?paymentReference=${encodeURIComponent(reference)}`,
    {
      headers: { Authorization: `Bearer ${token}` },
      cache: "no-store",
      signal: AbortSignal.timeout(12_000),
    },
  );

  const payload = (await response.json().catch(() => null)) as
    | MonnifyEnvelope<{
        paymentStatus?: string;
        amountPaid?: number;
        amount?: number;
        totalPayable?: number;
        transactionReference?: string;
        paymentReference?: string;
      }>
    | null;

  const body = payload?.responseBody;
  if (!response.ok || !payload?.requestSuccessful || !body?.paymentStatus) return null;

  return {
    paymentStatus: String(body.paymentStatus).toUpperCase(),
    amountPaid: Number(body.amountPaid ?? 0),
    amount: Number(body.amount ?? body.totalPayable ?? 0),
    transactionReference: body.transactionReference ?? "",
    paymentReference: body.paymentReference ?? reference,
  };
}

/**
 * Monnify signs webhook bodies with HMAC-SHA512 using the secret key and sends
 * the digest in the `monnify-signature` header. Compared in constant time.
 */
export function verifyWebhookSignature(rawBody: string, signature: string | null): boolean {
  const secret = process.env.MONNIFY_WEBHOOK_SECRET?.trim() || monnifyConfig().secretKey;
  if (!secret || !signature) return false;

  const expected = createHmac("sha512", secret).update(rawBody, "utf8").digest("hex");
  const given = signature.trim().toLowerCase();
  if (given.length !== expected.length) return false;

  try {
    return timingSafeEqual(Buffer.from(given, "hex"), Buffer.from(expected, "hex"));
  } catch {
    return false;
  }
}
