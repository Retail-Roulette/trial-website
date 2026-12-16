import { ExternalLink, MapPin, Palette, UtensilsCrossed } from 'lucide-react';
import { cuisineLabel, isWebLink, spotType, spotsFor } from '../../lib/spots.js';

/** The two kinds of real places shown for each city, in display order. */
const GROUPS = [
  { id: 'food', title: 'Eat & drink', icon: UtensilsCrossed },
  { id: 'culture', title: 'Makers, art & culture', icon: Palette },
];

/** One real place as a list row: type icon, name, type and address, then its links. */
function SpotRow({ spot, icon: Icon }) {
  return (
    <li className="flex items-start gap-3 py-3">
      <span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-tomato-light text-tomato-dark">
        <Icon className="h-5 w-5" aria-hidden="true" />
      </span>
      <div className="min-w-0 flex-1">
        <p className="text-sm font-semibold break-words text-ink">{spot.name}</p>
        <p className="text-xs text-ink-soft">
          <span className="font-semibold text-leaf">{spotType(spot)}</span>
          {spot.cuisine.length > 0 && ` · ${spot.cuisine.map(cuisineLabel).join(', ')}`}
          {spot.address && ` · ${spot.address}`}
        </p>
      </div>
      <p className="flex shrink-0 flex-col items-end gap-1 text-xs font-semibold">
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
  );
}

/**
 * Real, independent places in the selected city, pulled from OpenStreetMap by
 * scripts/fetch-local-spots.mjs: food spots plus makers, galleries and culture shops.
 * Shown inside the city panel. They're recommendations, not Marlowby partners, and the list says so.
 *
 * @param {{ city: object }} props
 */
export function LocalSpots({ city }) {
  const spots = spotsFor(city.id);
  if (spots.length === 0) return null;

  return (
    <section aria-labelledby="local-spots-title" className="mt-6">
      <div className="border-b border-sand-dark pb-3">
        <h4 id="local-spots-title" className="font-display text-xl font-semibold text-ink">
          Products included in the {city.name} box
        </h4>
        <p className="mt-1 text-sm text-ink-soft">
          Each box features goods from independent {city.name} businesses like these.
        </p>
      </div>

      {GROUPS.map(({ id, title, icon }) => {
        const groupSpots = spots.filter((spot) => (spot.group ?? 'food') === id);
        if (groupSpots.length === 0) return null;
        const headingId = `local-spots-${id}`;
        return (
          <div key={id} className="mt-4">
            <h5 id={headingId} className="text-xs font-bold tracking-[0.16em] text-tomato-dark uppercase">
              {title}
            </h5>
            <ul aria-labelledby={headingId} className="divide-y divide-sand">
              {groupSpots.map((spot) => (
                <SpotRow key={spot.osmUrl} spot={spot} icon={icon} />
              ))}
            </ul>
          </div>
        );
      })}

      {/* Attribution required by OpenStreetMap's Open Database License */}
      <p className="mt-2 text-xs leading-relaxed text-ink-soft">
        Place data ©{' '}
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
