import { createPublicKey, verify } from "node:crypto";
import type { WebhookEvent } from "./types/webhooks.js";

export const EVENT_WEBHOOK_PUBLIC_KEY =
  "MCowBQYDK2VwAyEAjSICb9pp0kHizGQtdG8ySWsDChfGqi+gyFCttigBNOA=";

/** Error thrown when ER:LC webhook headers, signatures, or payloads are invalid. */
export class WebhookVerificationError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "WebhookVerificationError";
  }
}

type HeaderSource = Headers | Record<string, string | string[] | undefined>;

function getHeader(headers: HeaderSource, name: string): string | undefined {
  if (headers instanceof Headers) return headers.get(name) ?? undefined;
  const entry = Object.entries(headers).find(([key]) => key.toLowerCase() === name);
  const value = entry?.[1];
  return Array.isArray(value) ? value[0] : value;
}

function signatureInputs(headers: HeaderSource): { signature: Uint8Array; timestamp: string } {
  const timestamp = getHeader(headers, "x-signature-timestamp");
  const signatureHex = getHeader(headers, "x-signature-ed25519");
  if (!timestamp || !signatureHex) {
    throw new WebhookVerificationError("Missing ER:LC webhook signature headers");
  }
  if (!/^[a-f\d]{128}$/i.test(signatureHex)) {
    throw new WebhookVerificationError("Malformed ER:LC Ed25519 signature");
  }
  return { timestamp, signature: Buffer.from(signatureHex, "hex") };
}

export interface VerifyWebhookOptions {
  /** Optional maximum signature age used by the consumer to reduce replay risk. */
  maxAgeMs?: number;
  /** Current Unix time in milliseconds. Intended for deterministic verification tests. */
  now?: number;
}

/**
 * Verifies an ER:LC Ed25519 webhook signature against the exact raw body bytes.
 * Throws for missing or malformed signature headers and returns `false` for a
 * well-formed signature that is invalid or outside the optional replay window.
 */
export function verifyEventWebhookSignature(
  rawBody: Uint8Array,
  headers: HeaderSource,
  options: VerifyWebhookOptions = {},
): boolean {
  const { timestamp, signature } = signatureInputs(headers);
  if (options.maxAgeMs !== undefined) {
    const numeric = Number(timestamp);
    const timestampMs = numeric < 1_000_000_000_000 ? numeric * 1_000 : numeric;
    if (
      !Number.isFinite(timestampMs) ||
      Math.abs((options.now ?? Date.now()) - timestampMs) > options.maxAgeMs
    ) {
      return false;
    }
  }
  const message = Buffer.concat([Buffer.from(timestamp, "utf8"), Buffer.from(rawBody)]);
  const publicKey = createPublicKey({
    key: Buffer.from(EVENT_WEBHOOK_PUBLIC_KEY, "base64"),
    format: "der",
    type: "spki",
  });
  return verify(null, message, publicKey, signature);
}

/**
 * Verifies an ER:LC webhook and throws {@link WebhookVerificationError} when invalid.
 * Pass the body bytes exactly as received; parsed and re-serialized JSON is unsafe.
 */
export function assertEventWebhookSignature(
  rawBody: Uint8Array,
  headers: HeaderSource,
  options?: VerifyWebhookOptions,
): void {
  if (!verifyEventWebhookSignature(rawBody, headers, options)) {
    throw new WebhookVerificationError("Invalid ER:LC webhook signature");
  }
}

/**
 * Verifies an ER:LC webhook before parsing its raw JSON body.
 * No payload is returned unless the Ed25519 signature is valid.
 */
export function parseEventWebhook<T extends WebhookEvent = WebhookEvent>(
  rawBody: Uint8Array,
  headers: HeaderSource,
  options?: VerifyWebhookOptions,
): T {
  assertEventWebhookSignature(rawBody, headers, options);
  try {
    return JSON.parse(Buffer.from(rawBody).toString("utf8")) as T;
  } catch (cause) {
    throw new WebhookVerificationError(
      `ER:LC webhook body is not valid JSON${cause instanceof Error ? `: ${cause.message}` : ""}`,
    );
  }
}
