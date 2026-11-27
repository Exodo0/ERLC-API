const normalize = (value) =>
  value
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase();

/** Accent-insensitive AND search, ranked by title matches before article content. */
export function searchPages(index, query, limit = 12) {
  const terms = normalize(query.trim()).split(/\s+/).filter(Boolean);
  if (!terms.length) return [];
  return index
    .map((page) => {
      const title = normalize(page.title);
      const text = normalize(`${page.title} ${page.description} ${page.content}`);
      return {
        page,
        score: terms.every((term) => text.includes(term))
          ? terms.reduce((sum, term) => sum + (title.includes(term) ? 10 : 1), 0)
          : 0,
      };
    })
    .filter((item) => item.score > 0)
    .sort((a, b) => b.score - a.score)
    .slice(0, limit)
    .map((item) => item.page);
}
