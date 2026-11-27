import "server-only";
import { ErlcClient } from "erlc-api";

let client: ErlcClient | undefined;

export function getErlcClient(): ErlcClient {
  if (client) return client;
  const serverKey = process.env.ERLC_SERVER_KEY;
  if (!serverKey) throw new Error("Set ERLC_SERVER_KEY");
  client = new ErlcClient({
    serverKey,
    ...(process.env.ERLC_GLOBAL_TOKEN ? { globalToken: process.env.ERLC_GLOBAL_TOKEN } : {}),
    // A private test/proxy origin; production normally uses the default ER:LC API origin.
    ...(process.env.ERLC_BASE_URL ? { baseUrl: process.env.ERLC_BASE_URL } : {}),
    fetch: (input, init) => fetch(input, { ...init, cache: "no-store" }),
  });
  return client;
}
