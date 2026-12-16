import { ArrowRight, MapPin } from 'lucide-react';
import { REGIONS } from '../../data/citiesData.js';
import { formatPrice, getPlan } from '../../lib/pricing.js';
import { spotsFor } from '../../lib/spots.js';
import { CityPhoto } from '../ui/CityPhoto.jsx';
import { LocalSpots } from './LocalSpots.jsx';

/**
 * The city panel: the selected city, its real local businesses and a button to order its box.
 * @param {{ city: object, onSubscribe: (cityId: string) => void }} props
 */
/** "A", "A and B" or "A, B and C". */
const joinNames = (names) => (names.length < 2 ? names.join('') : `${names.slice(0, -1).join(', ')} and ${names.at(-1)}`);

export function CityDetailsPanel({ city, onSubscribe }) {
  const explorerPrice = getPlan('explorer').basePrice;
  // Name a few of the city's real businesses: two places to eat and one maker or gallery.
  const spots = spotsFor(city.id);
  const highlights = [
    ...spots.filter((spot) => spot.group !== 'culture').slice(0, 2),
    ...spots.filter((spot) => spot.group === 'culture').slice(0, 1),
  ].map((spot) => spot.name);

  return (
    <article
      id="city-details"
      aria-labelledby="city-details-title"
      className="animate-pop-in overflow-hidden rounded-[2rem] bg-white shadow-xl shadow-ink/5"
    >
      <div className="relative">
        <CityPhoto city={city} className="aspect-[16/7] w-full" />
      </div>

      <div className="p-5 sm:p-7">
        <p className="flex flex-wrap items-center gap-x-2 text-sm font-bold tracking-wide text-tomato-dark uppercase">
          <span className="inline-flex items-center gap-1">
            <MapPin className="h-3.5 w-3.5" aria-hidden="true" />
            {/* Same region names as the filter pills above the map */}
            {REGIONS.find((region) => region.id === city.region)?.label ?? city.subregion}
          </span>
        </p>
        <h3 id="city-details-title" className="mt-1 font-display text-3xl font-semibold text-ink">
          {city.name}, {city.state}
        </h3>
        <p className="mt-1 font-display text-lg text-ink-soft italic">“{city.theme}”</p>
        <p className="mt-3 leading-relaxed text-ink-soft">
          {city.blurb}
          {highlights.length > 0 && ` This box features local favorites like ${joinNames(highlights)}.`}
        </p>

        <ul className="mt-4 flex flex-wrap gap-2" aria-label="Cuisines">
          {city.cuisines.map((cuisine) => (
            <li key={cuisine} className="rounded-full bg-leaf-light px-3 py-1 text-xs font-bold text-leaf">
              {cuisine}
            </li>
          ))}
        </ul>

        {/* Real local businesses for this city, from OpenStreetMap */}
        <LocalSpots city={city} />

        <p className="mt-4 flex items-center justify-between gap-3 rounded-2xl bg-sand px-4 py-3 text-sm text-ink-soft">
          <span>{city.name} box on The Explorer plan</span>
          <span className="font-bold text-tomato-dark">{formatPrice(explorerPrice)} / month</span>
        </p>

        <button
          type="button"
          onClick={() => onSubscribe(city.id)}
          className="btn-toy mt-6 inline-flex w-full items-center justify-center gap-2 rounded-full bg-tomato px-6 py-3.5 text-center font-semibold text-white transition hover:bg-tomato-dark"
        >
          Get the {city.name} box
          <ArrowRight className="h-4 w-4 shrink-0" aria-hidden="true" />
        </button>
      </div>
    </article>
  );
}
