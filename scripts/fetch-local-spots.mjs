/**
 * Fetches real, independent places for every Marlowby city from OpenStreetMap: food spots
 * (restaurants, cafés, bakeries) and culture spots (craft studios, galleries, art and gift shops,
 * bookstores), all (via the free Overpass API) and saves them to src/data/localSpots.json.
 *
 * Run it with:  npm run fetch:spots
 * Each city gets up to 3 food spots and 3 culture spots, so every box links to more than food.
 *
 * Why a build-time script instead of calling the API from the website?
 *   - Speed: visitors load a small JSON file instead of waiting on 38 live API calls.
 *   - Reliability: the site still works if the API is slow or down.
 *   - Politeness: Overpass is a free, shared service, so we query it once, not on every page view.
 *
 * Data © OpenStreetMap contributors, available under the Open Database License (ODbL).
 * The site must show that credit wherever this data appears.
 */
import { readFile, writeFile } from 'node:fs/promises';
import { cities } from '../src/data/citiesData.js';

// Public Overpass servers. They're free and shared, so they sometimes get busy; the script rotates between them.
const ENDPOINTS = [
  'https://overpass-api.de/api/interpreter',
  'https://maps.mail.ru/osm/tools/overpass/api/interpreter',
];
// Pass --refresh to re-fetch every city; otherwise cities already saved are skipped (handy if a run is interrupted).
const REFRESH = process.argv.includes('--refresh');
// Pass --refresh-culture to keep the food spots but re-fetch every city's culture spots.
const REFRESH_CULTURE = process.argv.includes('--refresh-culture');
// Pass --refresh-food to keep the culture spots but re-fetch every city's food spots.
const REFRESH_FOOD = process.argv.includes('--refresh-food');
const USER_AGENT = 'MarlowbyStudentProject/1.0 (web design competition entry)';
const SEARCH_RADIUS_METERS = 4000;
const SPOTS_PER_GROUP = 3; // 3 food + 3 culture per city
const OUTPUT = new URL('../src/data/localSpots.json', import.meta.url);

/** OpenStreetMap `cuisine` / `shop` values that count as a match for each Marlowby cuisine filter. */
const CUISINE_KEYWORDS = {
  Seafood: ['seafood', 'fish', 'oyster', 'crab', 'lobster', 'poke', 'fish_and_chips'],
  'BBQ & Smoked': ['barbecue', 'bbq', 'smokehouse', 'american_bbq'],
  'Spice & Heat': ['mexican', 'tex-mex', 'ethiopian', 'cajun', 'creole', 'thai', 'indian', 'somali', 'korean', 'vietnamese', 'lebanese', 'middle_eastern', 'new_mexican', 'chicken', 'sichuan', 'szechuan', 'taco', 'tacos', 'cuban'],
  'Breads & Pizza': ['pizza', 'bagel', 'bakery', 'sandwich', 'deli', 'bread', 'polish', 'pierogi'],
  'Sweets & Treats': ['dessert', 'ice_cream', 'donut', 'pastry', 'cake', 'chocolate', 'confectionery', 'bakery', 'frozen_yogurt'],
  'Coffee & Tea': ['coffee_shop', 'coffee', 'tea', 'cafe'],
  'Cheese & Dairy': ['cheese', 'dairy'],
};

/**
 * Each city's signature foods (from its box theme), matched against OSM cuisine tags and place names.
 * A food spot that serves one of these ranks far above a generic café, so Chicago gets deep dish, Austin gets BBQ.
 */
const SIGNATURE_FOODS = {
  anchorage: ['seafood', 'salmon', 'fish', 'reindeer'],
  asheville: ['southern', 'barbecue', 'bbq', 'appalachian', 'biscuit'],
  atlanta: ['wings', 'chicken', 'soul_food', 'southern', 'peach'],
  austin: ['barbecue', 'bbq', 'taco', 'tacos', 'tex-mex', 'mexican'],
  baltimore: ['seafood', 'crab', 'crabs', 'oyster'],
  boise: ['basque', 'spanish', 'potato'],
  boston: ['seafood', 'chowder', 'oyster', 'lobster', 'italian', 'pastry', 'cannoli'],
  burlington: ['maple', 'creamery', 'ice_cream', 'american', 'vermont'],
  charleston: ['southern', 'lowcountry', 'seafood', 'oyster', 'shrimp'],
  chicago: ['pizza', 'deep dish', 'deep-dish', 'pizzeria', 'italian_beef', 'hot_dog', 'beef'],
  cincinnati: ['chili', 'goetta', 'german'],
  denver: ['mexican', 'new_mexican', 'chile', 'chili', 'bison', 'steak_house'],
  detroit: ['pizza', 'shawarma', 'lebanese', 'middle_eastern', 'arab', 'coney'],
  honolulu: ['poke', 'hawaiian', 'seafood', 'shave_ice', 'japanese'],
  houston: ['vietnamese', 'cajun', 'crawfish', 'kolache', 'kolaches', 'donut', 'tex-mex'],
  'kansas-city': ['barbecue', 'bbq', 'burnt ends', 'smokehouse'],
  'los-angeles': ['korean', 'korean_barbecue', 'birria', 'mexican', 'taco', 'tacos'],
  memphis: ['barbecue', 'bbq', 'soul_food', 'southern', 'ribs'],
  miami: ['cuban', 'latin_american', 'cafecito', 'bakery'],
  milwaukee: ['german', 'bratwurst', 'brats', 'sausage', 'cheese', 'custard', 'frozen_custard'],
  minneapolis: ['somali', 'east_african', 'scandinavian', 'wild rice', 'ethiopian'],
  nashville: ['chicken', 'hot chicken', 'southern', 'soul_food', 'meat_and_three'],
  'new-haven': ['pizza', 'apizza', 'pizzeria', 'italian'],
  'new-orleans': ['cajun', 'creole', 'beignet', 'beignets', 'po_boy', 'seafood'],
  'new-york': ['bagel', 'bagels', 'deli', 'jewish', 'pizza', 'sandwich'],
  philadelphia: ['sandwich', 'cheesesteak', 'pretzel', 'pretzels', 'roast pork', 'italian'],
  phoenix: ['mexican', 'sonoran', 'hot_dog', 'hot dog', 'taco', 'tacos'],
  pittsburgh: ['polish', 'pierogi', 'pierogies', 'eastern_european', 'sandwich'],
  'portland-me': ['seafood', 'lobster', 'oyster', 'blueberry'],
  'portland-or': ['coffee_shop', 'coffee', 'ramen', 'donut', 'bakery'],
  providence: ['seafood', 'calamari', 'italian', 'portuguese'],
  'salt-lake-city': ['burger', 'fry sauce', 'scone', 'scones', 'american'],
  'san-antonio': ['mexican', 'tex-mex', 'taco', 'tacos', 'puffy'],
  'san-francisco': ['dim_sum', 'dim sum', 'chinese', 'cantonese', 'sourdough', 'seafood', 'crab'],
  'santa-fe': ['new_mexican', 'mexican', 'chile', 'southwestern'],
  savannah: ['southern', 'biscuit', 'biscuits', 'praline', 'pralines', 'candy', 'confectionery'],
  seattle: ['seafood', 'salmon', 'fish', 'oyster', 'coffee_shop'],
  'washington-dc': ['ethiopian', 'eritrean', 'half-smoke', 'half smoke', 'hot_dog'],
};

const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

/** Removes control characters and trims, so odd data can't break the layout. */
const clean = (text) => (text ?? '').replace(/[\u0000-\u001F\u007F<>]/g, '').trim();

/** Only keeps http(s) links. Something like "javascript:..." would be dropped. */
function safeWebsite(raw) {
  const value = clean(raw);
  if (!value) return null;
  try {
    const url = new URL(/^https?:\/\//i.test(value) ? value : `https://${value}`);
    return url.protocol === 'http:' || url.protocol === 'https:' ? url.href : null;
  } catch {
    return null;
  }
}

/** Handmade crafts that count as a local maker (OpenStreetMap `craft` values). */
// Artisan crafts only: trades like plumbing, masonry or shoe repair are tagged "craft" too, but aren't culture.
const MAKER_CRAFTS =
  'pottery|potter|ceramics|jeweller|glassblower|woodcarving|leather|blacksmith|weaver|printmaker|bookbinder|luthier|sculptor|textile|quilter|basket_maker|candlemaker|soap_maker|letterpress|saddler|hatmaker|handicraft|atelier|art';

/** Names that give away a supply store, contractor or repair shop rather than an artisan or venue. */
const NOT_CULTURE = /\b(supply|supplies|materials|construction|contractor|contracting|plumbing|repair|chimney|masonry|fabricat\w*|roofing|remodel\w*|inc\.?|llc|framing)\b/i;

/** Overpass QL: named places with a website, within the radius of the city center. */
function buildQuery([lon, lat], group, radius = SEARCH_RADIUS_METERS) {
  const around = `(around:${radius},${lat},${lon})`;
  const filters =
    group === 'food'
      ? `
  nwr["amenity"~"^(restaurant|cafe)$"]["name"]["website"]${around};
  nwr["shop"~"^(bakery|deli|cheese|seafood|confectionery|coffee|pastry)$"]["name"]["website"]${around};`
      : `
  nwr["craft"~"^(${MAKER_CRAFTS})$"]["name"]["website"]${around};
  nwr["shop"~"^(art|craft|pottery|gift|books|music|musical_instrument|antiques)$"]["name"]["website"]${around};
  nwr["tourism"="gallery"]["name"]["website"]${around};
  nwr["amenity"="arts_centre"]["name"]["website"]${around};`;
  return `[out:json][timeout:60];
(${filters}
);
out center tags 300;`;
}

/** How "handmade and cultural" a culture spot is: makers first, then art, then everything else. */
function cultureScore(tags) {
  if (tags.craft || ['craft', 'pottery'].includes(tags.shop)) return 4;
  if (tags.shop === 'art' || tags.tourism === 'gallery' || tags.amenity === 'arts_centre') return 4;
  if (['books', 'music', 'musical_instrument', 'antiques'].includes(tags.shop)) return 2;
  return 1;
}

/** POSTs a query, trying the backup server and backing off if the API is busy. */
async function runQuery(query, offset = 0) {
  for (let attempt = 0; attempt < 6; attempt += 1) {
    const endpoint = ENDPOINTS[(attempt + offset) % ENDPOINTS.length];
    try {
      const response = await fetch(endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/x-www-form-urlencoded', 'User-Agent': USER_AGENT },
        body: new URLSearchParams({ data: query }),
      });
      // A busy server can reply "200 OK" with an XML error page, so check it's really JSON.
      const body = await response.text();
      if (response.ok && body.trimStart().startsWith('{')) return JSON.parse(body).elements ?? [];
      console.warn(`   ${new URL(endpoint).host} is busy (${response.status}), retrying…`);
    } catch (error) {
      console.warn(`   ${new URL(endpoint).host} failed (${error.message}), retrying…`);
    }
    await sleep(5000 * (attempt + 1));
  }
  return null; // caller decides what to do when every server is busy
}

/** Saves after every city so an interrupted run never loses work. */
async function save(spots) {
  const output = {
    generatedAt: new Date().toISOString(),
    source: 'OpenStreetMap via the Overpass API',
    license: 'ODbL: © OpenStreetMap contributors',
    spots,
  };
  await writeFile(OUTPUT, `${JSON.stringify(output, null, 2)}\n`);
}

/** Turns an OSM element into a spot and scores how good a pick it is for this city. */
function toSpot(element, city, group) {
  const tags = element.tags ?? {};
  // Skip chains: OSM tags franchises with "brand". Marlowby is about independents.
  if (tags.brand || tags['brand:wikidata']) return null;

  const website = safeWebsite(tags.website ?? tags['contact:website']);
  const name = clean(tags.name);
  if (!website || !name) return null;
  // Border cities (Detroit, Seattle…) can reach into Canada; keep U.S. places only.
  if ((tags['addr:country'] && tags['addr:country'] !== 'US') || tags['addr:province'] || /^[A-Z]\d[A-Z]/i.test(tags['addr:postcode'] ?? '')) return null;
  if (group === 'culture' && NOT_CULTURE.test(name)) return null;
  // A shop can carry an unrelated craft tag (e.g. "caterer"); only accept artisan crafts.
  const crafts = (tags.craft ?? '').split(';').map((c) => c.trim()).filter(Boolean);
  if (group === 'culture' && crafts.length && !crafts.some((c) => MAKER_CRAFTS.split('|').includes(c))) return null;

  const cultureKind = tags.tourism === 'gallery' ? 'gallery' : tags.amenity === 'arts_centre' ? 'arts_centre' : tags.craft ?? tags.shop;
  const kind = (group === 'culture' ? cultureKind : tags.amenity ?? tags.shop)?.split(';')[0].trim();
  const cuisineTags = clean(tags.cuisine).toLowerCase().split(/[;,]/).map((c) => c.trim()).filter(Boolean);
  const keywords = [...cuisineTags, kind];
  const matched = group === 'culture' ? [] : city.cuisines.filter((cuisine) => CUISINE_KEYWORDS[cuisine]?.some((word) => keywords.includes(word)));

  const street = [clean(tags['addr:housenumber']), clean(tags['addr:street'])].filter(Boolean).join(' ');
  const lat = element.lat ?? element.center?.lat;
  const lon = element.lon ?? element.center?.lon;

  let score = group === 'culture' ? cultureScore(tags) * 2 : matched.length * 3;
  if (group === 'food') {
    const haystack = [...keywords, name.toLowerCase(), clean(tags.description).toLowerCase()].join(' | ');
    const signature = (SIGNATURE_FOODS[city.id] ?? []).some((word) =>
      word.includes(' ') ? haystack.includes(word) : keywords.includes(word) || new RegExp(`\\b${word}`).test(name.toLowerCase()),
    );
    if (signature) score += 8; // a city classic beats everything else
  }
  if (tags.opening_hours) score += 1;
  if (street) score += 1;
  if (cuisineTags.length) score += 1;

  return {
    score,
    spot: {
      name,
      group,
      kind,
      cuisine: cuisineTags.slice(0, 2).map((c) => c.replace(/_/g, ' ')),
      matches: matched,
      address: street || null,
      website,
      osmUrl: `https://www.openstreetmap.org/${element.type}/${element.id}`,
      coords: lat != null && lon != null ? [Number(lon.toFixed(5)), Number(lat.toFixed(5))] : null,
    },
  };
}

/** Picks the best few spots, avoiding duplicate names and keeping a mix of place types. */
function pickSpots(candidates, group) {
  const maxPerKind = group === 'culture' ? 1 : 2;
  const sorted = candidates.sort((a, b) => b.score - a.score || a.spot.name.localeCompare(b.spot.name));
  const picked = [];
  const kindCount = {};
  const seenNames = new Set();
  for (const { spot } of sorted) {
    const key = spot.name.toLowerCase();
    if (seenNames.has(key) || (kindCount[spot.kind] ?? 0) >= maxPerKind) continue;
    picked.push(spot);
    seenNames.add(key);
    kindCount[spot.kind] = (kindCount[spot.kind] ?? 0) + 1;
    if (picked.length === SPOTS_PER_GROUP) break;
  }
  return picked;
}

// Resume from a previous run unless --refresh was passed.
let spots = {};
if (!REFRESH) {
  try {
    spots = JSON.parse(await readFile(OUTPUT, 'utf8')).spots ?? {};
  } catch {
    spots = {};
  }
}

// Older runs saved food spots only, without a group; treat those as food and keep the top 3.
for (const [id, list] of Object.entries(spots)) {
  spots[id] = list.map((spot) => ({ ...spot, group: spot.group ?? 'food' }));
  const food = REFRESH_FOOD ? [] : spots[id].filter((spot) => spot.group === 'food').slice(0, SPOTS_PER_GROUP);
  spots[id] = [...food, ...(REFRESH_CULTURE ? [] : spots[id].filter((spot) => spot.group === 'culture'))];
}

const failed = [];
/** Fetches whatever this city is missing. */
async function processCity(city, index, worker) {
  const label = `[${index + 1}/${cities.length}] ${city.name}, ${city.state}`;
  const saved = spots[city.id] ?? [];
  const missing = ['food', 'culture'].filter((group) => !saved.some((spot) => spot.group === group));
  if (missing.length === 0) {
    console.log(`${label}: already saved, skipping`);
    return;
  }
  console.log(label);
  for (const group of missing) {
    const elements = await runQuery(buildQuery(city.coords, group), worker);
    if (!elements) {
      console.warn(`   every server is busy; skipping ${group} for now`);
      failed.push(`${city.name} (${group})`);
      continue;
    }
    let candidates = elements.map((element) => toSpot(element, city, group)).filter(Boolean);
    let picked = pickSpots(candidates, group);
    // Not enough downtown? Look a little farther out once.
    if (picked.length < SPOTS_PER_GROUP) {
      await sleep(2000);
      const wider = await runQuery(buildQuery(city.coords, group, SEARCH_RADIUS_METERS * 2), worker);
      if (wider) {
        candidates = wider.map((element) => toSpot(element, city, group)).filter(Boolean);
        picked = pickSpots(candidates, group);
      }
    }
    // Food first, then culture, so the page can show them in that order.
    const others = (spots[city.id] ?? []).filter((spot) => spot.group !== group);
    spots[city.id] = group === 'food' ? [...picked, ...others] : [...others, ...picked];
    console.log(`   ${group}: ${elements.length} places found, ${candidates.length} independent with websites, kept ${picked.length}`);
    await save(spots);
    await sleep(2000); // be polite to the free API
  }
}

// A few cities at a time (spread across the servers) so a full refresh takes minutes, not an hour.
const CONCURRENCY = 3;
let next = 0;
await Promise.all(
  Array.from({ length: CONCURRENCY }, async (_, worker) => {
    while (next < cities.length) {
      const index = next++;
      await processCity(cities[index], index, worker);
    }
  }),
);

await save(spots);
console.log(`\nSaved ${Object.values(spots).flat().length} spots to src/data/localSpots.json`);
if (failed.length) {
  console.log(`Couldn't reach the API for: ${failed.join(', ')}. Run "npm run fetch:spots" again to fill them in.`);
  process.exitCode = 1;
}
