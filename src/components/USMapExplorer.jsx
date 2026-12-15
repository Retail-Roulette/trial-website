import { useEffect, useMemo, useRef, useState } from 'react';
import { geoDistance } from 'd3-geo';
import { Navigation, RotateCcw, Search, SearchX, Truck, X } from 'lucide-react';
import { CUISINES, HUB, REGIONS, cities, featuredCity, getCity } from '../data/citiesData.js';
import { searchCities } from '../lib/search.js';
import { sanitizeText } from '../lib/validation.js';
import { CityDetailsPanel } from './map/CityDetailsPanel.jsx';
import { USMap } from './map/USMap.jsx';
import { Highlight } from './ui/Highlight.jsx';
import { Marker } from './ui/Marker.jsx';
import { SectionHeading } from './ui/SectionHeading.jsx';

const EARTH_RADIUS_MILES = 3958.8;
const STATUS_DOT = { past: 'bg-leaf', current: 'bg-tomato', upcoming: 'bg-white ring-2 ring-ink ring-inset' };

/** Great-circle distance in miles between two places with [lon, lat] coordinates. */
function milesBetween(a, b) {
  return Math.round(geoDistance(a.coords, b.coords) * EARTH_RADIUS_MILES);
}

/** A playful delivery estimate: one day per ~600 miles, at least one day. */
function deliveryDays(miles) {
  return Math.max(1, Math.ceil(miles / 600));
}

/** Small reusable pill-button group used for the region and cuisine filters. */
function FilterPills({ label, options, value, onChange, tone = 'leaf' }) {
  const selectedStyle = tone === 'leaf' ? 'border-leaf bg-leaf text-white' : 'border-tomato bg-tomato text-white';
  return (
    <div role="group" aria-label={label} className="flex flex-wrap gap-2">
      {options.map((option) => {
        const selected = option.id === value;
        return (
          <button
            key={option.id}
            type="button"
            aria-pressed={selected}
            onClick={() => onChange(option.id)}
            className={`rounded-full border-2 px-3.5 py-1.5 text-sm font-bold transition duration-300 hover:-translate-y-0.5 ${
              selected ? selectedStyle : 'border-sand-dark bg-white text-ink-soft hover:border-ink/40 hover:text-ink'
            }`}
          >
            {option.label}
          </button>
        );
      })}
    </div>
  );
}

/**
 * Featured Cities section: live search, region and cuisine filters, an interactive U.S. map
 * with an animated delivery route, a results list and the box details panel, all kept in sync.
 *
 * @param {{ onSubscribe: () => void }} props
 */
export function USMapExplorer({ onSubscribe }) {
  const [query, setQuery] = useState('');
  const [region, setRegion] = useState('all');
  const [cuisine, setCuisine] = useState('All Cuisines');
  const [selectedId, setSelectedId] = useState(featuredCity.id);
  const [previousPlace, setPreviousPlace] = useState(HUB); // where the current trip started
  const [started, setStarted] = useState(false);

  const mapRef = useRef(null);
  const searchRef = useRef(null);

  const selectedCity = getCity(selectedId);
  const { results, isFiltering } = useMemo(() => searchCities(query, region, cuisine), [query, region, cuisine]);
  const matchingIds = useMemo(() => new Set(results.map((city) => city.id)), [results]);
  const highlightQuery = sanitizeText(query, 60);

  // Start the first delivery only once the map scrolls into view, so visitors actually see it.
  useEffect(() => {
    const element = mapRef.current;
    if (!element || started) return undefined;
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setStarted(true);
          observer.disconnect();
        }
      },
      { threshold: 0.25 },
    );
    observer.observe(element);
    return () => observer.disconnect();
  }, [started]);

  function selectCity(id) {
    if (id === selectedId) return;
    setPreviousPlace(selectedCity);
    setSelectedId(id);
    setStarted(true);
  }

  function resetFilters() {
    setQuery('');
    setRegion('all');
    setCuisine('All Cuisines');
    searchRef.current?.focus();
  }

  const miles = milesBetween(previousPlace, selectedCity);

  return (
    <section id="explore" aria-labelledby="explore-heading" className="relative overflow-hidden bg-white py-20 sm:py-28">
      <div className="mx-auto max-w-7xl px-4 sm:px-8">
        <SectionHeading
          id="explore-heading"
          eyebrow="Explore Boxes"
          tone="tomato"
          title={
            <>
              {cities.length} cities, <Marker>one map</Marker>
            </>
          }
          description="Tap a city to send a box there. Search by city, state, cuisine or maker, or filter by region and flavor to see what’s inside every past and upcoming Marlowby box."
        />

        {/* ---------- Search & filters ---------- */}
        <div className="mt-10 rounded-[2rem] border-2 border-sand-dark bg-cream p-4 sm:p-6">
          <form role="search" aria-label="Search city boxes" onSubmit={(event) => event.preventDefault()}>
            <label htmlFor="city-search" className="sr-only">
              Search by city, state, cuisine or maker
            </label>
            <div className="relative">
              <Search className="pointer-events-none absolute top-1/2 left-5 h-5 w-5 -translate-y-1/2 text-ink-soft" aria-hidden="true" />
              <input
                ref={searchRef}
                id="city-search"
                type="search"
                value={query}
                onChange={(event) => setQuery(event.target.value)}
                placeholder="Try “BBQ”, “Texas”, “coffee” or “Seattle”"
                maxLength={60}
                autoComplete="off"
                spellCheck="false"
                aria-describedby="map-search-status"
                className="w-full rounded-full border-2 border-sand-dark bg-white py-3.5 pr-14 pl-13 text-base text-ink placeholder:text-ink-soft focus:border-tomato focus:outline-none [&::-webkit-search-cancel-button]:hidden"
              />
              {query && (
                <button
                  type="button"
                  onClick={() => {
                    setQuery('');
                    searchRef.current?.focus();
                  }}
                  className="absolute top-1/2 right-3 -translate-y-1/2 rounded-full p-2 text-ink-soft transition hover:bg-sand hover:text-ink"
                  aria-label="Clear search"
                >
                  <X className="h-5 w-5" aria-hidden="true" />
                </button>
              )}
            </div>
          </form>

          <div className="mt-4 grid gap-3 lg:grid-cols-[auto_1fr] lg:items-start lg:gap-x-4">
            <p className="pt-1.5 text-xs font-bold tracking-[0.16em] text-ink-soft uppercase">Region</p>
            <FilterPills label="Filter by region" options={REGIONS} value={region} onChange={setRegion} />
            <p className="pt-1.5 text-xs font-bold tracking-[0.16em] text-ink-soft uppercase">Cuisine</p>
            <FilterPills
              label="Filter by cuisine"
              tone="tomato"
              options={CUISINES.map((label) => ({ id: label, label }))}
              value={cuisine}
              onChange={setCuisine}
            />
          </div>

          <p id="map-search-status" role="status" className="mt-4 text-sm font-medium text-ink-soft">
            {isFiltering
              ? `${results.length} of ${cities.length} cities match${highlightQuery ? ` “${highlightQuery}”` : ''}.`
              : `Showing all ${cities.length} cities.`}
          </p>
        </div>

        {/* ---------- Map + list | details ---------- */}
        <div className="mt-8 grid grid-cols-1 items-start gap-8 lg:grid-cols-[minmax(0,1.4fr)_minmax(0,1fr)]">
          <div className="min-w-0 space-y-6">
            <div ref={mapRef} className="rounded-[2rem] border-2 border-sand-dark bg-white p-3 shadow-[0_8px_0_0_rgb(28_25_23_/_0.08)] sm:p-5">
              {/* Live delivery tracker */}
              <div
                className="flex flex-wrap items-center gap-x-4 gap-y-2 rounded-2xl bg-ink px-4 py-3 text-sm text-cream"
                role="status"
                aria-live="polite"
              >
                <span className="inline-flex items-center gap-2 font-bold">
                  <Truck className="h-4 w-4 text-tomato-light" aria-hidden="true" />
                  {started ? 'Box en route' : 'Ready at the hub'}
                </span>
                <span className="min-w-0 flex-1">
                  {previousPlace.id === 'hub' ? `${HUB.name} (${HUB.state})` : `${previousPlace.name}, ${previousPlace.state}`}
                  <span aria-hidden="true"> → </span>
                  <span className="sr-only"> to </span>
                  <strong>
                    {selectedCity.name}, {selectedCity.state}
                  </strong>
                </span>
                <span className="text-cream/85">
                  {miles.toLocaleString()} mi · {deliveryDays(miles)} {deliveryDays(miles) === 1 ? 'day' : 'days'}
                </span>
              </div>

              <p id="map-instructions" className="sr-only">
                Each city is a button. Use the arrow keys to move between cities and Enter to select one. The box details
                appear after the map.
              </p>
              <div className="mt-3">
                <USMap
                  cities={cities}
                  matchingIds={matchingIds}
                  selectedCity={selectedCity}
                  onSelect={selectCity}
                  started={started}
                />
              </div>

              {/* Legend */}
              <ul className="mt-2 flex flex-wrap gap-x-5 gap-y-2 px-1 text-xs font-semibold text-ink-soft" aria-label="Map legend">
                <li className="flex items-center gap-1.5">
                  <span className="h-3 w-3 rounded-full bg-leaf" aria-hidden="true" /> Shipped
                </li>
                <li className="flex items-center gap-1.5">
                  <span className="h-3 w-3 rounded-full bg-tomato" aria-hidden="true" /> Now shipping
                </li>
                <li className="flex items-center gap-1.5">
                  <span className="h-3 w-3 rounded-full bg-white ring-2 ring-ink ring-inset" aria-hidden="true" /> Upcoming
                </li>
                <li className="flex items-center gap-1.5">
                  <Navigation className="h-3.5 w-3.5 rotate-90 text-ink" aria-hidden="true" /> Your box’s route
                </li>
              </ul>
            </div>

            {/* Results list: a keyboard- and screen-reader-friendly way to pick a city */}
            <div className="rounded-[2rem] bg-white p-4 shadow-xl shadow-ink/5 sm:p-5">
              <h3 className="px-1 font-display text-xl font-semibold text-ink">
                {isFiltering ? 'Matching cities' : 'All cities'}{' '}
                <span className="font-sans text-sm font-semibold text-ink-soft">({results.length})</span>
              </h3>

              {results.length === 0 ? (
                <div className="mt-4 rounded-2xl border-2 border-dashed border-sand-dark p-8 text-center">
                  <SearchX className="mx-auto h-9 w-9 text-tomato" aria-hidden="true" />
                  <p className="mt-3 font-display text-xl font-semibold text-ink">No results found</p>
                  <p className="mt-1 text-sm text-ink-soft">Try another keyword, region or cuisine.</p>
                  <button
                    type="button"
                    onClick={resetFilters}
                    className="mt-5 inline-flex items-center gap-2 rounded-full bg-tomato px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-tomato-dark"
                  >
                    <RotateCcw className="h-4 w-4" aria-hidden="true" />
                    Reset filters
                  </button>
                </div>
              ) : (
                <ul className="mt-3 grid max-h-80 grid-cols-1 gap-2 overflow-y-auto p-1 sm:grid-cols-2">
                  {results.map((city) => {
                    const selected = city.id === selectedId;
                    return (
                      <li key={city.id}>
                        <button
                          type="button"
                          onClick={() => selectCity(city.id)}
                          aria-pressed={selected}
                          aria-controls="city-details"
                          className={`flex w-full items-center gap-3 rounded-xl border-2 px-3 py-2.5 text-left transition ${
                            selected ? 'border-tomato bg-tomato-light/40' : 'border-transparent bg-cream hover:border-sand-dark'
                          }`}
                        >
                          <span className={`h-3 w-3 shrink-0 rounded-full ${STATUS_DOT[city.status]}`} aria-hidden="true" />
                          <span className="min-w-0 flex-1">
                            <span className="block truncate text-sm font-semibold text-ink">
                              <Highlight text={`${city.name}, ${city.state}`} query={highlightQuery} />
                            </span>
                            <span className="block truncate text-xs text-ink-soft">
                              <Highlight text={city.theme} query={highlightQuery} />
                            </span>
                          </span>
                          <span className="shrink-0 text-xs font-medium text-ink-soft">{city.releaseMonth.replace(/(\w{3})\w* /, '$1 ')}</span>
                        </button>
                      </li>
                    );
                  })}
                </ul>
              )}
            </div>
          </div>

          {/* key makes the panel re-animate in when the city changes */}
          <div className="min-w-0">
            <CityDetailsPanel key={selectedCity.id} city={selectedCity} onSubscribe={onSubscribe} />
          </div>
        </div>
      </div>
    </section>
  );
}
