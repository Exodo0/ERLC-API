import { cp, mkdir, readFile, rm, writeFile } from "node:fs/promises";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { Marked } from "marked";
import { createHighlighter } from "shiki";
import ts from "typescript";
import { pages, sidebarSections } from "../navigation.mjs";
import { home, layout } from "./layout.mjs";

const root = resolve(dirname(fileURLToPath(import.meta.url)), "../..");
const output = resolve(root, "website/out");
const { version } = JSON.parse(await readFile(resolve(root, "package.json"), "utf8"));
const base = process.env.DOCS_BASE_PATH || "/";
if (!/^\/(?:[\w-]+\/)*$/.test(base))
  throw new Error("DOCS_BASE_PATH must start and end with / and contain path segments only");
export const escapeHtml = (value) =>
  String(value).replace(
    /[&<>"']/g,
    (char) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[char],
  );
const href = (path) => `${base}${path.replace(/^\//, "")}`;
const highlight = await createHighlighter({
  themes: ["github-dark", "github-light"],
  langs: ["javascript", "typescript", "tsx", "json", "bash", "html", "css"],
});

const entrypoints = ["index", "client", "errors", "auth", "maps", "webhooks", "types"];
const program = ts.createProgram(
  entrypoints.map((name) => resolve(root, `dist/${name}.d.ts`)),
  {
    module: ts.ModuleKind.NodeNext,
    moduleResolution: ts.ModuleResolutionKind.NodeNext,
    skipLibCheck: true,
  },
);
const checker = program.getTypeChecker();
const moduleExports = (name) =>
  checker.getExportsOfModule(
    checker.getSymbolAtLocation(program.getSourceFile(resolve(root, `dist/${name}.d.ts`))),
  );
const publicNames = moduleExports("index")
  .map((symbol) => symbol.name)
  .sort();
const documented = new Set();
const printer = ts.createPrinter({ removeComments: true });

function apiMarkdown(moduleName, specifier) {
  let result = `Las firmas siguientes se generan desde las declaraciones de la versión **${version}**. Los comentarios originales del código fuente se conservan como descripción.\n\n`;
  for (const exported of moduleExports(moduleName)
    .filter((symbol) => publicNames.includes(symbol.name))
    .sort((a, b) => a.name.localeCompare(b.name))) {
    const symbol =
      exported.flags & ts.SymbolFlags.Alias ? checker.getAliasedSymbol(exported) : exported;
    const declaration = symbol.getDeclarations()?.[0];
    if (!declaration) throw new Error(`Missing declaration for ${exported.name}`);
    documented.add(exported.name);
    const description = ts.displayPartsToString(symbol.getDocumentationComment(checker));
    let node = declaration;
    if (ts.isClassDeclaration(node)) {
      node = ts.factory.updateClassDeclaration(
        node,
        node.modifiers,
        node.name,
        node.typeParameters,
        node.heritageClauses,
        node.members.filter((member) => !member.name || !ts.isPrivateIdentifier(member.name)),
      );
    }
    if (ts.isVariableDeclaration(node)) {
      node = ts.factory.createVariableStatement(
        [
          ts.factory.createModifier(ts.SyntaxKind.ExportKeyword),
          ts.factory.createModifier(ts.SyntaxKind.DeclareKeyword),
        ],
        ts.factory.createVariableDeclarationList([node], ts.NodeFlags.Const),
      );
    }
    const signature =
      exported.name === "Client"
        ? "export { ErlcClient as Client };"
        : printer.printNode(ts.EmitHint.Unspecified, node, declaration.getSourceFile());
    const isType = ts.isInterfaceDeclaration(declaration) || ts.isTypeAliasDeclaration(declaration);
    result += `## ${exported.name}\n\n${description}\n\n\`\`\`ts\nimport ${isType ? "type " : ""}{ ${exported.name} } from "${specifier}";\n\`\`\`\n\n\`\`\`ts\n${signature}\n\`\`\`\n\n`;
  }
  return result;
}

const generated = {
  "reference/client": apiMarkdown("client", "erlc-api"),
  "reference/types": apiMarkdown("types", "erlc-api"),
  "reference/errors": apiMarkdown("errors", "erlc-api"),
  "reference/auth": apiMarkdown("auth", "erlc-api/auth"),
  "reference/maps": apiMarkdown("maps", "erlc-api/maps"),
  "reference/webhooks": apiMarkdown("webhooks", "erlc-api/webhooks"),
  "reference/overview": `El paquete **erlc-api ${version}** publica ESM y declaraciones TypeScript. Usa los puntos de entrada declarados; los archivos internos no son una API de importación estable.\n\n## Puntos de entrada\n\n| Import | Contenido |\n| --- | --- |\n| \`erlc-api\` | Cliente, errores, tipos y reexports de helpers. |\n| \`erlc-api/auth\` | Parser de Server-Key y enlaces de autorización. |\n| \`erlc-api/maps\` | Mapas públicos y orientación de coordenadas. |\n| \`erlc-api/webhooks\` | Verificación Ed25519 y parser. |\n| \`erlc-api/package.json\` | Metadatos del paquete. |\n\n## Imports habituales\n\n\`\`\`ts\nimport { ErlcClient, ErlcError, type ErlcClientOptions } from "erlc-api";\nimport { createAuthorizationUrlFromServerKey } from "erlc-api/auth";\nimport { fetchMapImages } from "erlc-api/maps";\nimport { parseEventWebhook } from "erlc-api/webhooks";\n\`\`\`\n\n## Contratos\n\nCada [cliente](/docs/reference/client/) tiene estado privado por instancia. Los [tipos](/docs/reference/types/) conservan la forma de ER:LC y hacen inferencia de los includes solicitados. Los [errores](/docs/reference/errors/) mantienen códigos y detalles; los webhooks usan su propia clase de verificación.\n\nLas páginas de referencia se generan desde los archivos de declaraciones del build. La generación comprueba que cada export público del módulo raíz aparezca en una página de referencia.\n`,
};
for (const name of publicNames)
  if (!documented.has(name)) throw new Error(`Undocumented public export: ${name}`);

function code(text, language = "text") {
  const aliases = {
    js: "javascript",
    ts: "typescript",
    sh: "bash",
    shell: "bash",
    env: "text",
    text: "text",
  };
  const lang = aliases[language] || language;
  const supported = highlight.getLoadedLanguages().includes(lang) ? lang : "text";
  return `<div class="code-block"><div class="code-bar"><span>${escapeHtml(language)}</span><button type="button" class="copy-code" aria-label="Copiar código">Copiar</button></div>${highlight.codeToHtml(text, { lang: supported, themes: { light: "github-light", dark: "github-dark" }, defaultColor: "dark" })}</div>`;
}

function render(markdown) {
  const headings = [];
  const used = new Map();
  const marked = new Marked({
    gfm: true,
    renderer: {
      heading({ tokens, depth, text }) {
        const label = text.replace(/[`*_]/g, "");
        const slug = label
          .normalize("NFD")
          .replace(/[\u0300-\u036f]/g, "")
          .toLowerCase()
          .replace(/[^a-z0-9]+/g, "-")
          .replace(/^-|-$/g, "");
        const count = used.get(slug) || 0;
        used.set(slug, count + 1);
        const id = count ? `${slug}-${count}` : slug;
        if (depth === 2) headings.push({ title: label, id });
        return `<h${depth} id="${id}">${this.parser.parseInline(tokens)}<a class="heading-anchor" href="#${id}" aria-label="Enlace a ${escapeHtml(label)}">#</a></h${depth}>`;
      },
      code({ text, lang }) {
        return code(text, lang?.split(" ")[0]);
      },
      link({ href: target, tokens }) {
        const url = target.startsWith("/") ? href(target) : target;
        if (!/^(?:https?:|mailto:|\/|#|\.\.?\/)/i.test(url))
          throw new Error(`Unsupported link: ${url}`);
        return `<a href="${escapeHtml(url)}">${this.parser.parseInline(tokens)}</a>`;
      },
    },
  });
  return { html: marked.parse(markdown), headings };
}

await rm(output, { recursive: true, force: true });
await mkdir(output, { recursive: true });
await cp(resolve(root, "website/public"), resolve(output, "assets"), { recursive: true });
const context = { version, pages, sidebarSections, href, escapeHtml, base };
const search = [];
for (const [index, page] of pages.entries()) {
  const markdown =
    generated[page.slug] ||
    (await readFile(resolve(root, `website/content/${page.slug}.md`), "utf8"));
  const article = render(markdown);
  const directory = resolve(output, `docs/${page.slug}`);
  await mkdir(directory, { recursive: true });
  const editPath = page.slug.startsWith("reference/")
    ? "src/index.ts"
    : `website/content/${page.slug}.md`;
  await writeFile(
    resolve(directory, "index.html"),
    layout({
      ...context,
      page,
      ...article,
      previous: pages[index - 1],
      next: pages[index + 1],
      editPath,
    }),
  );
  search.push({
    title: page.title,
    description: page.description,
    group: page.group,
    url: href(`/docs/${page.slug}/`),
    content: markdown
      .replace(/```[\s\S]*?```/g, " ")
      .replace(/[#*`>|]/g, " ")
      .replace(/\s+/g, " "),
  });
}
const heroCode = code(
  'import { ErlcClient } from "erlc-api";\n\nconst client = new ErlcClient({\n  serverKey: process.env.ERLC_SERVER_KEY,\n});\n\nconst server = await client.server.get({\n  include: ["players", "vehicles"],\n});\n\nconsole.log(server.Name);\nconsole.table(server.Players);',
  "js",
);
await writeFile(resolve(output, "index.html"), home({ ...context, heroCode }));
await writeFile(
  resolve(output, "404.html"),
  layout({
    ...context,
    page: {
      title: "Página no encontrada",
      description: "El enlace no corresponde a una página de esta guía.",
      group: "Documentación",
    },
    html: `<p>Vuelve a <a href="${href("/docs/guides/getting-started/")}">primeros pasos</a> o usa el buscador para encontrar un tema.</p>`,
    headings: [],
  }),
);
await writeFile(resolve(output, "search-index.json"), JSON.stringify(search));
await writeFile(
  resolve(output, "site-manifest.json"),
  JSON.stringify(
    {
      version,
      base,
      pages: pages.map((page) => ({ ...page, path: `docs/${page.slug}/index.html` })),
      publicExports: publicNames,
      documentedExports: [...documented].sort(),
    },
    null,
    2,
  ),
);
highlight.dispose();
console.log(
  `Built website/out: landing + ${pages.length} documentation pages; ${publicNames.length} public exports covered.`,
);
