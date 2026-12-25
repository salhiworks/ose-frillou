// Allergens are read from the ingredients, never typed a second time: every
// word written in CAPITALS in a product's ingredients is one of its allergens.
export interface Listed { slug: string; productType?: string; attributes?: Record<string, unknown> }

/** The words in capitals, in lower case, each once: "ground ALMONDS, EGG white" gives almonds and egg. */
export const inCapitals = (ingredients: string): string[] => [...new Set([...ingredients.matchAll(/(?<!\p{L})\p{Lu}[\p{Lu}\p{M}]{2,}(?!\p{L})/gu)].map((m) => m[0].toLowerCase()))];

const ingredientsOf = (p: Listed) => (typeof p.attributes?.ingredients === 'string' ? p.attributes.ingredients.trim() : '');
export const insideOf = (p: Listed): string[] => (Array.isArray(p.attributes?.inside) ? p.attributes.inside.filter((s): s is string => typeof s === 'string') : []);

/**
 * What a product contains, or null when that cannot be said for certain: no
 * ingredients, or a box with a flavour the shop no longer has. The shop then
 * says so instead of showing a shorter list.
 */
export function allergensOf(p: Listed, all: readonly Listed[]): string[] | null {
  const inside = insideOf(p), own = ingredientsOf(p);
  if (!inside.length) return own ? inCapitals(own) : null;
  const parts = inside.map((slug) => all.find((x) => x.slug === slug)).map((x) => (x && ingredientsOf(x) ? inCapitals(ingredientsOf(x)) : null));
  return parts.some((x) => x === null) ? null : [...new Set([...parts.flatMap((x) => x!), ...inCapitals(own)])];
}

const NUT = /^(almond|hazelnut|walnut|cashew|pecan|pistachio|macadamia|brazil)s?$/;
export const isNut = (word: string) => NUT.test(word);
/** "nuts (almonds, pistachios), egg, milk": whoever avoids nuts sees the word first. */
export function sayAllergens(list: readonly string[]): string {
  const nuts = list.filter(isNut), rest = list.filter((x) => !isNut(x)).sort();
  return [...(nuts.length ? [`nuts (${nuts.join(', ')})`] : []), ...rest].join(', ');
}
