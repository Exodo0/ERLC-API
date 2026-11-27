# Next.js with JavaScript and TypeScript

Use `erlc-api` in the Node runtime of your Next.js application. The same API works in `.js` ESM, `.mjs`, and `.ts` files. TypeScript declarations and editor completions are included in the package.

For standalone Node scripts, `.mjs` always uses ESM. For `.js`, set `"type": "module"` in your application's `package.json`. Compile `.ts` files with your application's TypeScript toolchain; Next.js handles them directly. See the [JavaScript](../examples/basic.js), [MJS](../examples/basic.mjs), and [TypeScript](../examples/basic.ts) examples.

## Server configuration

Install the client and Next's server boundary marker in your Next application:

```sh
pnpm add erlc-api server-only
```

Store credentials in `.env.local` and exclude that file from version control:

```env
ERLC_SERVER_KEY=your-private-server-key
# Optional, for Public Applications:
ERLC_GLOBAL_TOKEN=your-global-api-key
```

Keep these names private: adding `NEXT_PUBLIC_` would expose them to the browser. Use your Next.js version's Node requirement; the library's Node minimum remains 20.8.

Create `lib/erlc.ts` (or `lib/erlc.js`, removing the type annotations):

```ts
import "server-only";
import { ErlcClient } from "erlc-api";

let client: ErlcClient | undefined;

export function getErlcClient(): ErlcClient {
  if (client) return client;
  const serverKey = process.env.ERLC_SERVER_KEY;
  if (!serverKey) throw new Error("Set ERLC_SERVER_KEY");
  client = new ErlcClient({
    serverKey,
    ...(process.env.ERLC_GLOBAL_TOKEN
      ? { globalToken: process.env.ERLC_GLOBAL_TOKEN }
      : {}),
    fetch: (input, init) => fetch(input, { ...init, cache: "no-store" }),
  });
  return client;
}
```

The client is created lazily, so builds do not require credentials or call ER:LC. Reuse it for one server within each running process. For multiple servers, keep separate clients and associate each with the authenticated server owner. Cache and rate-limit state remain local to each instance and process.

The fetch wrapper opts out of Next's fetch cache. The SDK's optional `cache: { ttlMs }` is a separate per-client cache.

## Route Handler for a browser UI

Create `app/api/server/route.ts` (or `route.js`):

```ts
import { getErlcClient } from "../../../lib/erlc";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET() {
  try {
    const server = await getErlcClient().server.get();
    return Response.json(
      { currentPlayers: server.CurrentPlayers, maxPlayers: server.MaxPlayers },
      { headers: { "Cache-Control": "no-store" } },
    );
  } catch {
    return Response.json(
      { error: "Unable to fetch server status" },
      { status: 502, headers: { "Cache-Control": "no-store" } },
    );
  }
}
```

A Client Component calls this route using `fetch("/api/server", { cache: "no-store" })`. Keep the SDK import inside the server module. This example deliberately publishes only player counts. Apply your application's authentication and authorization before exposing private server data or commands, and return only the fields your UI needs.

## Server Components and Server Actions

A Server Component can call the helper directly without an internal HTTP request:

```tsx
import { getErlcClient } from "../lib/erlc";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export default async function Page() {
  const server = await getErlcClient().server.get();
  return <p>{server.CurrentPlayers}/{server.MaxPlayers} players</p>;
}
```

Server Actions can use the same helper from a `"use server"` module. Check the caller's authorization inside each action before running commands. Keep the page or layout using those actions on the Node runtime.

`erlc-api/webhooks` also runs on Node. Read exact request bytes with `new Uint8Array(await request.arrayBuffer())` before calling `parseEventWebhook`; do not parse and reserialize the body first. Edge runtime and direct authenticated browser calls are outside the supported environments.

## Integration validation

From this repository, `pnpm run test:next` builds the library, installs its `.tgz` into a temporary Next application, builds Next, and starts the production server against a local ER:LC stub. It checks the route response, private request headers, sanitized errors, and absence of test credentials in browser assets. No real credentials or ER:LC requests are needed. Next/React tooling is confined to development dependencies and the fixture is excluded from the published package.

Next's documentation explains [Server and Client Components](https://nextjs.org/docs/app/getting-started/server-and-client-components), [environment variables](https://nextjs.org/docs/app/guides/environment-variables), and [Route Handlers](https://nextjs.org/docs/app/api-reference/file-conventions/route).
