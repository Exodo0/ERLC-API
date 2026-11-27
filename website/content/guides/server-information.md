`client.server.get()` es la lectura principal del paquete. Consulta `/v2/server` y conserva las propiedades de la respuesta de ER:LC.

## Información base

```js
const server = await client.server.get();
console.log(server.Name, server.CurrentPlayers, server.MaxPlayers);
```

El tipo `ServerInfo` contiene `Name`, `OwnerId`, `CoOwnerIds`, `CurrentPlayers`, `MaxPlayers`, `JoinKey`, `AccVerifiedReq` y `TeamBalance`. Decide qué campos puede ver cada usuario antes de devolverlos desde tu backend.

## Recursos adicionales

```js
const server = await client.server.get({
  include: ["players", "staff", "vehicles"],
});

console.log(server.Players, server.Staff, server.Vehicles);
```

| Include | Propiedad añadida |
| --- | --- |
| `players` | `Players` |
| `staff` | `Staff` |
| `joinLogs` | `JoinLogs` |
| `queue` | `Queue` |
| `killLogs` | `KillLogs` |
| `commandLogs` | `CommandLogs` |
| `modCalls` | `ModCalls` |
| `emergencyCalls` | `EmergencyCalls` |
| `vehicles` | `Vehicles` |

El cliente transforma cada include en un parámetro como `Players=true`. Repetir un include no duplica el parámetro. Un include desconocido lanza `TypeError` antes de enviar la petición.

## Controlar una lectura

```js
const server = await client.server.get({
  include: ["players"],
  cache: false,
  signal: AbortSignal.timeout(5_000),
});
```

`cache: false` omite la caché de esa lectura; un número establece su TTL en milisegundos. `cache: true` usa el TTL del cliente, sin activar caché si no hay un TTL positivo configurado.

Los [métodos enfocados](/docs/guides/players-and-logs/) llaman al mismo snapshot v2 y extraen una colección. `bans()` es la lectura que utiliza v1 porque no forma parte de los includes v2.
