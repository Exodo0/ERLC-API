import { searchPages } from "./search.js";

const base = document.body.dataset.base;
const dialog = document.querySelector(".search-dialog");
const input = document.querySelector("#search-input");
const results = document.querySelector(".search-results");
const status = document.querySelector(".search-status");
let indexPromise;
let searchVersion = 0;

const mobileViewport = window.matchMedia("(max-width: 760px)");
function syncNavigation() {
  const sidebar = document.querySelector(".sidebar");
  if (sidebar)
    sidebar.inert = mobileViewport.matches && !document.body.classList.contains("nav-open");
}
syncNavigation();
mobileViewport.addEventListener("change", syncNavigation);

for (const button of document.querySelectorAll(".nav-section-toggle")) {
  button.addEventListener("click", () => {
    const expanded = button.getAttribute("aria-expanded") === "true";
    const panel = document.getElementById(button.getAttribute("aria-controls"));
    if (!panel) return;
    button.setAttribute("aria-expanded", String(!expanded));
    panel.hidden = expanded;
  });
}

function loadIndex() {
  if (!indexPromise) {
    indexPromise = fetch(`${base}search-index.json`)
      .then((response) => {
        if (!response.ok) throw new Error("Search index unavailable");
        return response.json();
      })
      .catch((error) => {
        indexPromise = undefined;
        throw error;
      });
  }
  return indexPromise;
}

async function search() {
  const version = ++searchVersion;
  const query = input.value.trim();
  results.replaceChildren();
  if (!query) {
    status.textContent = "Escribe para buscar en las guías y la API.";
    return;
  }
  status.textContent = "Buscando…";
  try {
    const index = await loadIndex();
    if (version !== searchVersion) return;
    const matches = searchPages(index, query);
    status.textContent = matches.length
      ? `${matches.length} resultados para “${input.value.trim()}”`
      : "Sin resultados. Prueba con server, caché, webhooks o Next.js.";
    for (const page of matches) {
      const link = document.createElement("a");
      link.className = "search-result";
      link.href = page.url;
      const group = document.createElement("small");
      group.textContent = page.group;
      const title = document.createElement("strong");
      title.textContent = page.title;
      const description = document.createElement("p");
      description.textContent = page.description;
      link.append(group, title, description);
      results.append(link);
    }
  } catch {
    if (version === searchVersion)
      status.textContent =
        "No se pudo cargar la búsqueda. Inténtalo de nuevo o usa la navegación lateral.";
  }
}

for (const button of document.querySelectorAll(".search-trigger")) {
  button.addEventListener("click", () => {
    dialog.showModal();
    input.focus();
    search();
  });
}
document.querySelector(".search-close").addEventListener("click", () => dialog.close());
dialog.addEventListener("click", (event) => {
  if (event.target === dialog) dialog.close();
});
input.addEventListener("input", search);
input.addEventListener("keydown", (event) => {
  if (event.key === "ArrowDown") {
    results.querySelector("a")?.focus();
    event.preventDefault();
  }
  if (event.key === "Enter") results.querySelector("a")?.click();
});
results.addEventListener("keydown", (event) => {
  const links = [...results.querySelectorAll("a")];
  const current = links.indexOf(document.activeElement);
  if (event.key === "ArrowDown") {
    links[Math.min(current + 1, links.length - 1)]?.focus();
    event.preventDefault();
  }
  if (event.key === "ArrowUp") {
    if (current <= 0) input.focus();
    else links[current - 1].focus();
    event.preventDefault();
  }
});
document.addEventListener("keydown", (event) => {
  if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === "k") {
    event.preventDefault();
    if (dialog.open) dialog.close();
    else {
      dialog.showModal();
      input.focus();
      search();
    }
  }
  if (event.key === "Escape") {
    document.body.classList.remove("nav-open");
    document.querySelector(".mobile-menu")?.setAttribute("aria-expanded", "false");
    syncNavigation();
  }
});

document.querySelector(".theme-toggle").addEventListener("click", () => {
  const theme = document.documentElement.dataset.theme === "dark" ? "light" : "dark";
  document.documentElement.dataset.theme = theme;
  try {
    localStorage.setItem("erlc-docs-theme", theme);
  } catch {
    /* Theme still works without storage. */
  }
});

document.querySelector(".mobile-menu").addEventListener("click", (event) => {
  const open = document.body.classList.toggle("nav-open");
  event.currentTarget.setAttribute("aria-expanded", String(open));
  syncNavigation();
});
document.addEventListener("click", (event) => {
  if (
    document.body.classList.contains("nav-open") &&
    !event.target.closest(".sidebar, .mobile-menu")
  ) {
    document.body.classList.remove("nav-open");
    document.querySelector(".mobile-menu").setAttribute("aria-expanded", "false");
    syncNavigation();
  }
});

async function copy(button, text) {
  const original = button.textContent;
  try {
    await navigator.clipboard.writeText(text);
    button.textContent = "Copiado";
  } catch {
    button.textContent = "Selecciona el texto";
  }
  setTimeout(() => {
    button.textContent = original;
  }, 1800);
}
for (const button of document.querySelectorAll(".copy-code")) {
  button.addEventListener("click", () =>
    copy(button, button.closest(".code-block").querySelector("pre code").textContent),
  );
}
document
  .querySelector(".copy-install")
  ?.addEventListener("click", (event) =>
    copy(event.currentTarget, document.querySelector("#install-code").textContent),
  );
const commands = {
  npm: "npm install erlc-api",
  pnpm: "pnpm add erlc-api",
  yarn: "yarn add erlc-api",
  bun: "bun add erlc-api",
};
for (const button of document.querySelectorAll("[data-manager]")) {
  button.addEventListener("click", () => {
    document.querySelector("#install-code").textContent = commands[button.dataset.manager];
    for (const other of document.querySelectorAll("[data-manager]"))
      other.setAttribute("aria-pressed", String(other === button));
  });
}

if ("IntersectionObserver" in window) {
  const observer = new IntersectionObserver(
    (entries) => {
      for (const entry of entries)
        if (entry.isIntersecting) {
          for (const link of document.querySelectorAll(".toc a"))
            link.classList.toggle("active", link.hash === `#${entry.target.id}`);
        }
    },
    { rootMargin: "-90px 0px -65% 0px" },
  );
  for (const heading of document.querySelectorAll(".prose h2[id]")) observer.observe(heading);
}
