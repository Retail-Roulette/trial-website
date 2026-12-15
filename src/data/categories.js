/**
 * Product categories used by the search filter pills.
 * Every box item and maker has a `category` that matches one of these ids.
 */
export const CATEGORIES = [
  { id: 'all', label: 'All' },
  { id: 'food', label: 'Food & Drink' },
  { id: 'art', label: 'Art & Home' },
  { id: 'wellness', label: 'Wellness' },
];

/** Looks up the display label for a category id, e.g. "food" -> "Food & Drink". */
export function categoryLabel(id) {
  return CATEGORIES.find((category) => category.id === id)?.label ?? id;
}
