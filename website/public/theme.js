// Runs before styles are painted to preserve the chosen theme without a flash.
try {
  const stored = localStorage.getItem("erlc-docs-theme");
  document.documentElement.dataset.theme = stored === "light" ? "light" : "dark";
} catch {
  document.documentElement.dataset.theme = "dark";
}
