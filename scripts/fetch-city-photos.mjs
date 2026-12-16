/**
 * Downloads a real photo of every Marlowby city from Wikimedia Commons and records its credit.
 *
 * Run it with:  npm run fetch:photos
 *
 * How it works, for each city:
 *   1. Ask Wikipedia for the lead image of the city's article (Wikipedia only returns freely licensed images).
 *   2. Ask Wikimedia Commons for a 1200px-wide copy plus the photographer and license.
 *   3. Save the photo to public/cities/<city-id>.jpg and the credit to src/data/cityPhotos.json.
 *
 * Commons photos are free to reuse, but most licenses (CC BY, CC BY-SA) require crediting the author
 * and naming the license. The site shows that credit on every photo, and it belongs in the Works Cited.
 *
 * Pass --refresh to re-download photos that are already saved.
 */
import { mkdir, readFile, writeFile } from 'node:fs/promises';
import { cities } from '../src/data/citiesData.js';

const USER_AGENT = 'MarlowbyStudentProject/1.0 (web design competition entry)';
const PHOTO_DIR = new URL('../public/cities/', import.meta.url);
const CREDITS_FILE = new URL('../src/data/cityPhotos.json', import.meta.url);
const WIDTH = 1200;
const REFRESH = process.argv.includes('--refresh');

/** Wikipedia article titles, where the city name alone would be ambiguous. */
const ARTICLE_TITLES = {
  'portland-me': 'Portland, Maine',
  'portland-or': 'Portland, Oregon',
  'kansas-city': 'Kansas City, Missouri',
  'new-york': 'New York City',
  'washington-dc': 'Washington, D.C.',
  'new-haven': 'New Haven, Connecticut',
  'salt-lake-city': 'Salt Lake City',
  'santa-fe': 'Santa Fe, New Mexico',
  burlington: 'Burlington, Vermont',
  charleston: 'Charleston, South Carolina',
  savannah: 'Savannah, Georgia',
  asheville: 'Asheville, North Carolina',
  memphis: 'Memphis, Tennessee',
  boise: 'Boise, Idaho',
  providence: 'Providence, Rhode Island',
  cincinnati: 'Cincinnati',
  pittsburgh: 'Pittsburgh',
  anchorage: 'Anchorage, Alaska',
  honolulu: 'Honolulu',
  'san-antonio': 'San Antonio',
  'san-francisco': 'San Francisco',
  'los-angeles': 'Los Angeles',
  'new-orleans': 'New Orleans',
  atlanta: 'Atlanta',
  austin: 'Austin, Texas',
  houston: 'Houston',
  phoenix: 'Phoenix, Arizona',
  denver: 'Denver',
  detroit: 'Detroit',
  chicago: 'Chicago',
  milwaukee: 'Milwaukee',
  minneapolis: 'Minneapolis',
  nashville: 'Nashville, Tennessee',
  miami: 'Miami',
  boston: 'Boston',
  baltimore: 'Baltimore',
  philadelphia: 'Philadelphia',
  seattle: 'Seattle',
};

/**
 * Optional: a specific Commons file for a city, used instead of the article's lead image
 * (for example when the lead image is a collage, a map or a flag).
 */
const FILE_OVERRIDES = {};

const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

/** Removes HTML tags and extra spaces from Commons metadata, e.g. '<a href="...">Jane</a>' -> 'Jane'. */
const stripHtml = (html = '') =>
  html
    .replace(/<[^>]*>/g, '')
    .replace(/&amp;/g, '&')
    .replace(/&quot;/g, '"')
    .replace(/&#0?39;/g, "'")
    .replace(/\s+/g, ' ')
    .trim()
    .slice(0, 120);

/** GET with a polite retry when Wikimedia says "too many requests" (HTTP 429). */
async function politeFetch(url) {
  for (let attempt = 0; attempt < 5; attempt += 1) {
    const response = await fetch(url, { headers: { 'User-Agent': USER_AGENT } });
    if (response.status !== 429) return response;
    const wait = Number(response.headers.get('retry-after')) || 10 * (attempt + 1);
    console.warn(`   rate limited, waiting ${wait}s…`);
    await sleep(wait * 1000);
  }
  throw new Error('still rate limited after 5 tries');
}

async function getJson(url) {
  const response = await politeFetch(url);
  if (!response.ok) throw new Error(`HTTP ${response.status} for ${url}`);
  return response.json();
}

/** Lead image file names for many Wikipedia articles in ONE request: { "Chicago": "Chicago skyline.jpg", ... }. */
async function leadImages(titles) {
  const url = `https://en.wikipedia.org/w/api.php?action=query&format=json&prop=pageimages&piprop=name&redirects=1&titles=${encodeURIComponent(titles.join('|'))}`;
  const data = await getJson(url);
  // Follow redirects and normalized titles back to the title we asked for.
  const rename = {};
  for (const { from, to } of [...(data.query?.normalized ?? []), ...(data.query?.redirects ?? [])]) rename[to] = from;
  const original = (title) => (rename[title] ? original(rename[title]) : title);
  const images = {};
  for (const page of Object.values(data.query?.pages ?? {})) {
    if (page.pageimage) images[original(page.title)] = page.pageimage;
  }
  return images;
}

/** Resized copies plus author, license and page link for many Commons files in ONE request. */
async function commonsInfo(fileNames) {
  const titles = fileNames.map((name) => `File:${name}`);
  const url = `https://commons.wikimedia.org/w/api.php?action=query&format=json&prop=imageinfo&iiprop=url|extmetadata|mime&iiurlwidth=${WIDTH}&titles=${encodeURIComponent(titles.join('|'))}`;
  const data = await getJson(url);
  const rename = {};
  for (const { from, to } of data.query?.normalized ?? []) rename[to] = from;
  const result = {};
  for (const page of Object.values(data.query?.pages ?? {})) {
    const info = page.imageinfo?.[0];
    if (!info) continue;
    const meta = info.extmetadata ?? {};
    const asked = (rename[page.title] ?? page.title).replace(/^File:/, '');
    result[asked] = {
      mime: info.mime,
      downloadUrl: info.thumburl ?? info.url,
      pageUrl: info.descriptionurl,
      author: stripHtml(meta.Artist?.value) || 'Unknown author',
      license: stripHtml(meta.LicenseShortName?.value) || 'See source',
      licenseUrl: meta.LicenseUrl?.value ?? null,
    };
  }
  return result;
}

let credits = {};
if (!REFRESH) {
  try {
    credits = JSON.parse(await readFile(CREDITS_FILE, 'utf8'));
  } catch {
    credits = {};
  }
}
await mkdir(PHOTO_DIR, { recursive: true });

const todo = cities.filter((city) => !credits[city.id]);
const titleFor = (city) => ARTICLE_TITLES[city.id] ?? city.name;

// Two batched API calls cover every city (the APIs accept up to 50 titles at once).
const leads = todo.length ? await leadImages(todo.map(titleFor)) : {};
const fileFor = (city) => FILE_OVERRIDES[city.id] ?? leads[titleFor(city)];
const infos = todo.length ? await commonsInfo(todo.map(fileFor).filter(Boolean)) : {};

const failed = [];
for (const city of cities) {
  if (credits[city.id]) {
    console.log(`${city.name}: already saved, skipping`);
    continue;
  }
  try {
    const fileName = fileFor(city);
    if (!fileName) throw new Error('no lead image');
    const info = infos[fileName] ?? infos[fileName.replace(/_/g, ' ')];
    // Commons serves resized copies of TIFFs as JPEGs, so judge by the file we actually download.
    const downloadType = info?.downloadUrl && new URL(info.downloadUrl).pathname.match(/\.(jpe?g|png|webp)$/i)?.[1]?.toLowerCase();
    if (!info || !downloadType) throw new Error(`unsupported file (${info?.mime ?? 'none'})`);

    const image = await politeFetch(info.downloadUrl);
    if (!image.ok) throw new Error(`download failed (${image.status})`);
    const extension = downloadType === 'jpeg' ? 'jpg' : downloadType;
    const file = `${city.id}.${extension}`;
    await writeFile(new URL(file, PHOTO_DIR), Buffer.from(await image.arrayBuffer()));

    credits[city.id] = {
      file: `cities/${file}`,
      title: fileName.replace(/\.[a-z]+$/i, '').replace(/_/g, ' '),
      author: info.author,
      license: info.license,
      licenseUrl: info.licenseUrl,
      sourceUrl: info.pageUrl,
    };
    await writeFile(CREDITS_FILE, `${JSON.stringify(credits, null, 2)}\n`);
    console.log(`${city.name}: ${fileName} (${info.license}, ${info.author})`);
  } catch (error) {
    console.warn(`${city.name}: skipped, ${error.message}`);
    failed.push(city.name);
  }
  await sleep(2000); // be polite to Wikimedia's image servers
}

console.log(`\nSaved ${Object.keys(credits).length} of ${cities.length} city photos.`);
if (failed.length) {
  console.log(`Missing: ${failed.join(', ')}. These cities keep their illustration.`);
  process.exitCode = 1;
}
