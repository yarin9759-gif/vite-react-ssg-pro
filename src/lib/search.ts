// Forgiving Hebrew text search for the product catalog.

// Unifies quote variants (ק"ג / ק״ג, ס'מ / ס׳מ), dashes and spacing so they don't break matches.
function normalizeSearchText(text: string) {
  return text
    .toLowerCase()
    .replace(/["״“”]/g, '"')
    .replace(/['׳‘’`]/g, "'")
    .replace(/[–—־-]/g, ' ')
    .replace(/[\s,]+/g, ' ')
    .trim();
}

// True when every word of the query appears somewhere in the fields, in any order.
export function matchesQuery(query: string, fields: string[]) {
  const words = normalizeSearchText(query).split(' ').filter(Boolean);
  if (words.length === 0) return true;
  const haystack = normalizeSearchText(fields.join(' '));
  return words.every((word) => haystack.includes(word));
}
