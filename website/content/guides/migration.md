La versión 4 fue una reescritura con cambios incompatibles respecto a v3. La limpieza posterior conserva los contratos públicos de v4.

## Cambios de v3 a v4

| Antes | Ahora |
| --- | --- |
| `require("erlc-api")` | Imports ESM en Node 20.8+. |
| `new Client({ serverToken })` | `new ErlcClient({ serverKey })`. |
| `await client.ready` | Una llamada explícita como `await client.server.get()`. |
| `client.getServer({ players: true })` | `client.server.get({ include: ["players"] })`. |
| `client.getPlayers()` | `client.server.players()`. |
| `client.getVehicles()` | `client.server.vehicles()`. |
| `client.getEmergencyCalls()` | `client.server.emergencyCalls()`. |
| `client.getModcallLogs()` | `client.server.moderatorCalls()`. |
| `client.getJoinLogs()` / `getKillLogs()` / `getCommandLogs()` | `client.server.joinLogs()` / `killLogs()` / `commandLogs()`. |
| `client.getStaff()` / `getQueue()` / `getBans()` | `client.server.staff()` / `queue()` / `bans()`. |
| `client.runCommand(command)` | `client.commands.execute(command)`, que devuelve `{ message, commandId? }`. |
| Caché global configurable | `cache: { ttlMs }` por cliente. |

Se eliminaron las funciones globales de endpoints, `erlc.config`, `connected`, `connectionError`, `connect()`, `resetGlobalKey()`, `utils.discord` y el acceso público a primitivas de caché. `Client` se conserva como alias de `ErlcClient`.

## Imports y resolución de tipos

Si recibes un error con imports, revisa `"type": "module"` para `.js` o utiliza `.mjs`. Para TypeScript, usa NodeNext o la resolución que requiere tu framework. Los subpaths públicos son `/auth`, `/maps` y `/webhooks`; no importes rutas internas de `dist`.

Si faltan sugerencias, comprueba la versión instalada, reinicia el servicio de TypeScript del editor y prueba el import desde un proyecto limpio. Las declaraciones forman parte del paquete.

## 4000, 401 y 403

Comprueba la key, su vigencia y los permisos del servidor. El código 4000 es de autorización: revisa la Trusted IP de una integración privada o la autorización del dueño para una Public Application. Una lectura exitosa no garantiza permisos de comandos.

## 429 o consultas lentas

Reutiliza tu cliente, combina includes y revisa `onRateLimit`. La espera de buckets conocidos y los reintentos pueden explicar una llamada más larga que el tiempo de un fetch individual. Revisa [rate limits](/docs/guides/rate-limits/) y [caché](/docs/guides/caching/).

## Next.js muestra errores de Node o claves vacías

Mantén el cliente en módulos de servidor con `server-only`, usa runtime Node y variables privadas. No importes el SDK dentro de un Client Component. Sigue [Next.js](/docs/guides/nextjs/) para separar la UI de las peticiones autenticadas.

## Instalar una versión reproducible

Para probar trabajo sin publicar, instala un SHA completo o el tarball exacto generado con `pnpm pack`. Una rama Git es mutable y no identifica un build reproducible. Estas instrucciones no requieren crear un tag ni una release.

Si necesitas reportar un problema, incluye la versión de Node y del paquete, el código y estado del error, y un ejemplo mínimo sin credenciales en [GitHub Issues](https://github.com/Exodo0/ERLC-API/issues).
