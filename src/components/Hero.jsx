import { useState } from 'react';
import { ArrowRight, Eye, MapPin, Package, Truck, Undo2 } from 'lucide-react';
import { boxValue, featuredCity } from '../data/cities.js';
import { formatPrice, getPlan } from '../lib/pricing.js';
import { CityArt } from './ui/CityArt.jsx';
import { ItemIcon } from './ui/ItemIcon.jsx';

/** Hero: the page's only <h1>, the core value proposition, and two clear calls to action. */
export function Hero() {
  const month = featuredCity.releaseMonth.split(' ')[0];

  return (
    <section id="top" aria-labelledby="hero-heading" className="relative overflow-hidden bg-cream">
      {/* Soft decorative color washes */}
      <div className="pointer-events-none absolute -top-32 -right-32 h-96 w-96 rounded-full bg-terracotta-light blur-3xl" aria-hidden="true" />
      <div className="pointer-events-none absolute -bottom-40 -left-24 h-96 w-96 rounded-full bg-sage-light blur-3xl" aria-hidden="true" />

      <div className="relative mx-auto grid max-w-7xl grid-cols-1 items-center gap-14 px-4 pt-10 pb-20 sm:px-8 lg:grid-cols-[1.05fr_1fr] lg:gap-16 lg:pt-16 lg:pb-24">
        <div>
          <p className="inline-flex flex-wrap items-center gap-2 rounded-full border border-sand-dark bg-white px-4 py-1.5 text-sm font-medium text-ink-soft">
            <MapPin className="h-4 w-4 text-terracotta" aria-hidden="true" />
            Now shipping: {featuredCity.name}, {featuredCity.state} · {month} box
          </p>

          <h1
            id="hero-heading"
            className="mt-6 font-serif text-[2.6rem] leading-[1.05] font-semibold tracking-tight text-ink sm:text-6xl lg:text-7xl"
          >
            Explore Your City, <em className="font-medium text-terracotta">One Box</em> at a Time.
          </h1>

          <p className="mt-6 max-w-xl text-lg leading-relaxed text-ink-soft sm:text-xl">
            Marlowby is a monthly subscription box that spotlights a different U.S. city every month. We partner
            with its independent roasters, potters, printmakers and cooks, then deliver their best work to your door
            with a guide to the neighborhoods behind it.
          </p>

          <div className="mt-9 flex flex-col gap-3 sm:flex-row">
            <a
              href="#pricing"
              className="inline-flex items-center justify-center gap-2 rounded-full bg-terracotta px-7 py-4 font-semibold text-white shadow-lg shadow-terracotta/25 transition hover:-translate-y-0.5 hover:bg-terracotta-dark"
            >
              Start Exploring
              <ArrowRight className="h-5 w-5" aria-hidden="true" />
            </a>
            <a
              href="#explore"
              className="inline-flex items-center justify-center gap-2 rounded-full border-2 border-ink/20 bg-white px-7 py-4 font-semibold text-ink transition hover:border-ink/50"
            >
              <Eye className="h-5 w-5" aria-hidden="true" />
              Peek Inside a Box
            </a>
          </div>

          <ul className="mt-10 flex flex-wrap gap-x-6 gap-y-3 text-sm font-medium text-ink-soft" aria-label="Membership benefits">
            <li className="flex items-center gap-2">
              <Package className="h-4 w-4 text-sage" aria-hidden="true" /> 5–7 full-size local goods
            </li>
            <li className="flex items-center gap-2">
              <Truck className="h-4 w-4 text-sage" aria-hidden="true" /> Free shipping on subscriptions
            </li>
            <li className="flex items-center gap-2">
              <Undo2 className="h-4 w-4 text-sage" aria-hidden="true" /> Skip or cancel anytime
            </li>
          </ul>
        </div>

        <SpotlightCard />
      </div>
    </section>
  );
}

/**
 * The "Current Spotlight Box" showcase. Four curated items with maker tags and retail values;
 * selecting an item reveals the maker's note about it.
 */
function SpotlightCard() {
  const city = featuredCity;
  const items = city.items.slice(0, 4);
  const [selected, setSelected] = useState(0);
  const explorerPrice = getPlan('explorer').basePrice;

  return (
    <div className="relative mx-auto w-full max-w-md">
      {/* Tilted "box lid" behind the card for a layered, tactile look */}
      <div className="absolute inset-x-4 top-4 -bottom-3 rotate-2 rounded-3xl bg-sand-dark sm:rotate-3" aria-hidden="true" />

      <article className="relative overflow-hidden rounded-3xl bg-white shadow-2xl shadow-ink/10" aria-labelledby="spotlight-title">
        <div className="relative">
          <CityArt city={city} className="aspect-[16/9] w-full" />
          <p className="absolute top-3 right-3 animate-float rounded-full bg-white px-3 py-1.5 text-xs font-bold text-ink shadow-md">
            {formatPrice(boxValue(city))} retail value
          </p>
        </div>

        <div className="p-5 sm:p-6">
          <p className="text-xs font-bold tracking-[0.18em] text-terracotta-dark uppercase">
            Current Spotlight Box · {city.releaseMonth}
          </p>
          <p id="spotlight-title" className="mt-1 font-serif text-2xl font-semibold text-ink">
            {city.name}, {city.state}: “{city.theme}”
          </p>

          <ul className="mt-4 space-y-2" aria-label={`Four of the items inside the ${city.name} box`}>
            {items.map((item, index) => {
              const isSelected = index === selected;
              return (
                <li key={item.name}>
                  <button
                    type="button"
                    onClick={() => setSelected(index)}
                    aria-pressed={isSelected}
                    className={`flex w-full items-center gap-3 rounded-2xl p-2.5 text-left transition ${
                      isSelected ? 'bg-sand' : 'hover:bg-cream'
                    }`}
                  >
                    <span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-terracotta-light text-terracotta-dark">
                      <ItemIcon icon={item.icon} />
                    </span>
                    <span className="min-w-0 flex-1">
                      <span className="block truncate text-sm font-semibold text-ink">{item.name}</span>
                      <span className="mt-0.5 inline-block max-w-full truncate rounded-full bg-sage-light px-2 py-0.5 text-xs font-semibold text-sage">
                        {item.maker}
                      </span>
                    </span>
                    <span className="shrink-0 text-sm font-bold text-ink tabular-nums">{formatPrice(item.value)}</span>
                  </button>
                </li>
              );
            })}
          </ul>

          {/* aria-live announces the note when a different item is selected */}
          <p className="mt-3 min-h-10 text-sm leading-relaxed text-ink-soft" aria-live="polite">
            <span className="font-semibold text-ink">Maker’s note:</span> {items[selected].note}
          </p>

          <div className="mt-4 flex items-center justify-between gap-3 border-t border-sand pt-4 text-sm">
            <span className="text-ink-soft">
              + {city.items.length - items.length} more, a neighborhood guide &amp; playlist
            </span>
            <span className="shrink-0 font-bold text-terracotta-dark">From {formatPrice(explorerPrice)}/box</span>
          </div>
        </div>
      </article>
    </div>
  );
}
