import localSpots from '../data/localSpots.json';

/** Friendly names for OpenStreetMap place types. */
export const KIND_LABELS = {
  // Food
  restaurant: 'Restaurant',
  cafe: 'Café',
  bakery: 'Bakery',
  deli: 'Deli',
  cheese: 'Cheese shop',
  seafood: 'Seafood market',
  confectionery: 'Candy shop',
  coffee: 'Coffee roaster',
  pastry: 'Pastry shop',
  // Culture: shops and venues
  art: 'Art shop',
  craft: 'Craft shop',
  gift: 'Gift shop',
  books: 'Bookstore',
  music: 'Record store',
  musical_instrument: 'Instrument shop',
  antiques: 'Antiques',
  frame: 'Frame shop',
  fabric: 'Fabric shop',
  gallery: 'Art gallery',
  arts_centre: 'Arts center',
  // Culture: handmade crafts
  pottery: 'Pottery studio',
  ceramics: 'Ceramics studio',
  handicraft: 'Handicrafts',
  atelier: 'Artist studio',
  glassblower: 'Glassblower',
  woodcarving: 'Woodcarver',
  potter: 'Pottery studio',
  jeweller: 'Jewelry maker',
  glaziery: 'Glass studio',
  glass: 'Glass studio',
  woodworker: 'Woodworker',
  carpenter: 'Woodworker',
  leather: 'Leather maker',
  blacksmith: 'Blacksmith',
  metal_construction: 'Metalworker',
  weaver: 'Weaver',
  printmaker: 'Printmaker',
  bookbinder: 'Bookbinder',
  luthier: 'Instrument maker',
  sculptor: 'Sculptor',
  textile: 'Textile maker',
  quilter: 'Quilter',
  basket_maker: 'Basket maker',
  candlemaker: 'Candle maker',
  soap_maker: 'Soap maker',
  letterpress: 'Letterpress studio',
  saddler: 'Saddle maker',
  tailor: 'Tailor',
  hatmaker: 'Hat maker',
  shoemaker: 'Shoemaker',
  upholsterer: 'Upholsterer',
  stonemason: 'Stonemason',
  watchmaker: 'Watchmaker',
};

/** Second safety check (the fetch script already filters): only allow real web links in href. */
export const isWebLink = (url) => typeof url === 'string' && /^https?:\/\//i.test(url);

/** Turns "coffee_shop" into "Coffee shop". */
export const prettify = (text) => {
  const spaced = text.replace(/_/g, ' ');
  return spaced.charAt(0).toUpperCase() + spaced.slice(1);
};

/** Cuisine tags in title case: "latin american" -> "Latin American", "tex-mex" -> "Tex-Mex". */
export const cuisineLabel = (text) => text.replace(/_/g, ' ').replace(/(^|[\s-])(\p{L})/gu, (_, gap, letter) => gap + letter.toUpperCase());

/** The real businesses saved for a city (food first, then culture). */
export const spotsFor = (cityId) => localSpots.spots?.[cityId] ?? [];

/** A readable type for a spot, e.g. "Bakery" or "Art gallery". */
export const spotType = (spot) => KIND_LABELS[spot.kind] ?? prettify(spot.kind);

/** Total number of real businesses across every city. */
export const totalSpots = Object.values(localSpots.spots ?? {}).reduce((sum, list) => sum + list.length, 0);
