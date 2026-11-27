Una instancia representa una configuración de servidor. No hay una configuración global mutable: los clientes no sobrescriben las credenciales de los demás.

## Un cliente por servidor

```js
import { ErlcClient } from "erlc-api";

const first = new ErlcClient({ serverKey: firstServerKey, globalToken });
const second = new ErlcClient({ serverKey: secondServerKey, globalToken });
const [a, b] = await Promise.all([first.server.get(), second.server.get()]);
console.log(a.Name, b.Name);
```

`firstServerKey`, `secondServerKey` y `globalToken` deben venir del almacenamiento privado de tu aplicación. Usa el token global solo si tu integración es una Public Application.

## Ciclo de vida

Reutiliza instancias mientras sus credenciales sigan vigentes. Recrearlas en cada consulta descarta el estado de buckets y caché. Si una key se regenera, reemplaza el cliente asociado a ese servidor: las credenciales no tienen un setter público.

Las instancias no abren conexiones al construirse y no requieren `ready`, `connect()` o `disconnect()`. Las peticiones se ejecutan mediante Fetch cuando llamas a un recurso.

## Aislamiento en aplicaciones web

Autentica al usuario antes de seleccionar el cliente y comprueba que puede acceder al servidor solicitado. No elijas credenciales a partir de un ID enviado por el navegador sin verificar esa relación en el backend.

El cache y los buckets viven en el proceso. Si escalas a varias réplicas para un mismo servidor, coordina el ritmo de consultas fuera de la librería. Los callbacks `onResponse` y `onRateLimit` permiten recoger métricas por instancia sin imprimir claves.

## Pruebas sin ER:LC

Inyecta Fetch para aislar tu integración:

```js
const client = new ErlcClient({
  serverKey: "test-key",
  fetch: async (_input, init) => {
    if (init?.method === "POST") return Response.json({ message: "ok" });
    return Response.json({ Name: "Fixture", Players: [] });
  },
});
```

Los fixtures prueban el contrato de tu aplicación. No sustituyen la autorización real ni los datos de ER:LC en producción.
