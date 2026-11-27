export type FetchLike = (input: string | URL | Request, init?: RequestInit) => Promise<Response>;

export interface RequestOptions {
  /** AbortSignal used to cancel this request. */
  signal?: AbortSignal;
}

export interface ClientCacheOptions {
  /** Default lifetime of cached GET responses in milliseconds. */
  ttlMs?: number;
}

export interface RateLimitInfo {
  bucket: string;
  limit?: number;
  remaining?: number;
  resetAt?: number;
  retryAfterMs?: number;
}

export interface ResponseMetadata {
  method: string;
  url: string;
  status: number;
  durationMs: number;
  rateLimit?: RateLimitInfo;
}

/**
 * Configuration used to create an {@link ErlcClient} instance.
 *
 * Only `serverKey` is required for a private integration. Public Applications
 * also provide `globalToken`; advanced transport controls are optional.
 */
export interface ErlcClientOptions {
  /**
   * ER:LC private server API key used to authenticate requests for this server.
   * Treat it as a password and keep it in a server-side secret store.
   */
  serverKey: string;

  /**
   * Global API Key for a registered Public Application.
   * It identifies the application through the `Authorization` header and is not
   * required for a normal private, single-server integration.
   */
  globalToken?: string;

  /** Override the ER:LC API origin. Primarily useful for tests and proxies. */
  baseUrl?: string;

  /** Abort a request after this many milliseconds. Defaults to 15,000. */
  timeoutMs?: number;

  /** Custom Fetch-compatible implementation. Node.js native `fetch` is used by default. */
  fetch?: FetchLike;

  /** Safe GET retries after 429/5xx responses. Commands are never retried. */
  maxRetries?: number;

  /** Wait for known bucket resets and Retry-After instead of failing immediately. */
  autoWait?: boolean;

  /** Optional per-client GET cache. Caching is disabled unless a positive TTL is provided. */
  cache?: false | ClientCacheOptions;

  /** Called after every HTTP response. Exceptions thrown by the hook are ignored. */
  onResponse?: (metadata: ResponseMetadata) => void;

  /** Called when ER:LC responds with HTTP 429. */
  onRateLimit?: (rateLimit: RateLimitInfo) => void;
}
