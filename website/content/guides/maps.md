`erlc-api/maps` reúne la lista pública de imágenes, URLs conocidas y un helper que describe la orientación de coordenadas. No necesita crear un `ErlcClient`.

## Obtener imágenes oficiales

```js
import { fetchMapImages } from "erlc-api/maps";

const { maps } = await fetchMapImages();
console.log(maps);
```

`fetchMapImages()` consulta `MAPS_ENDPOINT`, valida que la respuesta tenga una lista de strings en `maps` y devuelve `{ maps: string[] }`. Puede lanzar un `Error` ante un estado HTTP fallido o una respuesta inválida; no utiliza las clases de error del transporte del cliente.

El endpoint es público y no lleva Server-Key. Puedes inyectar Fetch en pruebas:

```js
const result = await fetchMapImages(async () =>
  Response.json({ maps: ["https://example.test/map.png"] }),
);
```

## Constantes disponibles

```js
import { MAP_IMAGES, MAP_SIZE_PIXELS, MAPS_ENDPOINT } from "erlc-api/maps";

console.log(MAP_SIZE_PIXELS); // 3121
console.log(MAPS_ENDPOINT);
console.log(MAP_IMAGES.fall.blank, MAP_IMAGES.fall.postals);
console.log(MAP_IMAGES.winter.blank, MAP_IMAGES.winter.postals);
```

La consulta pública sirve para obtener la lista actual; las constantes representan las URLs incluidas en esta versión del paquete.

## Interpretar coordenadas

```js
import { describeWorldDirection } from "erlc-api/maps";

const direction = describeWorldDirection({ LocationX: -420, LocationZ: 275 });
console.log(direction); // { horizontal: "left", vertical: "down" }
```

| Coordenada | Negativa | Cero | Positiva |
| --- | --- | --- | --- |
| `LocationX` | `left` | `center` | `right` |
| `LocationZ` | `up` | `center` | `down` |

Este helper describe el lado de cada eje. No convierte posiciones a píxeles: no hay una escala o límites del mundo publicados en el contrato del paquete. Consulta los [tipos y constantes](/docs/reference/maps/) antes de construir un renderizador propio.
