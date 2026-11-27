Cada instancia de `ErlcClient` conserva sus credenciales, caché y buckets de rate limits. Puedes crear varios clientes dentro del mismo proceso sin compartir ese estado.

## Configuración mínima

```js
import { ErlcClient } from "erlc-api";

const serverKey = process.env.ERLC_SERVER_KEY;
if (!serverKey) throw new Error("Falta ERLC_SERVER_KEY");
const client = new ErlcClient({ serverKey });
```

La construcción valida que el Server-Key no esté vacío; no comprueba la credencial contra ER:LC. Haz una consulta explícita si necesitas verificar acceso. `Client` es un alias de `ErlcClient`.

## Opciones del constructor

| Opción | Valor predeterminado | Uso |
| --- | --- | --- |
| `serverKey` | Requerida | Credencial privada del servidor. |
| `globalToken` | Sin token | Global API Key de una Public Application. |
| `baseUrl` | `https://api.erlc.gg` | Origen alternativo para proxies o pruebas. |
| `timeoutMs` | `15000` | Tiempo límite del fetch; número finito mayor que cero. |
| `fetch` | `globalThis.fetch` | Implementación Fetch-compatible. |
| `maxRetries` | `2` | Máximo de reintentos para respuestas recuperables de lecturas seguras. |
| `autoWait` | `true` | Espera previa cuando un bucket conocido está agotado. |
| `cache` | Desactivada | `false` o `{ ttlMs }`; TTL positivo activa la caché GET. |
| `onResponse` | Sin callback | Estado, duración, URL, método y rate limit observado. |
| `onRateLimit` | Sin callback | Se ejecuta ante una respuesta HTTP 429. |

`maxRetries` debe ser un entero no negativo. `globalToken`, si se proporciona, debe ser un string no vacío.

## Observabilidad

```js
const client = new ErlcClient({
  serverKey,
  timeoutMs: 10_000,
  maxRetries: 1,
  onResponse(metadata) {
    console.info(metadata.method, metadata.status, metadata.durationMs);
  },
  onRateLimit(bucket) {
    console.warn(bucket.bucket, bucket.retryAfterMs);
  },
});
```

Las excepciones síncronas de esos callbacks se ignoran para que no interrumpan la petición. Los callbacks no se esperan: maneja internamente los errores de trabajo asíncrono que inicies desde ellos.

## Fetch personalizado

Puedes pasar un stub para pruebas o un wrapper que configure el entorno:

```js
const client = new ErlcClient({
  serverKey: "test-key",
  fetch: async () => Response.json({ Name: "Servidor de prueba" }),
});
console.log((await client.server.get()).Name);
```

`fetchMapImages()` tiene su propio parámetro Fetch; no usa el transporte, credenciales ni caché de una instancia.
