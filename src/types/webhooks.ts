export interface WebhookHeaders {
  "x-signature-ed25519": string;
  "x-signature-timestamp": string;
}

/** Payloads are intentionally open because ER:LC does not publish a stable event schema. */
export type WebhookEvent = Record<string, unknown>;
