export const groups = [
  {
    title: "Empieza aquí",
    items: [
      [
        "guides/getting-started",
        "Primeros pasos",
        "Instala el paquete y consulta tu primer servidor en unos minutos.",
      ],
      [
        "guides/javascript-typescript",
        "JavaScript y TypeScript",
        "El mismo cliente en .js, .mjs y .ts, con tipos e IntelliSense.",
      ],
      [
        "guides/client-configuration",
        "Configurar el cliente",
        "Credenciales, opciones, valores predeterminados y aislamiento por instancia.",
      ],
    ],
  },
  {
    title: "Tu servidor",
    items: [
      [
        "guides/server-information",
        "Snapshots del servidor",
        "Consulta datos relacionados con los include de la API v2.",
      ],
      [
        "guides/players-and-logs",
        "Jugadores, vehículos y logs",
        "Elige un recurso y conoce la forma de sus datos.",
      ],
      [
        "guides/commands",
        "Ejecutar comandos",
        "Remote Server Management, autorización y resultados.",
      ],
    ],
  },
  {
    title: "Integraciones",
    items: [
      [
        "guides/public-applications",
        "Public Applications",
        "Conecta varios servidores y crea enlaces de autorización.",
      ],
      ["guides/webhooks", "Event Webhooks", "Verifica firmas Ed25519 antes de procesar el JSON."],
      [
        "guides/maps",
        "Mapas y coordenadas",
        "Imágenes oficiales y orientación de los ejes del mundo.",
      ],
      ["guides/nextjs", "Next.js", "Server Components, Route Handlers y Server Actions en Node."],
    ],
  },
  {
    title: "En producción",
    items: [
      [
        "guides/caching",
        "Caché y concurrencia",
        "Activa TTL, evita lecturas duplicadas y limpia la caché.",
      ],
      [
        "guides/rate-limits",
        "Rate limits y reintentos",
        "Respeta los buckets observados sin inventar límites fijos.",
      ],
      [
        "guides/errors-and-timeouts",
        "Errores y cancelación",
        "Inspecciona errores estructurados, timeouts y AbortSignal.",
      ],
      [
        "guides/multi-server",
        "Aplicaciones con varios servidores",
        "Aísla credenciales y estado en cada cliente.",
      ],
      [
        "guides/migration",
        "Migración y solución de problemas",
        "Pasa de v3 a v4 y resuelve los problemas más frecuentes.",
      ],
    ],
  },
  {
    title: "Referencia de API",
    items: [
      [
        "reference/overview",
        "Exports y módulos",
        "Todos los puntos de entrada públicos del paquete.",
      ],
      ["reference/client", "ErlcClient", "Constructor, recursos del servidor y comandos."],
      ["reference/types", "Tipos y modelos", "Opciones, respuestas, inferencia y metadatos."],
      ["reference/errors", "Errores", "Clases y categorías de error públicas."],
      ["reference/auth", "Autorización", "Funciones y opciones de erlc-api/auth."],
      ["reference/maps", "Mapas", "Funciones, constantes y tipos de erlc-api/maps."],
      ["reference/webhooks", "Webhooks", "Verificadores, parser y opciones de erlc-api/webhooks."],
    ],
  },
];

const guideGroups = groups.filter((group) =>
  group.items.some(([slug]) => slug.startsWith("guides/")),
);
const referenceGroups = groups.filter((group) =>
  group.items.some(([slug]) => slug.startsWith("reference/")),
);

export const sidebarSections = [
  {
    id: "guides",
    title: "Guías",
    items: guideGroups.flatMap((group) =>
      group.items.filter(([slug]) => slug.startsWith("guides/")),
    ),
  },
  {
    id: "api-reference",
    title: "Referencia de API",
    items: referenceGroups.flatMap((group) =>
      group.items.filter(([slug]) => slug.startsWith("reference/")),
    ),
  },
];

export const pages = groups.flatMap((group) =>
  group.items.map(([slug, title, description]) => ({
    slug,
    title,
    description,
    group: group.title,
  })),
);
