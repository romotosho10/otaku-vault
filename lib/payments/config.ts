/** Payment configuration. Every value comes from the environment — never the client. */

export type MonnifyConfig = {
  apiKey: string;
  secretKey: string;
  contractCode: string;
  baseUrl: string;
  redirectUrl: string;
};

export function monnifyConfig(): MonnifyConfig {
  return {
    apiKey: process.env.MONNIFY_API_KEY?.trim() ?? "",
    secretKey: process.env.MONNIFY_SECRET_KEY?.trim() ?? "",
    contractCode: process.env.MONNIFY_CONTRACT_CODE?.trim() ?? "",
    baseUrl: (process.env.MONNIFY_BASE_URL?.trim() || "https://sandbox.monnify.com").replace(/\/+$/, ""),
    redirectUrl: process.env.MONNIFY_REDIRECT_URL?.trim() ?? "",
  };
}

/** True only when the three credentials Monnify needs are present. */
export function paymentsConfigured(): boolean {
  const config = monnifyConfig();
  return Boolean(config.apiKey && config.secretKey && config.contractCode);
}

export function mailConfigured(): boolean {
  return Boolean(process.env.RESEND_API_KEY?.trim());
}

export function ordersDbConfigured(): boolean {
  return Boolean(process.env.SUPABASE_URL?.trim() && process.env.SUPABASE_SERVICE_ROLE_KEY?.trim());
}
