const icons = {
  search: '<circle cx="10.5" cy="10.5" r="6.5"/><path d="m16 16 4 4"/>',
  sun: '<circle cx="12" cy="12" r="4"/><path d="M12 2v2m0 16v2M2 12h2m16 0h2M5 5l1.5 1.5m11 11L19 19M5 19l1.5-1.5m11-11L19 5"/>',
  github:
    '<path d="M9 19c-4 1-4-2-6-2m12 5v-4c0-1 .1-1.5-.5-2 3-.3 6-1.5 6-6A5 5 0 0 0 19 6.5c.1-1 .1-2-.4-3.5-1.5 0-3 1-3.7 1.5a13 13 0 0 0-6 0C8.2 4 6.7 3 5.2 3c-.5 1.5-.5 2.5-.3 3.5A5 5 0 0 0 3.4 10c0 4.5 3 5.7 6 6-.5.5-.5 1.2-.5 2v4"/>',
  book: '<path d="M4 4h6a3 3 0 0 1 3 3v14a4 4 0 0 0-4-3H4zm16 0h-4a3 3 0 0 0-3 3v14a4 4 0 0 1 4-3h3z"/>',
  terminal: '<path d="m5 7 4 5-4 5m8 0h6"/>',
  layers: '<path d="m12 3 10 6-10 6L2 9zm-9 11 9 6 9-6"/>',
  menu: '<path d="M4 6h16M4 12h16M4 18h16"/>',
  chevron: '<path d="m9 18 6-6-6-6"/>',
};
const icon = (name) =>
  `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${icons[name]}</svg>`;

function shell({ title, description, href, escapeHtml, base, content, landing = false }) {
  return `<!doctype html><html lang="es" data-theme="dark"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="color-scheme" content="dark light"><meta name="description" content="${escapeHtml(description)}"><meta name="theme-color" content="#22282f"><title>${escapeHtml(title)} · erlc-api</title><link rel="icon" href="${href("/assets/favicon.svg")}" type="image/svg+xml"><link rel="stylesheet" href="${href("/assets/styles.css")}"><script src="${href("/assets/theme.js")}"></script><script type="module" src="${href("/assets/app.js")}"></script></head><body class="${landing ? "landing" : "docs"}" data-base="${base}"><a class="skip-link" href="#main-content">Ir al contenido</a>
  <header class="header"><div class="header-inner"><a class="brand" href="${href("/")}" aria-label="erlc-api, inicio"><span class="brand-icon">e<span>.</span></span><span>erlc<span class="muted">-api</span></span></a><span class="brand-divider"></span><span class="header-label">Documentación</span><nav class="top-nav" aria-label="Navegación principal"><a href="${href("/docs/guides/getting-started/")}" ${!landing ? 'class="selected"' : ""}>Guías</a><a href="${href("/docs/reference/overview/")}">API</a></nav><div class="header-actions"><button class="search-trigger" type="button" aria-label="Buscar documentación">${icon("search")}<span>Buscar documentación…</span><kbd>Ctrl K</kbd></button><a class="icon-button github-link" href="https://github.com/Exodo0/ERLC-API" aria-label="Repositorio en GitHub">${icon("github")}</a><button class="icon-button theme-toggle" type="button" aria-label="Cambiar tema">${icon("sun")}</button><button class="icon-button mobile-menu" type="button" aria-label="Abrir navegación" aria-expanded="false" aria-controls="sidebar">${icon("menu")}</button></div></div></header>
  ${content}
  <dialog class="search-dialog" aria-labelledby="search-title"><div class="search-top">${icon("search")}<label class="sr-only" id="search-title" for="search-input">Buscar en la documentación</label><input id="search-input" type="search" autocomplete="off" placeholder="Busca un tema, método u opción…"><button type="button" class="search-close" aria-label="Cerrar búsqueda">Esc</button></div><div class="search-status" role="status">Escribe para buscar en las guías y la API.</div><div class="search-results"></div><div class="search-help">Búsqueda local · sin servicios externos</div></dialog>
  </body></html>`;
}

export function layout(context) {
  const {
    page,
    sidebarSections,
    href,
    escapeHtml,
    version,
    headings,
    html,
    previous,
    next,
    editPath,
  } = context;
  const sidebar = sidebarSections
    .map(
      (section) => {
        const active = section.items.some(([slug]) => slug === page.slug);
        const panelId = `nav-${section.id}`;
        return `<section class="nav-group" data-active="${active}"><h2><button class="nav-section-toggle" type="button" aria-expanded="true" aria-controls="${panelId}"><span>${escapeHtml(section.title)}</span>${icon("chevron")}</button></h2><div class="nav-items" id="${panelId}">${section.items.map(([slug, title]) => `<a href="${href(`/docs/${slug}/`)}"${slug === page.slug ? ' aria-current="page"' : ""}>${escapeHtml(title)}</a>`).join("")}</div></section>`;
      },
    )
    .join("");
  const toc = headings.length
    ? `<aside class="toc" aria-label="En esta página"><p>En esta página</p>${headings.map(({ id, title }) => `<a href="#${id}">${escapeHtml(title)}</a>`).join("")}<a class="toc-help" href="https://github.com/Exodo0/ERLC-API/issues">¿Encontraste un problema?</a></aside>`
    : "";
  const footerLink = (target, label) =>
    target
      ? `<a href="${href(`/docs/${target.slug}/`)}"><span>${label}</span><strong>${escapeHtml(target.title)}</strong></a>`
      : "<span></span>";
  const content = `<div class="docs-layout"><aside class="sidebar" id="sidebar" aria-label="Documentación"><div class="sidebar-heading">${icon("book")}<span>Documentación</span><span class="version">v${version}</span></div><nav class="sidebar-nav" aria-label="Navegación de documentación">${sidebar}</nav><a class="sidebar-official" href="https://apidocs.erlc.gg/">Documentación oficial de ER:LC</a></aside><main id="main-content" class="article-wrap"><div class="breadcrumb"><a href="${href("/docs/guides/getting-started/")}">Docs</a><span>/</span><span>${page.slug?.startsWith("reference/") ? "Referencia de API" : "Guías"}</span></div><div class="article-heading"><span class="eyebrow">${page.slug?.startsWith("reference/") ? "REFERENCIA" : "GUÍA"}</span><h1>${escapeHtml(page.title)}</h1><p>${escapeHtml(page.description)}</p></div><article class="prose">${html}</article>${editPath ? `<div class="article-meta"><a href="https://github.com/Exodo0/ERLC-API/edit/codex/documentation-site/${editPath}">Editar esta página</a><span>erlc-api v${version}</span></div>` : ""}<nav class="page-pagination" aria-label="Páginas de la guía">${footerLink(previous, "Anterior")}${footerLink(next, "Siguiente")}</nav><footer class="docs-footer">erlc-api · MIT · Proyecto de la comunidad, independiente de ER:LC.</footer></main>${toc}</div>`;
  return shell({ ...context, title: page.title, description: page.description, content });
}

export function home(context) {
  const { href, heroCode, version } = context;
  const paths = [
    {
      title: "Tu primera integración",
      text: "Instala, configura tu Server-Key y consulta los datos de tu servidor.",
      url: "/docs/guides/getting-started/",
      icon: "terminal",
      label: "PRIMEROS PASOS",
    },
    {
      title: "Un dashboard con Next.js",
      text: "Conecta tu interfaz con un backend que mantiene privadas las credenciales.",
      url: "/docs/guides/nextjs/",
      icon: "layers",
      label: "INTEGRACIÓN WEB",
    },
    {
      title: "Cada método, cada tipo",
      text: "Explora la API pública, generada desde las declaraciones del paquete.",
      url: "/docs/reference/overview/",
      icon: "book",
      label: "REFERENCIA API",
    },
  ];
  const content = `<main id="main-content"><section class="hero"><div class="hero-grid"></div><div class="hero-inner"><div class="hero-copy"><a class="release-pill" href="${href("/docs/guides/migration/")}"><span>v${version}</span> ESM · JavaScript & TypeScript</a><h1>Tu servidor ER:LC.<br><span>En unas líneas<br>de código.</span></h1><p>Consulta jugadores, ejecuta comandos e integra tu servidor con tus propias herramientas. Un cliente tipado, sin dependencias de runtime.</p><div class="hero-buttons"><a class="button primary" href="${href("/docs/guides/getting-started/")}">Empezar a construir</a><a class="button secondary" href="${href("/docs/reference/overview/")}">Explorar la API</a></div><div class="install-command"><span>$</span><code id="install-code">npm install erlc-api</code><button type="button" class="copy-install" aria-label="Copiar comando de instalación">Copiar</button></div><div class="install-tabs" role="group" aria-label="Gestor de paquetes"><button aria-pressed="true" data-manager="npm">npm</button><button aria-pressed="false" data-manager="pnpm">pnpm</button><button aria-pressed="false" data-manager="yarn">yarn</button><button aria-pressed="false" data-manager="bun">bun</button></div></div><div class="hero-example"><div class="editor-heading"><span class="editor-dots"><i></i><i></i><i></i></span><span>index.js</span><span class="editor-tag">ESM</span></div>${heroCode}<div class="editor-output"><span class="output-label">RESPUESTA ILUSTRATIVA</span><code><span>›</span> Liberty County Roleplay<br><span>›</span> Players: [{ Player: "Alex:12345", … }]</code></div><div class="code-caption"><span class="caption-line"></span>Una petición. Solo los datos que necesitas.</div></div></div></section><section class="compat-strip" aria-label="Compatibilidad"><span>Listo para tu stack</span><strong>JavaScript <small>.js · .mjs</small></strong><strong>TypeScript <small>.ts</small></strong><strong>Node.js <small>20.8+</small></strong><strong>Next.js <small>Servidor Node</small></strong></section><section class="start-section"><div class="section-heading"><div><span class="eyebrow">DE LA IDEA A TU INTEGRACIÓN</span><h2>Elige dónde empezar.</h2></div><p>Guías prácticas para construir.<br>Una referencia para profundizar.</p></div><div class="path-grid">${paths.map((path) => `<a class="path-card" href="${href(path.url)}"><div class="card-icon">${icon(path.icon)}</div><span class="eyebrow">${path.label}</span><h3>${path.title}</h3><p>${path.text}</p><span class="card-link">Abrir documentación</span></a>`).join("")}</div></section><section class="capabilities"><div><span class="eyebrow">CONTROL EXPLÍCITO</span><h2>Una base pequeña.<br>Espacio para tus ideas.</h2><p>El cliente se ocupa de las peticiones. Tú decides cómo se comporta tu integración.</p><a class="text-link" href="${href("/docs/guides/client-configuration/")}">Conocer la configuración</a></div><div class="capability-list"><div>${icon("book")}<div><h3>Datos con tipos, desde el origen</h3><p>Los campos que solicitas con <code>include</code> aparecen en la respuesta inferida de TypeScript.</p></div></div><div>${icon("layers")}<div><h3>Estado aislado por servidor</h3><p>Credenciales, caché y buckets de rate limits pertenecen a cada instancia del cliente.</p></div></div><div>${icon("terminal")}<div><h3>Herramientas para producción</h3><p>Reintentos de lecturas seguras, cancelación, errores estructurados y verificación de webhooks.</p></div></div></div></section><section class="closing"><div><span class="eyebrow">EMPIEZA CON UNA CONSULTA</span><h2>La próxima herramienta es tuya.</h2><p>De tu primer script a un dashboard de administración.</p></div><a class="button primary" href="${href("/docs/guides/getting-started/")}">Leer la guía</a></section></main><footer class="home-footer"><a class="brand" href="${href("/")}">erlc<span class="muted">-api</span></a><p>Un proyecto de la comunidad. Independiente de ER:LC.</p><a href="https://github.com/Exodo0/ERLC-API">GitHub</a><a href="https://www.npmjs.com/package/erlc-api">npm</a><span>MIT</span></footer>`;
  return shell({
    ...context,
    title: "Construye con tu servidor ER:LC",
    description:
      "Cliente ESM para la API de servidores privados de ER:LC. Guías completas de JavaScript, TypeScript, Next.js y referencia de API.",
    content,
    landing: true,
  });
}
