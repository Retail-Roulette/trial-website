import { cities } from '../data/citiesData.js';
import { spotType, spotsFor } from './spots.js';
import { sanitizeText } from './validation.js';

/**
 * Lowercases and strips accents so searches are forgiving: "pinon" finds "Piñon", "cafe" finds "Café".
 * normalize('NFD') splits "ñ" into "n" + a combining tilde, and the regex removes the combining marks.
 */
export function normalize(text) {
  return text
    .toLowerCase()
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '');
}

/** Every piece of text a city can be found by: name, state, region, cuisine, theme and its real local businesses. */
function searchableText(city) {
  return normalize(
    [
      city.name,
      city.state,
      city.stateName,
      city.subregion,
      city.theme,
      ...city.cuisines,
      ...spotsFor(city.id).flatMap((spot) => [spot.name, spotType(spot), ...spot.cuisine]),
    ].join(' | '),
  );
}

// Build the search index once when the module loads, not on every keystroke.
const INDEX = cities.map((city) => ({ city, text: searchableText(city) }));

/**
 * Filters cities by keyword, region and cuisine. All three must match.
 * Multi-word searches match when every word appears somewhere ("bbq texas" finds Austin).
 *
 * @param {string} rawQuery  what the user typed
 * @param {string} region    a REGIONS id, or 'all'
 * @param {string} cuisine   a CUISINES label, or 'All Cuisines'
 */
export function searchCities(rawQuery, region, cuisine) {
  const words = normalize(sanitizeText(rawQuery, 60)).split(' ').filter(Boolean);

  const results = INDEX.filter(
    ({ city, text }) =>
      (region === 'all' || city.region === region) &&
      (cuisine === 'All Cuisines' || city.cuisines.includes(cuisine)) &&
      words.every((word) => text.includes(word)),
  ).map(({ city }) => city);

  return {
    results,
    isFiltering: words.length > 0 || region !== 'all' || cuisine !== 'All Cuisines',
  };
}
