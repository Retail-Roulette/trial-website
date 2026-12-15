import { ArrowRight, BookOpen, ChefHat, Footprints, MapPin, Music, Quote } from 'lucide-react';
import { categoryLabel } from '../../data/categories.js';
import { boxValue } from '../../data/citiesData.js';
import { formatPrice, getPlan } from '../../lib/pricing.js';
import { CityArt } from '../ui/CityArt.jsx';
import { ItemIcon } from '../ui/ItemIcon.jsx';
import { StatusBadge } from '../ui/StatusBadge.jsx';
import { LocalSpots } from './LocalSpots.jsx';

const EXPERIENCE_ICONS = { 'Walking Tour': Footprints, 'Recipe Card': ChefHat, 'Listening Guide': Music };

/**
 * The "box drawer": everything inside the selected city's box, its featured maker and cultural guide.
 * @param {{ city: object, onSubscribe: () => void }} props
 */
export function CityDetailsPanel({ city, onSubscribe }) {
  const ExperienceIcon = EXPERIENCE_ICONS[city.experience.kind] ?? BookOpen;
  const explorerPrice = getPlan('explorer').basePrice;

  return (
    <article
      id="city-details"
      aria-labelledby="city-details-title"
      className="animate-pop-in overflow-hidden rounded-[2rem] bg-white shadow-xl shadow-ink/5"
    >
      <div className="relative">
        <CityArt city={city} className="aspect-[16/7] w-full" />
        <div className="absolute top-4 left-4">
          <StatusBadge status={city.status} />
        </div>
      </div>

      <div className="p-5 sm:p-7">
        <p className="flex flex-wrap items-center gap-x-2 text-sm font-bold tracking-wide text-tomato-dark uppercase">
          <span>{city.releaseMonth}</span>
          <span aria-hidden="true">·</span>
          <span className="inline-flex items-center gap-1">
            <MapPin className="h-3.5 w-3.5" aria-hidden="true" />
            {city.subregion}
          </span>
        </p>
        <h3 id="city-details-title" className="mt-1 font-display text-3xl font-semibold text-ink">
          {city.name}, {city.state}
        </h3>
        <p className="mt-1 font-display text-lg text-ink-soft italic">“{city.theme}”</p>
        <p className="mt-3 leading-relaxed text-ink-soft">{city.blurb}</p>

        <ul className="mt-4 flex flex-wrap gap-2" aria-label="Cuisines">
          {city.cuisines.map((cuisine) => (
            <li key={cuisine} className="rounded-full bg-leaf-light px-3 py-1 text-xs font-bold text-leaf">
              {cuisine}
            </li>
          ))}
        </ul>

        {/* Itemized box contents */}
        <div className="mt-6 flex items-end justify-between gap-2 border-b border-sand-dark pb-3">
          <h4 className="font-display text-xl font-semibold text-ink">What’s inside</h4>
          <p className="text-sm text-ink-soft">{city.items.length} local goods</p>
        </div>
        <ul className="divide-y divide-sand">
          {city.items.map((item) => (
            <li key={item.name} className="flex items-center gap-3 py-3">
              <span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-tomato-light text-tomato-dark">
                <ItemIcon icon={item.icon} />
              </span>
              <div className="min-w-0 flex-1">
                <p className="text-sm font-semibold text-ink">{item.name}</p>
                <p className="text-xs text-ink-soft">
                  <span className="font-semibold text-leaf">{item.maker}</span> · {categoryLabel(item.category)}
                </p>
              </div>
              <span className="shrink-0 text-sm font-bold text-ink tabular-nums">
                <span className="sr-only">Retail value </span>
                {formatPrice(item.value)}
              </span>
            </li>
          ))}
        </ul>
        <div className="mt-2 flex items-center justify-between gap-3 rounded-2xl bg-sand px-4 py-3 text-sm">
          <span className="text-ink-soft">
            Retail value <strong className="font-display text-lg text-ink">{formatPrice(boxValue(city))}</strong>
          </span>
          <span className="font-bold text-tomato-dark">Members pay {formatPrice(explorerPrice)}</span>
        </div>

        {/* Maker story */}
        <figure className="mt-6 rounded-2xl border-2 border-dashed border-tomato/35 p-5">
          <p className="text-xs font-bold tracking-[0.16em] text-tomato-dark uppercase">Maker Story</p>
          <blockquote className="relative mt-2">
            <Quote className="absolute -top-1 -left-1 h-6 w-6 text-tomato/25" aria-hidden="true" />
            <p className="pl-5 font-display leading-relaxed text-ink italic">{city.maker.quote}</p>
          </blockquote>
          <figcaption className="mt-2 pl-5 text-sm text-ink-soft">
            <strong className="text-ink">{city.maker.founder}</strong>, {city.maker.role}, {city.maker.business}
          </figcaption>
        </figure>

        {/* Cultural guide */}
        <aside className="on-dark mt-4 rounded-2xl bg-leaf p-5 text-cream" aria-label={`Cultural guide: ${city.experience.title}`}>
          <div className="flex items-center gap-3">
            <span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-cream/15">
              <ExperienceIcon className="h-5 w-5" aria-hidden="true" />
            </span>
            <div>
              <p className="text-xs font-bold tracking-[0.16em] text-white uppercase">Cultural Guide · {city.experience.kind}</p>
              <p className="font-display text-lg font-semibold">{city.experience.title}</p>
            </div>
          </div>
          <p className="mt-3 text-sm leading-relaxed text-white">{city.experience.description}</p>
        </aside>

        <LocalSpots city={city} />

        <button
          type="button"
          onClick={onSubscribe}
          className="btn-toy mt-6 inline-flex w-full items-center justify-center gap-2 rounded-full bg-tomato px-6 py-3.5 text-center font-semibold text-white transition hover:bg-tomato-dark"
        >
          {city.status === 'past' ? 'This box has shipped. Catch the next one' : `Get the ${city.name} box`}
          <ArrowRight className="h-4 w-4 shrink-0" aria-hidden="true" />
        </button>
      </div>
    </article>
  );
}
