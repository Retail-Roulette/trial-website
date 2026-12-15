import { Gift, MapPin, Quote } from 'lucide-react';
import { categoryLabel } from '../data/categories.js';
import { makers } from '../data/makers.js';
import { formatPrice } from '../lib/pricing.js';
import { ItemIcon } from './ui/ItemIcon.jsx';
import { SectionHeading } from './ui/SectionHeading.jsx';

/** Founder initials for the avatar circle, e.g. "Maya Okafor" -> "MO". */
const initials = (name) =>
  name
    .split(' ')
    .map((part) => part[0])
    .join('');

export function MakerSpotlight() {
  return (
    <section id="makers" aria-labelledby="makers-heading" className="bg-sand py-20 sm:py-28">
      <div className="mx-auto max-w-7xl px-4 sm:px-8">
        <SectionHeading
          id="makers-heading"
          eyebrow="Local Makers"
          title={
            <>
              The small businesses <em className="font-medium text-terracotta-dark">behind</em> the box
            </>
          }
          description="Every product is made by an independent local business, and most have fewer than ten employees. Meet a few of the makers who crafted pieces just for Marlowby."
        />

        <div className="mt-14 grid gap-6 md:grid-cols-2">
          {makers.map((maker) => (
            <article
              key={maker.id}
              id={`maker-${maker.id}`}
              aria-labelledby={`maker-${maker.id}-name`}
              className="flex scroll-mt-24 flex-col rounded-3xl bg-cream p-6 shadow-sm transition hover:-translate-y-1 hover:shadow-xl hover:shadow-ink/5 sm:p-8"
            >
              <header className="flex items-start justify-between gap-4">
                <div className="flex min-w-0 items-center gap-4">
                  <span
                    className="grid h-14 w-14 shrink-0 place-items-center rounded-full bg-sage font-serif text-lg font-semibold text-cream"
                    aria-hidden="true"
                  >
                    {initials(maker.founder)}
                  </span>
                  <div className="min-w-0">
                    <h3 id={`maker-${maker.id}-name`} className="font-serif text-xl font-semibold text-ink">
                      {maker.business}
                    </h3>
                    <p className="flex flex-wrap items-center gap-1 text-sm text-ink-soft">
                      <MapPin className="h-3.5 w-3.5" aria-hidden="true" />
                      {maker.location} · Since {maker.since}
                    </p>
                  </div>
                </div>
                <span className="hidden shrink-0 rounded-full bg-sage-light px-3 py-1 text-xs font-bold text-sage sm:inline-block">
                  {categoryLabel(maker.category)}
                </span>
              </header>

              <figure className="relative mt-6 flex-1">
                <Quote className="absolute -top-1 -left-1 h-8 w-8 text-terracotta/25" aria-hidden="true" />
                <blockquote className="relative pl-6 font-serif text-lg leading-relaxed text-ink italic">
                  <p>{maker.quote}</p>
                </blockquote>
                <figcaption className="mt-3 pl-6 text-sm text-ink-soft">
                  {maker.founder}, {maker.role}
                </figcaption>
              </figure>

              <div className="mt-6 flex items-center gap-3 rounded-2xl border-2 border-dashed border-terracotta/40 bg-white p-4">
                <span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-terracotta-light text-terracotta-dark">
                  <ItemIcon icon={maker.icon} />
                </span>
                <div className="min-w-0 flex-1">
                  <p className="flex items-center gap-1.5 text-xs font-bold tracking-wide text-terracotta-dark uppercase">
                    <Gift className="h-3.5 w-3.5" aria-hidden="true" /> Made for Marlowby
                  </p>
                  <p className="font-semibold text-ink">{maker.item}</p>
                </div>
                <span className="shrink-0 text-sm font-bold text-ink-soft">
                  <span className="sr-only">Retail value </span>
                  {formatPrice(maker.itemValue)}
                </span>
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
