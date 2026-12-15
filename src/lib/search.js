import { categoryLabel } from '../data/categories.js';
import { cities } from '../data/cities.js';
import { makers } from '../data/makers.js';
import { sanitizeText } from './validation.js';

/**
 * Lowercases and strips accents so searches are forgiving: "pinon" finds "Piñon", "botanica" finds "Botánica".
 * normalize('NFD') splits "ñ" into "n" + a combining tilde, and the regex removes the combining marks.
 */
export function normalize(text) {
  return text
    .toLowerCase()
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '');
}

/**
 * Filters cities, box items and makers by a keyword and a category.
 *
 * Rules:
 *   - An item matches if it is in the selected category AND the keyword appears in the item's
 *     name, maker or category, or in its city's name, state or theme ("portland" shows all Portland items).
 *   - A city is shown if at least one of its items matches.
 *   - A maker matches if they're in the selected category AND the keyword appears in their
 *     business name, founder, location, role or the item they made.
 *
 * @param {string} rawQuery  what the user typed
 * @param {string} category  'all' | 'food' | 'art' | 'wellness'
 */
export function searchCatalog(rawQuery, category) {
  const query = normalize(sanitizeText(rawQuery, 60));
  const inCategory = (itemCategory) => category === 'all' || itemCategory === category;
  const contains = (...fields) => !query || fields.some((field) => normalize(field).includes(query));

  const cityResults = cities
    .map((city) => {
      const cityMatches = contains(city.name, city.state, city.theme);
      const items = city.items.filter(
        (item) => inCategory(item.category) && (cityMatches || contains(item.name, item.maker, categoryLabel(item.category))),
      );
      return { city, items };
    })
    .filter((result) => result.items.length > 0);

  const makerResults = makers.filter(
    (maker) =>
      inCategory(maker.category) &&
      contains(maker.business, maker.founder, maker.location, maker.role, maker.item, categoryLabel(maker.category)),
  );

  return {
    query,
    cityResults,
    makerResults,
    itemCount: cityResults.reduce((total, result) => total + result.items.length, 0),
    isFiltering: query !== '' || category !== 'all',
  };
}
