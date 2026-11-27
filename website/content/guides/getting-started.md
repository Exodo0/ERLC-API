`erlc-api` conecta tu aplicación con la API de servidores privados de **Emergency Response: Liberty County**. Empieza con una consulta de lectura; después añade los recursos que necesites.

## Antes de empezar

Necesitas Node.js **20.8 o posterior**, acceso al Server-Key de tu servidor privado y un proyecto JavaScript o TypeScript. El paquete usa ESM y no tiene dependencias de runtime.

Obtén tu key desde la sección **ER:LC API** de los ajustes de tu servidor. Consulta la [guía oficial de Server-Key](https://apidocs.erlc.gg/how-to-obtain-your-server-key) si necesitas ayuda.

> El Server-Key permite acceder a tu servidor. Guárdalo en el backend y fuera de Git; nunca lo envíes al navegador.

## Crea el proyecto

```sh
mkdir mi-integracion-erlc
cd mi-integracion-erlc
npm init -y
npm pkg set type=module
npm install erlc-api
```

También puedes instalar con `pnpm add erlc-api`. Para trabajar en TypeScript, sigue [JavaScript y TypeScript](/docs/guides/javascript-typescript/).

## Configura tu credencial

Crea un archivo `.env` en tu proyecto y agrega `.env` a su `.gitignore`:

```env
ERLC_SERVER_KEY=tu-server-key
```

Una integración privada de un servidor solo necesita `serverKey`. El token global corresponde a [Public Applications](/docs/guides/public-applications/).

## Escribe tu primer script

Crea `index.js`:

```js
import { ErlcClient } from "erlc-api";

const serverKey = process.env.ERLC_SERVER_KEY;
if (!serverKey) throw new Error("Configura ERLC_SERVER_KEY");

const client = new ErlcClient({ serverKey });
const server = await client.server.get({ include: ["players", "vehicles"] });

console.log(`${server.Name}: ${server.CurrentPlayers}/${server.MaxPlayers}`);
console.table(server.Players);
console.table(server.Vehicles);
```

## Ejecuta la consulta

```sh
node --env-file=.env index.js
```

El constructor es síncrono y no realiza peticiones. `server.get()` envía un GET a `/v2/server`; `include` solicita jugadores y vehículos dentro del mismo snapshot. Los nombres de las propiedades conservan el formato de la API: `Name`, `Players`, `Vehicles`.

## Siguiente paso

Consulta [snapshots del servidor](/docs/guides/server-information/) para seleccionar datos, o integra el cliente con [Next.js](/docs/guides/nextjs/) si estás construyendo una web. La [referencia de ErlcClient](/docs/reference/client/) enumera sus métodos públicos.
