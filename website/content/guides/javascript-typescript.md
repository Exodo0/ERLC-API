El runtime es el mismo para JavaScript y TypeScript. Las declaraciones `.d.ts` se generan desde el código fuente y están incluidas en el paquete: no necesitas instalar un paquete de tipos adicional.

## JavaScript con .js

Configura `"type": "module"` en el `package.json` de tu aplicación. Después usa imports normales:

```js
// @ts-check
import { ErlcClient } from "erlc-api";

const serverKey = process.env.ERLC_SERVER_KEY;
if (!serverKey) throw new Error("Falta ERLC_SERVER_KEY");
const client = new ErlcClient({ serverKey });
const server = await client.server.get({ include: ["players"] });
console.log(server.Players);
```

`// @ts-check` es opcional: activa diagnósticos del editor en JavaScript. El autocompletado también está disponible sin esa directiva.

## JavaScript con .mjs

Una extensión `.mjs` declara ESM sin depender del campo `type` del proyecto. Puedes guardar el mismo ejemplo como `index.mjs`:

```sh
node --env-file=.env index.mjs
```

No se publica una salida CommonJS para `require()`. Desde un módulo CommonJS puedes cargar ESM con `await import("erlc-api")` dentro de una función asíncrona.

## TypeScript con .ts

Instala las herramientas de desarrollo de tu aplicación:

```sh
npm install --save-dev typescript @types/node
```

Usa un `tsconfig.json` para Node ESM:

```json
{
  "compilerOptions": {
    "target": "ES2022",
    "module": "NodeNext",
    "moduleResolution": "NodeNext",
    "strict": true,
    "outDir": "build",
    "types": ["node"]
  },
  "include": ["src/**/*.ts"]
}
```

Configura también `"type": "module"` en `package.json`. En `src/index.ts`:

```ts
import { ErlcClient, type ErlcClientOptions } from "erlc-api";

const serverKey = process.env.ERLC_SERVER_KEY;
if (!serverKey) throw new Error("Falta ERLC_SERVER_KEY");

const options = { serverKey, timeoutMs: 10_000 } satisfies ErlcClientOptions;
const client = new ErlcClient(options);
const server = await client.server.get({ include: ["players", "staff"] });
console.log(server.Players, server.Staff);
```

```sh
npx tsc
node --env-file=.env build/index.js
```

## Inferencia de include

`server.get()` infiere qué propiedades adicionales están disponibles. Un snapshot sin `include` expone `ServerInfo`; si pides `players`, aparece `Players`. No necesitas convertir el resultado con `as`.

Si guardas los includes en una variable, conserva los literales:

```ts
import type { ServerInclude } from "erlc-api";

const include = ["players", "vehicles"] as const satisfies readonly ServerInclude[];
```

Los exports tienen una condición `types` y soporte de resolución NodeNext, Bundler y Node10. Next.js configura la compilación de `.ts` en su propia aplicación; consulta [la integración](/docs/guides/nextjs/).
