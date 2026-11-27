Una Public Application es una integración distribuida entre varios dueños de servidores privados. Regístrala siguiendo la [guía oficial de ER:LC](https://apidocs.erlc.gg/creating-public-applications).

## Credenciales e identificadores

| Valor | Uso |
| --- | --- |
| Server-Key | Credencial de cada servidor; se pasa como `serverKey`. |
| Global API Key | Credencial de tu aplicación; se pasa como `globalToken` y se envía en `Authorization`. |
| Application ID | Identificador numérico del dashboard; se usa para crear enlaces, no es una opción del constructor. |
| Internal Server ID | Segundo segmento del Server-Key; identifica al servidor para el enlace. |

```js
import { ErlcClient } from "erlc-api";

const serverKey = process.env.ERLC_SERVER_KEY;
const globalToken = process.env.ERLC_GLOBAL_TOKEN;
if (!serverKey || !globalToken) throw new Error("Faltan credenciales");
const client = new ErlcClient({ serverKey, globalToken });
```

## Crear el enlace de autorización

```js
import { createAuthorizationUrlFromServerKey } from "erlc-api/auth";

const applicationId = process.env.ERLC_APP_ID;
if (!applicationId) throw new Error("Falta ERLC_APP_ID");

const url = createAuthorizationUrlFromServerKey({ serverKey, applicationId });
console.log(url);
```

El helper extrae localmente el ID estable y produce la estructura:

```text
https://api.erlc.gg/server-owners/server/[SERVER_ID]/authorize/[APP_ID]
```

El segmento privado del Server-Key no aparece en el enlace. Crear un enlace no concede autorización por sí mismo: el dueño debe completar el proceso oficial.

## Composición de bajo nivel

```js
import { createAuthorizationUrl, extractServerIdFromServerKey } from "erlc-api/auth";

const serverId = extractServerIdFromServerKey(serverKey);
const url = createAuthorizationUrl({ serverId, applicationId });
```

El parser acepta dos segmentos alfanuméricos separados por un guion; no asume longitudes. El App ID debe ser numérico. Un formato inválido produce `TypeError` sin incluir el Server-Key recibido en el mensaje.

## Varios servidores

Crea un cliente por credencial de servidor. Mantén una asociación entre el usuario autenticado y los servidores que puede administrar. La guía de [aislamiento entre servidores](/docs/guides/multi-server/) detalla el ciclo de vida de esos clientes.
