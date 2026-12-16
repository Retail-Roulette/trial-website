/**
 * Turns a U.S. ZIP code into a place name and coordinates using Zippopotam.us,
 * a free public lookup service that needs no API key. Only the 5-digit ZIP is sent.
 */
const ZIP_PATTERN = /^\d{5}$/;

/**
 * @param {string} rawZip  what the visitor typed; "12345" or "12345-6789" both work
 * @param {AbortSignal} [signal]  lets the caller cancel a slow request
 * @returns {Promise<{ zip: string, name: string, state: string, coords: [number, number] }>}
 * @throws {Error} with a friendly message when the ZIP is invalid, unknown or the service is unreachable
 */
export async function lookupZip(rawZip, signal) {
  const zip = String(rawZip).trim().slice(0, 5);
  if (!ZIP_PATTERN.test(zip)) throw new Error('Enter a 5-digit ZIP code, like 60614.');

  let response;
  try {
    response = await fetch(`https://api.zippopotam.us/us/${zip}`, { signal });
  } catch (error) {
    if (error.name === 'AbortError') throw error;
    throw new Error('We couldn’t reach the ZIP lookup service. Check your connection and try again.');
  }
  if (response.status === 404) throw new Error(`We couldn’t find ZIP code ${zip}. Double-check it and try again.`);
  if (!response.ok) throw new Error('The ZIP lookup service is busy. Please try again in a moment.');

  const data = await response.json();
  const place = data?.places?.[0];
  const lon = Number(place?.longitude);
  const lat = Number(place?.latitude);
  if (!place || !Number.isFinite(lon) || !Number.isFinite(lat)) {
    throw new Error(`We couldn’t find a location for ZIP code ${zip}.`);
  }

  return {
    zip,
    name: String(place['place name'] ?? '').slice(0, 60),
    state: String(place['state abbreviation'] ?? '').slice(0, 2),
    coords: [lon, lat],
  };
}
