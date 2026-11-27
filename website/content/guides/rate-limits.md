El cliente aprende buckets desde los headers de respuesta de ER:LC. No utiliza una tabla fija de límites por endpoint.

## Espera y reintentos

```js
const client = new ErlcClient({
  serverKey,
  maxRetries: 2,
  autoWait: true,
});
```

`maxRetries` permite reintentar lecturas marcadas como seguras cuando la respuesta produce un error recuperable: por ejemplo HTTP 429, 5xx o los códigos de servidor 1001/1002. Dos reintentos permiten hasta tres intentos en total. Los comandos POST nunca se reintentan.

Para HTTP 429 se usa la información del bucket y `Retry-After` o `retry_after` del body. En otros errores recuperables de respuesta se utiliza espera exponencial empezando en 250 ms. Los errores de red y timeouts se marcan como recuperables en sus metadatos, pero el transporte actual los propaga sin reintento automático.

## autoWait y fallos inmediatos

`autoWait: false` impide esperar **antes** de una nueva petición cuando ya se conoce un bucket agotado; en ese caso se lanza `RateLimitError` localmente. No desactiva por sí solo los reintentos ni su espera después de un 429. Configura también `maxRetries: 0` si tu aplicación quiere manejar esa respuesta sin reintentos automáticos.

```js
const client = new ErlcClient({ serverKey, autoWait: false, maxRetries: 0 });
```

## Inspeccionar buckets

```js
const buckets = client.getRateLimits();
for (const [name, bucket] of Object.entries(buckets)) {
  console.log(name, bucket.remaining, bucket.resetAt, bucket.retryAfterMs);
}
```

`resetAt` se expresa como tiempo Unix en milisegundos y `retryAfterMs` como duración en milisegundos. Campos no recibidos pueden estar ausentes. El método devuelve un snapshot; no proporciona una reserva global de peticiones entre procesos.

## Métricas

```js
const client = new ErlcClient({
  serverKey,
  onRateLimit(info) {
    console.warn("HTTP 429", info.bucket, info.retryAfterMs);
  },
});
```

`onRateLimit` corresponde a respuestas HTTP 429, no a fallos locales antes del fetch. Consulta también la [guía oficial de rate limits](https://apidocs.erlc.gg/rate-limits) al diseñar tu frecuencia de consultas.
