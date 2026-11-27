Usa los métodos de `client.server` cuando necesitas una colección concreta. Todos aceptan `{ signal }`. Los datos conservan los nombres de propiedades y la nulabilidad de los tipos publicados.

## Jugadores y staff

```js
const players = await client.server.players();
for (const player of players) {
  console.log(player.Player, player.Team, player.Permission, player.Callsign);
  console.log(player.Location.StreetName, player.WantedStars);
}

const staff = await client.server.staff();
console.log(staff.Admins, staff.Mods, staff.Helpers);
```

`Player` es una referencia de texto como `Nombre:12345`; no es una instancia con métodos de moderación. `Callsign` puede ser `null`. `Staff` agrupa administradores, moderadores y helpers como diccionarios de strings.

## Vehículos y cola

```js
const vehicles = await client.server.vehicles();
for (const vehicle of vehicles) {
  console.log(vehicle.Name, vehicle.Owner, vehicle.Plate, vehicle.ColorHex);
}
const queuedUserIds = await client.server.queue();
```

Un vehículo incluye `Name`, `Owner`, `Plate`, `Texture`, `ColorHex` y `ColorName`. `Texture` puede ser `null`. `Queue` es una lista de IDs numéricos de Roblox. Estos datos vienen de ER:LC; no se usa un catálogo local de vehículos.

## Logs y llamadas

| Método | Respuesta | Campos principales |
| --- | --- | --- |
| `joinLogs()` | `JoinLog[]` | `Join`, `Timestamp`, `Player` |
| `killLogs()` | `KillLog[]` | `Killed`, `Killer`, `Timestamp` |
| `commandLogs()` | `CommandLog[]` | `Player`, `Command`, `Timestamp` |
| `moderatorCalls()` | `ModeratorCall[]` | `Caller`, `Moderator`, `Timestamp` |
| `emergencyCalls()` | `EmergencyCall[]` | `Team`, `Caller`, `Players`, `Position`, `StartedAt`, `CallNumber`, `Description`, `PositionDescriptor` |

```js
const calls = await client.server.moderatorCalls();
console.table(calls.map((call) => ({
  caller: call.Caller,
  moderator: call.Moderator ?? "Sin asignar",
})));
```

Para leer varias colecciones en una sola consulta, usa [server.get({ include })](/docs/guides/server-information/). No hay un poller o emisor de eventos implícito; tu aplicación decide cuándo consultar.

## Bans

```js
const bans = await client.server.bans();
for (const [userId, name] of Object.entries(bans)) {
  console.log(userId, name);
}
```

`bans()` devuelve `Record<string, string>` desde `/v1/server/bans`. Consulta las formas completas en [tipos y modelos](/docs/reference/types/).
