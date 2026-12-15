import { useMemo, useRef, useState } from 'react';
import {
  ArrowRight,
  CalendarDays,
  ChefHat,
  Footprints,
  Headphones,
  MapPin,
  Music,
  RotateCcw,
  Search,
  SearchX,
  X,
} from 'lucide-react';
import { CATEGORIES, categoryLabel } from '../data/categories.js';
import { boxValue, cities } from '../data/cities.js';
import { formatPrice, getPlan } from '../lib/pricing.js';
import { searchCatalog } from '../lib/search.js';
import { sanitizeText } from '../lib/validation.js';
import { CityArt } from './ui/CityArt.jsx';
import { Highlight } from './ui/Highlight.jsx';
import { ItemIcon } from './ui/ItemIcon.jsx';
import { SectionHeading } from './ui/SectionHeading.jsx';
import { StatusBadge } from './ui/StatusBadge.jsx';

const EXPERIENCE_ICONS = { walk: Footprints, recipe: ChefHat, music: Music };
const DEFAULT_CITY_ID = cities.find((city) => city.status === 'current')?.id ?? cities[0].id;

/**
 * Featured cities with live search, category filters and an accessible tab interface.
 * @param {{ onSubscribe: () => void }} props
 */
export function CityBoxExplorer({ onSubscribe }) {
  const [query, setQuery] = useState('');
  const [category, setCategory] = useState('all');
  const [activeId, setActiveId] = useState(DEFAULT_CITY_ID);
  const tabRefs = useRef([]);
  const searchRef = useRef(null);

  // useMemo re-runs the search only when the query or category changes, not on every render.
  const results = useMemo(() => searchCatalog(query, category), [query, category]);
  const { cityResults, makerResults, itemCount, isFiltering } = results;
  const highlightQuery = sanitizeText(query, 60);

  // If the selected city gets filtered out, fall back to the first city that still matches.
  const activeResult = cityResults.find((result) => result.city.id === activeId) ?? cityResults[0];
  const hasResults = cityResults.length > 0 || makerResults.length > 0;

  function resetFilters() {
    setQuery('');
    setCategory('all');
    searchRef.current?.focus();
  }

  /** Arrow keys, Home and End move between tabs (the standard ARIA tabs keyboard pattern). */
  function handleTabKeyDown(event, index) {
    const count = cityResults.length;
    let next;
    if (event.key === 'ArrowRight' || event.key === 'ArrowDown') next = (index + 1) % count;
    else if (event.key === 'ArrowLeft' || event.key === 'ArrowUp') next = (index - 1 + count) % count;
    else if (event.key === 'Home') next = 0;
    else if (event.key === 'End') next = count - 1;
    else return;

    event.preventDefault();
    setActiveId(cityResults[next].city.id);
    tabRefs.current[next]?.focus();
  }

  /** Clicking a matching maker jumps to their city's tab. */
  function showMakerCity(cityId) {
    setActiveId(cityId);
    const index = cityResults.findIndex((result) => result.city.id === cityId);
    tabRefs.current[index]?.focus();
  }

  return (
    <section id="explore" aria-labelledby="explore-heading" className="py-20 sm:py-28">
      <div className="mx-auto max-w-7xl px-4 sm:px-8">
        <SectionHeading
          id="explore-heading"
          eyebrow="Explore Boxes"
          title="Past & upcoming city boxes"
          description="Search by city, maker or product, or filter by category, to see exactly what’s inside each Marlowby box."
        />

        {/* ---------- Search & filters ---------- */}
        <div className="mx-auto mt-10 max-w-3xl">
          <form role="search" aria-label="Search boxes, products and makers" onSubmit={(event) => event.preventDefault()}>
            <label htmlFor="box-search" className="sr-only">
              Search cities, makers and products
            </label>
            <div className="relative">
              <Search className="pointer-events-none absolute top-1/2 left-5 h-5 w-5 -translate-y-1/2 text-ink-soft" aria-hidden="true" />
              <input
                ref={searchRef}
                id="box-search"
                type="search"
                value={query}
                onChange={(event) => setQuery(event.target.value)}
                placeholder="Try “coffee”, “Charleston” or “ceramics”"
                maxLength={60}
                autoComplete="off"
                spellCheck="false"
                aria-describedby="search-status"
                className="w-full rounded-full border-2 border-sand-dark bg-white py-4 pr-14 pl-13 text-base text-ink shadow-sm transition placeholder:text-ink-soft focus:border-terracotta focus:outline-none [&::-webkit-search-cancel-button]:hidden"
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

          <div role="group" aria-label="Filter by category" className="mt-4 flex flex-wrap justify-center gap-2">
            {CATEGORIES.map((option) => {
              const selected = option.id === category;
              return (
                <button
                  key={option.id}
                  type="button"
                  onClick={() => setCategory(option.id)}
                  aria-pressed={selected}
                  className={`rounded-full border-2 px-4 py-2 text-sm font-semibold transition ${
                    selected
                      ? 'border-ink bg-ink text-cream'
                      : 'border-sand-dark bg-white text-ink-soft hover:border-ink/40 hover:text-ink'
                  }`}
                >
                  {option.label}
                </button>
              );
            })}
          </div>

          {/* Live region: screen readers announce result counts as the user types. */}
          <p id="search-status" className="mt-4 text-center text-sm text-ink-soft" role="status" aria-live="polite">
            {isFiltering
              ? `${itemCount} ${itemCount === 1 ? 'product' : 'products'} in ${cityResults.length} ${
                  cityResults.length === 1 ? 'city' : 'cities'
                }, and ${makerResults.length} ${makerResults.length === 1 ? 'maker' : 'makers'} found${
                  highlightQuery ? ` for “${highlightQuery}”` : ''
                }${category !== 'all' ? ` in ${categoryLabel(category)}` : ''}.`
              : `Showing all ${cities.length} city boxes.`}
          </p>
        </div>

        {/* ---------- No results ---------- */}
        {!hasResults && (
          <div className="mx-auto mt-10 max-w-lg rounded-3xl border-2 border-dashed border-sand-dark bg-white p-10 text-center">
            <SearchX className="mx-auto h-10 w-10 text-terracotta" aria-hidden="true" />
            <h3 className="mt-4 font-serif text-2xl font-semibold text-ink">No results found</h3>
            <p className="mt-2 text-ink-soft">
              We couldn’t find a city, maker or product matching your search. Try a different keyword or category.
            </p>
            <button
              type="button"
              onClick={resetFilters}
              className="mt-6 inline-flex items-center gap-2 rounded-full bg-terracotta px-6 py-3 font-semibold text-white transition hover:bg-terracotta-dark"
            >
              <RotateCcw className="h-4 w-4" aria-hidden="true" />
              Reset search
            </button>
          </div>
        )}

        {/* ---------- City tabs + panel ---------- */}
        {activeResult && (
          <>
            <div role="tablist" aria-label="City boxes" className="mt-10 grid grid-cols-2 gap-3 md:grid-cols-4">
              {cityResults.map(({ city, items }, index) => {
                const selected = city.id === activeResult.city.id;
                return (
                  <button
                    key={city.id}
                    ref={(element) => {
                      tabRefs.current[index] = element;
                    }}
                    type="button"
                    role="tab"
                    id={`tab-${city.id}`}
                    aria-selected={selected}
                    aria-controls={`panel-${city.id}`}
                    tabIndex={selected ? 0 : -1}
                    onClick={() => setActiveId(city.id)}
                    onKeyDown={(event) => handleTabKeyDown(event, index)}
                    className={`rounded-2xl border-2 p-4 text-left transition ${
                      selected
                        ? 'border-terracotta bg-white shadow-lg shadow-terracotta/10'
                        : 'border-transparent bg-sand hover:border-sand-dark hover:bg-white'
                    }`}
                  >
                    <span className="flex items-center justify-between gap-2">
                      <span className="font-serif text-lg font-semibold text-ink sm:text-xl">{city.name}</span>
                      <span className="text-xs font-bold text-ink-soft">{city.state}</span>
                    </span>
                    <span className="mt-1 flex items-center gap-1.5 text-sm text-ink-soft">
                      <CalendarDays className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                      {city.releaseMonth}
                    </span>
                    {isFiltering && (
                      <span className="mt-2 inline-block rounded-full bg-sage-light px-2 py-0.5 text-xs font-semibold text-sage">
                        {items.length} {items.length === 1 ? 'match' : 'matches'}
                      </span>
                    )}
                  </button>
                );
              })}
            </div>

            {/* key remounts the panel so its entrance animation replays on every tab switch */}
            <CityPanel
              key={activeResult.city.id}
              city={activeResult.city}
              visibleItems={activeResult.items}
              isFiltering={isFiltering}
              query={highlightQuery}
              onSubscribe={onSubscribe}
            />
          </>
        )}

        {/* ---------- Matching makers ---------- */}
        {isFiltering && makerResults.length > 0 && (
          <div className="mt-10">
            <h3 className="font-serif text-2xl font-semibold text-ink">Matching makers</h3>
            <ul className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
              {makerResults.map((maker) => {
                const cityVisible = cityResults.some((result) => result.city.id === maker.cityId);
                return (
                  <li key={maker.id} className="flex flex-col rounded-2xl border border-sand-dark bg-white p-4">
                    <p className="font-semibold text-ink">
                      <Highlight text={maker.business} query={highlightQuery} />
                    </p>
                    <p className="mt-1 flex items-center gap-1 text-sm text-ink-soft">
                      <MapPin className="h-3.5 w-3.5" aria-hidden="true" />
                      <Highlight text={maker.location} query={highlightQuery} />
                    </p>
                    <p className="mt-2 text-sm text-ink-soft">
                      Made: <Highlight text={maker.item} query={highlightQuery} />
                    </p>
                    <div className="mt-auto flex flex-wrap gap-x-4 gap-y-1 pt-3 text-sm font-semibold">
                      {cityVisible && (
                        <button type="button" onClick={() => showMakerCity(maker.cityId)} className="text-terracotta-dark underline-offset-4 hover:underline">
                          View box
                        </button>
                      )}
                      <a href={`#maker-${maker.id}`} className="text-sage underline-offset-4 hover:underline">
                        Read their story
                      </a>
                    </div>
                  </li>
                );
              })}
            </ul>
          </div>
        )}
      </div>
    </section>
  );
}

/** The content for one city tab: illustration, theme, cultural experience, and itemized product list. */
function CityPanel({ city, visibleItems, isFiltering, query, onSubscribe }) {
  const ExperienceIcon = EXPERIENCE_ICONS[city.experience.icon];
  const explorerPrice = getPlan('explorer').basePrice;
  const hiddenCount = city.items.length - visibleItems.length;

  return (
    <div
      role="tabpanel"
      id={`panel-${city.id}`}
      aria-labelledby={`tab-${city.id}`}
      tabIndex={0}
      className="mt-6 grid animate-pop-in grid-cols-1 gap-8 rounded-[2rem] bg-white p-5 shadow-xl shadow-ink/5 sm:p-8 lg:grid-cols-[1fr_1.15fr]"
    >
      {/* Left column: art, theme, cultural experience */}
      <div className="flex min-w-0 flex-col gap-6">
        <div className="relative overflow-hidden rounded-3xl">
          <CityArt city={city} className="aspect-[16/10] w-full" />
          <div className="absolute top-4 left-4">
            <StatusBadge status={city.status} />
          </div>
        </div>

        <div>
          <p className="text-sm font-bold tracking-wide text-terracotta-dark uppercase">
            {city.releaseMonth} · {city.name}, {city.state}
          </p>
          <h3 className="mt-1 font-serif text-3xl font-semibold text-ink">“{city.theme}”</h3>
          <p className="mt-3 leading-relaxed text-ink-soft">{city.blurb}</p>
        </div>

        <aside className="on-dark rounded-3xl bg-sage p-6 text-cream" aria-label={`Cultural experience: ${city.experience.title}`}>
          <div className="flex items-center gap-3">
            <span className="grid h-11 w-11 shrink-0 place-items-center rounded-xl bg-cream/15">
              <ExperienceIcon className="h-5 w-5" aria-hidden="true" />
            </span>
            <div>
              <p className="text-xs font-bold tracking-[0.16em] text-cream/85 uppercase">
                Cultural Experience · {city.experience.kind}
              </p>
              <p className="font-serif text-xl font-semibold">{city.experience.title}</p>
            </div>
          </div>
          <p className="mt-4 text-sm leading-relaxed text-cream/90">{city.experience.description}</p>
          <ul className="mt-4 flex flex-wrap gap-2">
            {city.experience.highlights.map((highlight) => (
              <li key={highlight} className="rounded-full bg-cream/15 px-3 py-1 text-xs font-medium">
                {highlight}
              </li>
            ))}
          </ul>
        </aside>
      </div>

      {/* Right column: itemized product list */}
      <div className="flex min-w-0 flex-col">
        <div className="flex flex-wrap items-end justify-between gap-2 border-b border-sand-dark pb-4">
          <h4 className="font-serif text-2xl font-semibold text-ink">What’s inside</h4>
          <p className="text-sm text-ink-soft">
            {isFiltering && hiddenCount > 0
              ? `Showing ${visibleItems.length} of ${city.items.length} items`
              : `${city.items.length} full-size local goods`}
          </p>
        </div>

        <ul className="divide-y divide-sand">
          {visibleItems.map((item) => (
            <li key={item.name} className="flex items-start gap-4 py-4">
              <span className="grid h-11 w-11 shrink-0 place-items-center rounded-xl bg-terracotta-light text-terracotta-dark">
                <ItemIcon icon={item.icon} />
              </span>
              <div className="min-w-0 flex-1">
                <p className="font-semibold text-ink">
                  <Highlight text={item.name} query={query} />
                </p>
                <p className="text-sm font-semibold text-sage">
                  <Highlight text={item.maker} query={query} />
                </p>
                <p className="mt-1 text-sm text-ink-soft">{item.note}</p>
                <span className="mt-2 inline-block rounded-full bg-sand px-2.5 py-0.5 text-xs font-semibold text-ink-soft">
                  {categoryLabel(item.category)}
                </span>
              </div>
              <span className="shrink-0 font-bold text-ink tabular-nums">
                <span className="sr-only">Retail value </span>
                {formatPrice(item.value)}
              </span>
            </li>
          ))}
          <li className="flex items-center gap-4 py-4">
            <span className="grid h-11 w-11 shrink-0 place-items-center rounded-xl bg-sage-light text-sage">
              <Headphones className="h-5 w-5" aria-hidden="true" />
            </span>
            <div className="min-w-0 flex-1">
              <p className="font-semibold text-ink">City playlist: “{city.playlist.title}”</p>
              <p className="text-sm text-ink-soft">{city.playlist.tracks} tracks by local artists · Included free</p>
            </div>
          </li>
        </ul>

        <div className="mt-auto rounded-2xl bg-sand p-5">
          <div className="flex items-center justify-between gap-3">
            <span className="text-ink-soft">Estimated retail value</span>
            <span className="font-serif text-2xl font-semibold text-ink tabular-nums">{formatPrice(boxValue(city))}</span>
          </div>
          <div className="mt-1 flex items-center justify-between gap-3 text-sm">
            <span className="text-ink-soft">Explorer members pay</span>
            <span className="font-bold text-terracotta-dark">{formatPrice(explorerPrice)} / box</span>
          </div>
          <button
            type="button"
            onClick={onSubscribe}
            className="mt-4 inline-flex w-full items-center justify-center gap-2 rounded-full bg-terracotta px-6 py-3.5 text-center font-semibold text-white transition hover:bg-terracotta-dark"
          >
            {city.status === 'past' ? 'This box has shipped. Catch the next one' : `Get the ${city.name} box`}
            <ArrowRight className="h-4 w-4 shrink-0" aria-hidden="true" />
          </button>
        </div>
      </div>
    </div>
  );
}
