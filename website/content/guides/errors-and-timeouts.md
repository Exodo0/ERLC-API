Los errores del transporte preservan la información útil de ER:LC sin reducir todas las respuestas a un booleano.

## Manejar errores estructurados

```js
import { AuthenticationError, ErlcError, RateLimitError } from "erlc-api";

try {
  const server = await client.server.get();
  console.log(server.Name);
} catch (error) {
  if (error instanceof RateLimitError) {
    console.warn("Espera indicada:", error.rateLimit?.retryAfterMs);
  } else if (error instanceof AuthenticationError) {
    console.error("Revisa la credencial o autorización:", error.code);
  } else if (error instanceof ErlcError) {
    console.error(error.kind, error.code, error.status, error.commandId);
  } else {
    throw error;
  }
}
```

`ErlcError` contiene `kind`, `code`, `status`, `retryable`, `details`, `commandId`, `rateLimit` y `cause`. Algunos campos pueden estar ausentes. `toJSON()` devuelve sus datos públicos; revisa qué vas a registrar porque `details` conserva el body original.

## Categorías

Las categorías son `authentication`, `authorization`, `rate_limit`, `request`, `server`, `network`, `timeout`, `parse` y `unknown`. Un problema de autorización puede llegar como `ErlcError` con `kind: "authorization"`; no dependas únicamente de `AuthenticationError` para identificarlo.

Los HTTP 429 o el código 4001 producen `RateLimitError`. Las respuestas 401/403 y los códigos 2000–2004 se mapean a `AuthenticationError`. Conserva el código y el estado al investigar problemas; un error de entrada como un comando vacío usa `TypeError`.

## Timeouts

```js
const client = new ErlcClient({ serverKey, timeoutMs: 10_000 });
```

El cliente combina el timeout del fetch con el `AbortSignal` del llamador. Si el fetch falla por el timeout del cliente, el error tiene `kind: "timeout"` y `code: "REQUEST_TIMEOUT"`. Un fallo de red del fetch usa `kind: "network"` y `code: "NETWORK_ERROR"`.

## Cancelación del llamador

```js
const controller = new AbortController();
const operation = client.server.players({ signal: controller.signal });
controller.abort(new Error("La pantalla se cerró"));

try {
  await operation;
} catch (error) {
  if (controller.signal.aborted) console.log("Consulta cancelada");
  else throw error;
}
```

El motivo de cancelación del llamador se propaga tal cual; no tiene por qué ser un `ErlcError`. El timeout por intento y las esperas por rate limits son conceptos distintos: una secuencia con espera y reintentos puede durar más que `timeoutMs`.

`fetchMapImages()` y los verificadores de webhooks tienen sus propios errores. Consulta la [referencia de errores](/docs/reference/errors/) y la de [webhooks](/docs/reference/webhooks/).
