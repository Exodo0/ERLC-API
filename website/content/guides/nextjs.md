Usa el cliente dentro del servidor Node de Next.js. Tu interfaz puede recibir datos mediante Server Components, Route Handlers o Server Actions; las credenciales permanecen en el backend.

## Instala y configura

```sh
npm install erlc-api server-only
```

Guarda las credenciales en `.env.local`, excluido de Git:

```env
ERLC_SERVER_KEY=tu-server-key
ERLC_GLOBAL_TOKEN=tu-token-global-opcional
```

Omite `ERLC_GLOBAL_TOKEN` si no usas una Public Application. No añadas el prefijo `NEXT_PUBLIC_` a estas variables. Usa la versión de Node requerida por tu versión de Next.js; el mínimo de la librería sigue siendo 20.8.

## Crea un helper de servidor

En `lib/erlc.ts`:

```ts
import "server-only";
import { ErlcClient } from "erlc-api";

let client: ErlcClient | undefined;

export function getErlcClient(): ErlcClient {
  if (client) return client;
  const serverKey = process.env.ERLC_SERVER_KEY;
  if (!serverKey) throw new Error("Falta ERLC_SERVER_KEY");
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

En JavaScript, usa `lib/erlc.js` y elimina las anotaciones de tipos. El helper crea una instancia al primer uso y la reutiliza dentro del proceso. Un despliegue con varias instancias tendrá estado de caché y rate limits independiente en cada una.

`server-only` detecta imports accidentales desde código del cliente. El wrapper de Fetch evita la caché de Next para estas peticiones. La caché opcional de ERLC-API tiene su propio TTL.

## Route Handler

En `app/api/server/route.ts` o `route.js`:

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
      { error: "No se pudo consultar el servidor" },
      { status: 502, headers: { "Cache-Control": "no-store" } },
    );
  }
}
```

Este ejemplo publica solo contadores. Protege tu endpoint con autenticación y autorización antes de devolver datos privados o ejecutar comandos.

## Client Component

El navegador consulta la ruta de tu propia aplicación:

```tsx
"use client";

import { useState } from "react";

export default function ServerStatus() {
  const [status, setStatus] = useState("Sin consultar");

  async function refresh() {
    try {
      const response = await fetch("/api/server", { cache: "no-store" });
      if (!response.ok) throw new Error("Error de consulta");
      const data = await response.json();
      setStatus(`${data.currentPlayers}/${data.maxPlayers} jugadores`);
    } catch {
      setStatus("No disponible");
    }
  }

  return <button onClick={refresh}>{status}</button>;
}
```

## Server Component

Desde `app/page.tsx`, llama al helper directamente:

```tsx
import { getErlcClient } from "../lib/erlc";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export default async function Page() {
  const server = await getErlcClient().server.get();
  return <p>{server.CurrentPlayers}/{server.MaxPlayers} jugadores</p>;
}
```

## Server Actions y webhooks

Una Server Action puede importar el helper desde un módulo `"use server"`. Verifica permisos dentro de cada acción antes de ejecutar comandos, y configura su página o layout en runtime Node. Para recibir webhooks, lee `request.arrayBuffer()` y verifica los bytes con `parseEventWebhook()` antes de procesarlos.

El runtime Edge no está incluido en este soporte: el módulo de webhooks usa `node:crypto`. La app de integración del repositorio prueba Next con un build de producción Webpack y un Route Handler contra un stub local, sin credenciales reales.

La documentación de Next explica [Server y Client Components](https://nextjs.org/docs/app/getting-started/server-and-client-components) y [variables de entorno](https://nextjs.org/docs/app/guides/environment-variables).
