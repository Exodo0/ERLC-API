La caché está desactivada por defecto. Actívala cuando tu aplicación pueda aceptar datos con una antigüedad limitada.

## TTL por cliente

```js
const client = new ErlcClient({
  serverKey,
  cache: { ttlMs: 5_000 },
});
```

El TTL se expresa en milisegundos y se aplica a GETs del transporte. Las claves son URLs dentro de la instancia; distintas selecciones de `include` generan distintas entradas. El TTL comienza al guardar una respuesta exitosa.

## Ajustar una consulta

```js
const cached = await client.server.get({ include: ["players"], cache: 2_000 });
const fresh = await client.server.get({ include: ["players"], cache: false });
client.clearCache();
```

El override `cache` está disponible en `server.get()`. Los métodos enfocados aceptan `signal` y heredan la política del cliente. `clearCache()` elimina las respuestas guardadas; no aborta peticiones activas ni reinicia los rate limits. Una petición que termina después de la limpieza puede volver a guardar su respuesta.

## Concurrencia y copias

Con un TTL positivo, lecturas simultáneas de la misma URL comparten una petición en curso. Los resultados de caché se clonan con `structuredClone` para que mutar una respuesta no modifique la copia almacenada.

La cancelación de una petición compartida está vinculada a la operación que la inició: una lectura que se une a ella no tiene un fetch independiente. Si necesitas cancelación aislada, usa `cache: false` en `server.get()`.

## Límites entre procesos

La caché no se comparte entre servidores, procesos o funciones serverless. El paquete no provee Redis, persistencia o una cola distribuida. Coordina las lecturas de tu aplicación si tienes múltiples réplicas para el mismo servidor.

El helper `fetchMapImages()` no usa esta caché; administra su refresco en tu aplicación si lo necesitas.
