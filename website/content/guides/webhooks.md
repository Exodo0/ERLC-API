ER:LC firma los event webhooks con Ed25519. El paquete verifica la firma sobre `timestamp + raw_body` y permite parsear el JSON después de comprobarla. No inicia un servidor HTTP ni registra webhooks por ti.

## Verificar y parsear

```js
import { parseEventWebhook, WebhookVerificationError } from "erlc-api/webhooks";

export async function POST(request) {
  const rawBody = new Uint8Array(await request.arrayBuffer());
  try {
    const event = parseEventWebhook(rawBody, request.headers, {
      maxAgeMs: 5 * 60_000,
    });
    console.log(event);
    return new Response(null, { status: 204 });
  } catch (error) {
    if (error instanceof WebhookVerificationError) {
      return new Response("Invalid webhook", { status: 401 });
    }
    return new Response("Unable to process webhook", { status: 400 });
  }
}
```

En un Route Handler de Next.js, exporta `runtime = "nodejs"`. Con Node HTTP, concatena los chunks del cuerpo en un `Buffer` antes de verificar. Un middleware que ya consumió o modificó el body impide verificar los bytes originales.

## Headers y resultados

Se aceptan `Headers` o un diccionario de headers con valores string, listas de strings o `undefined`. Los nombres se buscan sin distinguir mayúsculas.

| Función | Comportamiento |
| --- | --- |
| `verifyEventWebhookSignature(rawBody, headers, options?)` | Devuelve `true` o `false` para una firma bien formada. Headers ausentes o firma hexadecimal mal formada lanzan `WebhookVerificationError`. |
| `assertEventWebhookSignature(rawBody, headers, options?)` | Lanza `WebhookVerificationError` si la verificación falla. |
| `parseEventWebhook(rawBody, headers, options?)` | Verifica primero; devuelve el JSON o lanza `WebhookVerificationError`. |

Los headers requeridos son `x-signature-ed25519` y `x-signature-timestamp`. `EVENT_WEBHOOK_PUBLIC_KEY` es la clave pública de verificación exportada por el paquete.

## Ventana temporal

`maxAgeMs` es opcional y no tiene valor predeterminado. Si lo configuras, el verificador comprueba la distancia entre el timestamp y el reloj actual. Para pruebas deterministas puedes pasar `now` en milisegundos Unix. Ajusta la ventana al funcionamiento de tu integración y mantén sincronizado el reloj del servidor.

## Tipos de evento

`WebhookEvent` es `Record<string, unknown>`. El genérico de `parseEventWebhook<T>()` expresa un tipo elegido por tu aplicación; no valida un esquema en runtime. Valida los campos que vayas a utilizar. Verificar la firma autentica el body, no deduplica entregas ni ejecuta handlers de eventos.

Consulta la [documentación oficial de event webhooks](https://apidocs.erlc.gg/event-webhooks) para su configuración y la [referencia del módulo](/docs/reference/webhooks/) para las firmas completas.
