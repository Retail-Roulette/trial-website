import { ExternalLink, MapPin, Store } from 'lucide-react';
import localSpots from '../../data/localSpots.json';

/** Friendly names for OpenStreetMap place types. */
const KIND_LABELS = {
  restaurant: 'Restaurant',
  cafe: 'Café',
  bakery: 'Bakery',
  deli: 'Deli',
  cheese: 'Cheese shop',
  seafood: 'Seafood market',
  confectionery: 'Candy shop',
  coffee: 'Coffee roaster',
  pastry: 'Pastry shop',
};

/** Second safety check (the fetch script already filters): only allow real web links in href. */
const isWebLink = (url) => typeof url === 'string' && /^https?:\/\//i.test(url);

/** Turns "coffee shop" into "Coffee shop". */
const capitalize = (text) => text.charAt(0).toUpperCase() + text.slice(1);

/**
 * Real, independent places to eat in the selected city, pulled from OpenStreetMap by
 * scripts/fetch-local-spots.mjs. These are recommendations, not Marlowby partners,
 * and the section says so clearly.
 *
 * @param {{ city: object }} props
 */
export function LocalSpots({ city }) {
  const spots = localSpots.spots?.[city.id] ?? [];
  if (spots.length === 0) return null;

  return (
    <section aria-labelledby="local-spots-title" className="mt-6">
      <div className="flex flex-wrap items-end justify-between gap-x-3 gap-y-1 border-b border-sand-dark pb-3">
        <h4 id="local-spots-title" className="font-display text-xl font-semibold text-ink">
          Local spots to try
        </h4>
        <p className="text-xs font-semibold text-ink-soft">Real places · Not Marlowby partners</p>
      </div>

      <ul className="mt-3 grid grid-cols-1 gap-2 sm:grid-cols-2 lg:grid-cols-1 xl:grid-cols-2">
        {spots.map((spot) => (
          <li key={spot.osmUrl} className="flex flex-col rounded-2xl bg-cream p-3.5">
            <p className="flex items-start gap-2 font-semibold text-ink">
              <Store className="mt-0.5 h-4 w-4 shrink-0 text-leaf" aria-hidden="true" />
              <span className="min-w-0 break-words">{spot.name}</span>
            </p>
            <p className="mt-1 text-xs text-ink-soft">
              {KIND_LABELS[spot.kind] ?? capitalize(spot.kind)}
              {spot.cuisine.length > 0 && ` · ${spot.cuisine.map(capitalize).join(', ')}`}
            </p>
            {spot.address && <p className="mt-0.5 text-xs text-ink-soft">{spot.address}</p>}
            {spot.matches.length > 0 && (
              <p className="mt-2">
                <span className="rounded-full bg-leaf-light px-2 py-0.5 text-[11px] font-bold text-leaf">
                  {spot.matches[0]}
                </span>
              </p>
            )}
            <p className="mt-auto flex flex-wrap gap-x-4 gap-y-1 pt-2 text-xs font-semibold">
              {isWebLink(spot.website) && (
                <a
                  href={spot.website}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 text-tomato-dark underline-offset-4 hover:underline"
                >
                  Website
                  <ExternalLink className="h-3 w-3" aria-hidden="true" />
                  <span className="sr-only">for {spot.name} (opens in a new tab)</span>
                </a>
              )}
              <a
                href={spot.osmUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 text-leaf underline-offset-4 hover:underline"
              >
                <MapPin className="h-3 w-3" aria-hidden="true" />
                Map
                <span className="sr-only">: {spot.name} on OpenStreetMap (opens in a new tab)</span>
              </a>
            </p>
          </li>
        ))}
      </ul>

      {/* Attribution required by OpenStreetMap's Open Database License */}
      <p className="mt-3 text-xs leading-relaxed text-ink-soft">
        Independent spots within a few miles of downtown, chosen to match this box’s flavors. Place data ©{' '}
        <a
          href="https://www.openstreetmap.org/copyright"
          target="_blank"
          rel="noopener noreferrer"
          className="font-semibold underline underline-offset-2 hover:text-ink"
        >
          OpenStreetMap contributors
          <span className="sr-only"> (opens in a new tab)</span>
        </a>
        . Details can change, so check before you visit.
      </p>
    </section>
  );
}
