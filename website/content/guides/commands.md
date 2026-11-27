`client.commands.execute()` envía un POST de Remote Server Management a `/v2/server/command`. Un comando puede producir una acción real dentro del juego.

## Ejecutar un comando

```js
const result = await client.commands.execute(":h Hola desde mi integración");
console.log(result.message);
if (result.commandId) console.log(result.commandId);
```

El argumento debe ser un string no vacío. El paquete envía el texto como `{ command }`; consulta la documentación del juego para conocer los comandos disponibles. No mantiene una lista cerrada de comandos ni métodos como `player.kick()`.

## Autorización

Que una lectura funcione no demuestra permiso para ejecutar comandos. Una integración privada puede requerir configurar una [Trusted IP Address](https://apidocs.erlc.gg/how-to-manage-trusted-ip-addresses). Una [Public Application](/docs/guides/public-applications/) puede requerir autorización del dueño del servidor.

El código `4000` indica un problema de autorización. Inspecciona `code`, `status` y `commandId` en un error estructurado para diagnosticarlo.

## Reintentos y cancelación

Los comandos **nunca se reintentan automáticamente**, aunque `maxRetries` sea mayor que cero. Si una conexión se pierde, la ausencia de una respuesta no demuestra que el comando no se haya ejecutado. Comprueba el estado del servidor antes de volver a enviarlo.

```js
const controller = new AbortController();
const result = await client.commands.execute(":h Aviso", {
  signal: controller.signal,
});
```

Cancelar la petición HTTP no revierte una acción ya recibida por ER:LC. En una aplicación web, autentica y autoriza al usuario en tu backend antes de llamar a este método.
