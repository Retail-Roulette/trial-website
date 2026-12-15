import { Gift, MapPin, Quote } from 'lucide-react';
import { categoryLabel } from '../data/categories.js';
import { makers } from '../data/makers.js';
import { formatPrice } from '../lib/pricing.js';
import { ItemIcon } from './ui/ItemIcon.jsx';
import { Reveal } from './ui/Reveal.jsx';
import { SectionHeading } from './ui/SectionHeading.jsx';
import { Shape } from './ui/Shapes.jsx';

/** Founder initials for the avatar circle, e.g. "Maya Okafor" -> "MO". */
const initials = (name) =>
  name
    .split(' ')
    .map((part) => part[0])
    .join('');

/** Each card gets its own accent so the grid feels lively but still balanced. */
const ACCENTS = [
  { avatar: 'bg-tomato text-white', bar: 'bg-tomato' },
  { avatar: 'bg-sunny text-ink', bar: 'bg-sunny' },
  { avatar: 'bg-leaf text-white', bar: 'bg-leaf' },
  { avatar: 'bg-ink text-white', bar: 'bg-ink' },
];

export function MakerSpotlight() {
  return (
    <section id="makers" aria-labelledby="makers-heading" className="bg-dots-light on-dark relative overflow-hidden bg-leaf py-20 sm:py-28">
      <Shape type="circle" drift className="absolute -right-20 -bottom-24 h-72 w-72 text-sunny/90" />
      <Shape type="squiggle" drift delay={1} className="absolute top-16 left-4 h-10 w-24 text-white/50 sm:left-12" />

      <div className="relative mx-auto max-w-7xl px-4 sm:px-8">
        <SectionHeading
          id="makers-heading"
          inverted
          tone="sunny"
          eyebrow="Local Makers"
          title={
            <>
              The small businesses <span className="text-sunny">behind</span> the box
            </>
          }
          description="Every product is made by an independent local business, and most have fewer than ten employees. Meet a few of the makers who crafted pieces just for Marlowby."
        />

        <div className="mt-14 grid gap-6 md:grid-cols-2">
          {makers.map((maker, index) => {
            const accent = ACCENTS[index % ACCENTS.length];
            return (
              <Reveal
                as="article"
                key={maker.id}
                delay={(index % 2) * 120}
                id={`maker-${maker.id}`}
                aria-labelledby={`maker-${maker.id}-name`}
                className="card-lift relative flex scroll-mt-24 flex-col overflow-hidden rounded-[2rem] bg-cream p-6 sm:p-8"
              >
                {/* Colored tab along the top edge */}
                <span className={`absolute inset-x-0 top-0 h-2 ${accent.bar}`} aria-hidden="true" />

                <header className="flex items-start justify-between gap-4">
                  <div className="flex min-w-0 items-center gap-4">
                    <span
                      className={`grid h-14 w-14 shrink-0 place-items-center rounded-2xl font-display text-xl font-bold ${accent.avatar}`}
                      aria-hidden="true"
                    >
                      {initials(maker.founder)}
                    </span>
                    <div className="min-w-0">
                      <h3 id={`maker-${maker.id}-name`} className="font-display text-2xl font-bold text-ink">
                        {maker.business}
                      </h3>
                      <p className="flex flex-wrap items-center gap-1 text-sm text-ink-soft">
                        <MapPin className="h-3.5 w-3.5" aria-hidden="true" />
                        {maker.location} · Since {maker.since}
                      </p>
                    </div>
                  </div>
                  <span className="hidden shrink-0 rounded-full bg-leaf-light px-3 py-1 text-xs font-bold text-leaf-dark sm:inline-block">
                    {categoryLabel(maker.category)}
                  </span>
                </header>

                <figure className="relative mt-6 flex-1">
                  <Quote className="absolute -top-1 -left-1 h-8 w-8 text-tomato/30" aria-hidden="true" />
                  <blockquote className="relative pl-7 text-lg leading-relaxed font-medium text-ink">
                    <p>{maker.quote}</p>
                  </blockquote>
                  <figcaption className="mt-3 pl-7 text-sm font-semibold text-ink-soft">
                    {maker.founder}, {maker.role}
                  </figcaption>
                </figure>

                <div className="mt-6 flex items-center gap-3 rounded-2xl border-2 border-dashed border-tomato/40 bg-white p-4 transition duration-300 hover:border-tomato">
                  <span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-tomato-light text-tomato-dark">
                    <ItemIcon icon={maker.icon} />
                  </span>
                  <div className="min-w-0 flex-1">
                    <p className="flex items-center gap-1.5 text-xs font-extrabold tracking-wide text-tomato-dark uppercase">
                      <Gift className="h-3.5 w-3.5" aria-hidden="true" /> Made for Marlowby
                    </p>
                    <p className="font-semibold text-ink">{maker.item}</p>
                  </div>
                  <span className="shrink-0 text-sm font-bold text-ink-soft">
                    <span className="sr-only">Retail value </span>
                    {formatPrice(maker.itemValue)}
                  </span>
                </div>
              </Reveal>
            );
          })}
        </div>
      </div>
    </section>
  );
}
