import assert from "node:assert/strict";
import { readdir, readFile, stat } from "node:fs/promises";
import { dirname, resolve } from "node:path";
import test from "node:test";
import { fileURLToPath } from "node:url";
import { searchPages } from "../public/search.js";

const root = resolve(dirname(fileURLToPath(import.meta.url)), "../out");
const manifest = JSON.parse(await readFile(resolve(root, "site-manifest.json"), "utf8"));
const htmlFiles = ["index.html", "404.html", ...manifest.pages.map((page) => page.path)];

test("search finds accented titles, API names and content, with deterministic empty states", async () => {
  const index = JSON.parse(await readFile(resolve(root, "search-index.json"), "utf8"));
  assert.equal(searchPages(index, "cache")[0].title, "Caché y concurrencia");
  assert.equal(searchPages(index, "next.js")[0].title, "Next.js");
  assert(searchPages(index, "timeoutMs").length > 0);
  assert(searchPages(index, "webhook firma").some((page) => page.title === "Event Webhooks"));
  assert.deepEqual(searchPages(index, "  "), []);
  assert.deepEqual(searchPages(index, "term-that-does-not-exist-9876"), []);
  assert(searchPages(index, "servidor", 2).length <= 2);
});

test("every documentation page has a title, content and a complete search entry", async () => {
  const search = JSON.parse(await readFile(resolve(root, "search-index.json"), "utf8"));
  assert.equal(search.length, manifest.pages.length);
  assert.equal(new Set(search.map((page) => page.url)).size, manifest.pages.length);
  for (const page of manifest.pages) {
    const html = await readFile(resolve(root, page.path), "utf8");
    assert(html.includes(`<h1>${page.title}</h1>`), page.slug);
    assert(html.includes('aria-current="page"'), page.slug);
    const entry = search.find((entry) => entry.title === page.title);
    assert(entry?.content.length > 150, `${page.slug} needs searchable content`);
  }
  assert.deepEqual(manifest.documentedExports, manifest.publicExports);
});

test("all internal links, anchors, scripts and styles resolve in the static export", async () => {
  for (const file of htmlFiles) {
    const html = await readFile(resolve(root, file), "utf8");
    const pathname = file === "index.html" ? "" : file.replace(/index\.html$/, "");
    const pageUrl = new URL(`${manifest.base}${pathname}`, "https://docs.test");
    for (const match of html.matchAll(/(?:href|src)="([^"]+)"/g)) {
      const target = new URL(match[1].replaceAll("&amp;", "&"), pageUrl);
      if (target.origin !== pageUrl.origin) continue;
      assert(
        target.pathname.startsWith(manifest.base),
        `${file}: link escapes the configured base`,
      );
      let local = resolve(root, target.pathname.slice(manifest.base.length));
      if ((await stat(local)).isDirectory()) local = resolve(local, "index.html");
      assert((await stat(local)).isFile(), `${file}: missing ${match[1]}`);
      if (target.hash) {
        const content = await readFile(local, "utf8");
        assert(
          content.includes(`id="${decodeURIComponent(target.hash.slice(1))}"`),
          `${file}: missing anchor ${match[1]}`,
        );
      }
    }
    const ids = [...html.matchAll(/\bid="([^"]+)"/g)].map((match) => match[1]);
    assert.equal(ids.length, new Set(ids).size, `${file}: duplicate IDs`);
  }
});

test("the website includes local interactive assets and no credential placeholders in public forms", async () => {
  const assets = await readdir(resolve(root, "assets"));
  assert(assets.includes("app.js") && assets.includes("styles.css") && assets.includes("theme.js"));
  const home = await readFile(resolve(root, "index.html"), "utf8");
  assert(home.includes('class="search-dialog"'));
  assert(home.includes('aria-label="Cambiar tema"'));
  assert(home.includes('data-manager="pnpm"'));
  for (const file of htmlFiles) {
    const html = await readFile(resolve(root, file), "utf8");
    assert(!/<input[^>]+(?:name|id)="(?:serverKey|globalToken)"/.test(html));
    assert(!/<script[^>]+src="https?:/.test(html), "site must load without third-party scripts");
  }
});
