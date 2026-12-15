import { useState } from 'react';
import { ArrowRight, Eye, MapPin } from 'lucide-react';
import { boxValue, cities, featuredCity } from '../data/citiesData.js';
import { formatPrice, getPlan } from '../lib/pricing.js';
import { CityArt } from './ui/CityArt.jsx';
import { CountUp } from './ui/CountUp.jsx';
import { ItemIcon } from './ui/ItemIcon.jsx';
import { Marker } from './ui/Marker.jsx';
import { Reveal } from './ui/Reveal.jsx';
import { ScrollDraw } from './ui/ScrollDraw.jsx';
import { Shape } from './ui/Shapes.jsx';

/** Quick facts under the headline; each number counts up from 0 on load. */
const STATS = [
  { value: cities.length, suffix: '', label: 'U.S. cities on the map', color: 'bg-tomato text-white' },
  { value: cities.reduce((total, city) => total + city.items.length, 0), suffix: '', label: 'local goods curated', color: 'bg-leaf text-white' },
  { value: 5, suffix: '%', label: 'of every box given back', color: 'bg-sunny text-ink' },
];

/** Hero: the page's only <h1>, the core value proposition, and two clear calls to action. */
export function Hero() {
  const month = featuredCity.releaseMonth.split(' ')[0];

  return (
    <section id="top" aria-labelledby="hero-heading" className="bg-dots relative overflow-hidden bg-cream">
      {/* Playful geometric accents */}
      <Shape type="circle" drift className="absolute -top-24 -right-24 h-80 w-80 text-sunny/70 sm:h-[28rem] sm:w-[28rem]" />
      <Shape type="half" drift delay={1.5} className="absolute -bottom-6 -left-10 h-28 w-40 text-leaf/90" />
      <Shape type="plus" drift delay={0.8} className="absolute top-28 left-[46%] hidden h-7 w-7 text-tomato lg:block" />
      <Shape type="squiggle" className="absolute right-[38%] bottom-16 hidden h-10 w-24 text-tomato/80 lg:block" />
      <Shape type="star" drift delay={2.2} className="absolute top-12 left-6 h-6 w-6 text-leaf sm:left-10" />

      <div className="relative mx-auto grid max-w-7xl grid-cols-1 items-center gap-14 px-4 pt-10 pb-24 sm:px-8 lg:grid-cols-[1.05fr_1fr] lg:gap-16 lg:pt-16 lg:pb-28">
        <div className="relative">
          <Reveal>
            <p className="inline-flex flex-wrap items-center gap-2 rounded-full bg-ink px-4 py-2 text-sm font-semibold text-white">
              <span className="relative flex h-2.5 w-2.5" aria-hidden="true">
                <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-sunny opacity-75" />
                <span className="relative inline-flex h-2.5 w-2.5 rounded-full bg-sunny" />
              </span>
              <MapPin className="h-4 w-4 text-sunny" aria-hidden="true" />
              Now shipping: {featuredCity.name}, {featuredCity.state} · {month} box
            </p>
          </Reveal>

          <Reveal delay={80}>
            <h1
              id="hero-heading"
              className="mt-6 font-display text-[2.9rem] leading-[0.98] font-bold tracking-tight text-ink sm:text-7xl lg:text-[5.4rem]"
            >
              Explore Your City, <Marker>One Box</Marker> <span className="text-tomato">at a Time.</span>
            </h1>
          </Reveal>

          <Reveal delay={160}>
            <p className="mt-6 max-w-xl text-lg leading-relaxed text-ink-soft sm:text-xl">
              Marlowby is a monthly subscription box that spotlights a different U.S. city every month. We partner
              with its independent roasters, potters, printmakers and cooks, then deliver their best work to your
              door with a guide to the neighborhoods behind it.
            </p>
          </Reveal>

          <Reveal delay={240} className="mt-9 flex flex-col gap-3 sm:flex-row">
            <a
              href="#pricing"
              className="btn-toy inline-flex items-center justify-center gap-2 rounded-full bg-tomato px-7 py-4 text-lg font-bold text-white hover:bg-tomato-dark"
            >
              Start Exploring
              <ArrowRight className="h-5 w-5" aria-hidden="true" />
            </a>
            <a
              href="#explore"
              className="btn-toy inline-flex items-center justify-center gap-2 rounded-full border-2 border-ink bg-white px-7 py-4 text-lg font-bold text-ink hover:bg-sunny"
            >
              <Eye className="h-5 w-5" aria-hidden="true" />
              Peek Inside a Box
            </a>
          </Reveal>

          {/* Hand-drawn arrow nudging visitors toward the interactive card (large screens only) */}
          <div className="absolute -right-10 bottom-24 hidden items-start gap-1 xl:flex" aria-hidden="true">
            <ScrollDraw
              trigger="view"
              viewBox="0 0 120 80"
              className="h-16 w-24 text-ink"
              strokeWidth={3}
              d="M6 64 C 30 76, 74 72, 104 30"
              head="M90 30 L104 30 L103 44"
            />
          </div>

          <ul className="mt-12 grid max-w-xl grid-cols-3 gap-3" aria-label="Marlowby by the numbers">
            {STATS.map((stat, index) => (
              <Reveal as="li" key={stat.label} delay={320 + index * 90} className={`card-lift rounded-3xl p-4 ${stat.color}`}>
                <p className="font-display text-3xl font-bold sm:text-4xl">
                  <CountUp value={stat.value} format={(n) => `${Math.round(n)}${stat.suffix}`} />
                </p>
                <p className="mt-1 text-xs leading-snug font-semibold sm:text-sm">{stat.label}</p>
              </Reveal>
            ))}
          </ul>
        </div>

        <Reveal delay={200}>
          <SpotlightCard />
        </Reveal>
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
      {/* Tilted colored "box lids" behind the card for a layered, tactile look */}
      <div className="absolute inset-x-6 top-6 -bottom-4 -rotate-3 rounded-[2rem] bg-leaf" aria-hidden="true" />
      <div className="absolute inset-x-4 top-3 -bottom-2 rotate-3 rounded-[2rem] bg-tomato" aria-hidden="true" />

      <article
        className="card-lift relative overflow-hidden rounded-[2rem] border-4 border-white bg-white shadow-2xl shadow-ink/15"
        aria-labelledby="spotlight-title"
      >
        <div className="relative">
          <CityArt city={city} className="aspect-[16/9] w-full" />
          <p className="absolute top-3 right-3 animate-float rounded-full bg-sunny px-3 py-1.5 text-xs font-extrabold text-ink shadow-md">
            {formatPrice(boxValue(city))} retail value
          </p>
        </div>

        <div className="p-5 sm:p-6">
          <p className="text-xs font-extrabold tracking-[0.18em] text-tomato-dark uppercase">
            Current Spotlight Box · {city.releaseMonth}
          </p>
          <p id="spotlight-title" className="mt-1 font-display text-2xl font-bold text-ink">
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
                    className={`group flex w-full items-center gap-3 rounded-2xl p-2.5 text-left transition duration-300 ${
                      isSelected ? 'bg-sunny-light' : 'hover:translate-x-1 hover:bg-cream'
                    }`}
                  >
                    <span
                      className={`grid h-10 w-10 shrink-0 place-items-center rounded-xl transition duration-300 group-hover:rotate-6 ${
                        isSelected ? 'bg-tomato text-white' : 'bg-tomato-light text-tomato-dark'
                      }`}
                    >
                      <ItemIcon icon={item.icon} />
                    </span>
                    <span className="min-w-0 flex-1">
                      <span className="block truncate text-sm font-bold text-ink">{item.name}</span>
                      <span className="mt-0.5 inline-block max-w-full truncate rounded-full bg-leaf-light px-2 py-0.5 text-xs font-semibold text-leaf-dark">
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
            <span className="font-bold text-ink">Maker’s note:</span> {items[selected].note}
          </p>

          <div className="mt-4 flex items-center justify-between gap-3 border-t-2 border-dashed border-sand-dark pt-4 text-sm">
            <span className="text-ink-soft">+ {city.items.length - items.length} more, a neighborhood guide &amp; playlist</span>
            <span className="shrink-0 font-bold text-tomato-dark">From {formatPrice(explorerPrice)}/box</span>
          </div>
        </div>
      </article>
    </div>
  );
}
