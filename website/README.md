# ERLC-API documentation site

Spanish documentation for `erlc-api`, with a landing page, guides, and an API reference generated from the library's built declarations. The presentation follows the requested documentation portal pattern: top navigation, sidebar, article, and page outline. All copy and examples describe this repository's API.

```sh
pnpm install --frozen-lockfile
pnpm run docs:check
pnpm run docs:dev
```

Open `http://localhost:4173`. `docs:dev` rebuilds once and starts a local static server; run `docs:build` again after edits and refresh the page. `PORT` overrides the preview port.

- Edit guides in `website/content/guides/*.md`; navigation and descriptions live in `website/navigation.mjs`.
- API pages are generated from `dist/*.d.ts`, including JSDoc and complete signatures. The build rejects undocumented root exports.
- The search index contains all guides and reference pages. Search, copy buttons, theme, package manager tabs, mobile navigation, and the section outline run in local JavaScript.
- `docs:check` builds the library and website, then checks internal links, anchors, search coverage, and API coverage. The docs workflow runs on pushes to `codex/documentation-site` and on relevant pull requests.

The static output is `website/out/`. It can be hosted on any static hosting service; no backend, ER:LC credentials, release, or tag is required. This branch does not deploy automatically.

For a subdirectory host such as GitHub Pages, build and verify using a base path:

```sh
DOCS_BASE_PATH=/ERLC-API/ pnpm run docs:check
DOCS_BASE_PATH=/ERLC-API/ pnpm run docs:dev
```

Keep the leading and trailing slash. Upload the contents of `website/out/`, preserving directories. The output includes `404.html`; configure the host to serve it for missing URLs. The edit links target `codex/documentation-site`; update that branch in `website/scripts/layout.mjs` if the documentation later moves to another branch.

The package's `files` allowlist excludes `website/`, so neither source nor generated site files enter the npm tarball. Markdown and syntax highlighting are development dependencies only.
