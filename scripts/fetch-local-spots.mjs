/**
 * Fetches real, independent restaurants, cafés and food shops for every Marlowby city
 * from OpenStreetMap (via the free Overpass API) and saves them to src/data/localSpots.json.
 *
 * Run it with:  npm run fetch:spots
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
  'https://overpass.private.coffee/api/interpreter',
  'https://overpass.kumi.systems/api/interpreter',
];
// Pass --refresh to re-fetch every city; otherwise cities already saved are skipped (handy if a run is interrupted).
const REFRESH = process.argv.includes('--refresh');
const USER_AGENT = 'MarlowbyStudentProject/1.0 (web design competition entry)';
const SEARCH_RADIUS_METERS = 4000;
const SPOTS_PER_CITY = 4;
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

/** Overpass QL: named places with a website, within the radius of the city center. */
function buildQuery([lon, lat]) {
  const around = `(around:${SEARCH_RADIUS_METERS},${lat},${lon})`;
  return `[out:json][timeout:60];
(
  nwr["amenity"~"^(restaurant|cafe)$"]["name"]["website"]${around};
  nwr["shop"~"^(bakery|deli|cheese|seafood|confectionery|coffee|pastry)$"]["name"]["website"]${around};
);
out center tags 300;`;
}

/** POSTs a query, trying the backup server and backing off if the API is busy. */
async function runQuery(query) {
  for (let attempt = 0; attempt < 6; attempt += 1) {
    const endpoint = ENDPOINTS[attempt % ENDPOINTS.length];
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
function toSpot(element, city) {
  const tags = element.tags ?? {};
  // Skip chains: OSM tags franchises with "brand". Marlowby is about independents.
  if (tags.brand || tags['brand:wikidata']) return null;

  const website = safeWebsite(tags.website ?? tags['contact:website']);
  const name = clean(tags.name);
  if (!website || !name) return null;

  const kind = tags.amenity ?? tags.shop;
  const cuisineTags = clean(tags.cuisine).toLowerCase().split(/[;,]/).map((c) => c.trim()).filter(Boolean);
  const keywords = [...cuisineTags, kind];
  const matched = city.cuisines.filter((cuisine) => CUISINE_KEYWORDS[cuisine]?.some((word) => keywords.includes(word)));

  const street = [clean(tags['addr:housenumber']), clean(tags['addr:street'])].filter(Boolean).join(' ');
  const lat = element.lat ?? element.center?.lat;
  const lon = element.lon ?? element.center?.lon;

  let score = matched.length * 3;
  if (tags.opening_hours) score += 1;
  if (street) score += 1;
  if (cuisineTags.length) score += 1;

  return {
    score,
    spot: {
      name,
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
function pickSpots(candidates) {
  const sorted = candidates.sort((a, b) => b.score - a.score || a.spot.name.localeCompare(b.spot.name));
  const picked = [];
  const kindCount = {};
  const seenNames = new Set();
  for (const { spot } of sorted) {
    const key = spot.name.toLowerCase();
    if (seenNames.has(key) || (kindCount[spot.kind] ?? 0) >= 2) continue;
    picked.push(spot);
    seenNames.add(key);
    kindCount[spot.kind] = (kindCount[spot.kind] ?? 0) + 1;
    if (picked.length === SPOTS_PER_CITY) break;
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

const failed = [];
for (const [index, city] of cities.entries()) {
  const label = `[${index + 1}/${cities.length}] ${city.name}, ${city.state}`;
  if (spots[city.id]?.length) {
    console.log(`${label}: already saved, skipping`);
    continue;
  }
  console.log(label);
  const elements = await runQuery(buildQuery(city.coords));
  if (!elements) {
    console.warn('   every server is busy; skipping for now');
    failed.push(city.name);
    continue;
  }
  const candidates = elements.map((element) => toSpot(element, city)).filter(Boolean);
  spots[city.id] = pickSpots(candidates);
  console.log(`   ${elements.length} places found, ${candidates.length} independent with websites, kept ${spots[city.id].length}`);
  await save(spots);
  await sleep(2000); // be polite to the free API
}

await save(spots);
console.log(`\nSaved ${Object.values(spots).flat().length} spots to src/data/localSpots.json`);
if (failed.length) {
  console.log(`Couldn't reach the API for: ${failed.join(', ')}. Run "npm run fetch:spots" again to fill them in.`);
  process.exitCode = 1;
}
