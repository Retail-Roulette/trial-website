import { ExternalLink, MapPin, Quote, Star } from 'lucide-react';
import { reviews } from '../data/reviews.js';
import { Reveal } from './ui/Reveal.jsx';
import { SectionHeading } from './ui/SectionHeading.jsx';
import { Shape } from './ui/Shapes.jsx';

/** Up to two initials for the avatar tile, e.g. "Aloy Thai Eatery" -> "AT". */
const initials = (name) =>
  name
    .split(' ')
    .slice(0, 2)
    .map((part) => part[0])
    .join('');

/** Star rating with a text equivalent for screen readers. */
function Stars({ rating }) {
  return (
    <p className="flex items-center gap-0.5" role="img" aria-label={`${rating} out of 5 stars`}>
      {Array.from({ length: 5 }, (_, i) => (
        <Star
          key={i}
          className={`h-5 w-5 ${i < rating ? 'fill-sunny-dark text-sunny-dark' : 'text-sand-dark'}`}
          aria-hidden="true"
        />
      ))}
    </p>
  );
}

/** Each card gets its own accent so the grid feels lively but still balanced. */
const ACCENTS = [
  { avatar: 'bg-tomato text-white', bar: 'bg-tomato' },
  { avatar: 'bg-sunny text-ink', bar: 'bg-sunny' },
  { avatar: 'bg-leaf text-white', bar: 'bg-leaf' },
  { avatar: 'bg-ink text-white', bar: 'bg-ink' },
];

/** Credited Yelp reviews of featured local businesses (section id stays #makers for the nav link). */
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
          eyebrow="Local Favorites"
          title={
            <>
              Loved by <span className="text-sunny">locals</span>
            </>
          }
          description="Real 5-star Yelp reviews for a few of the independent businesses featured in our city boxes, credited to each reviewer."
        />

        <div className="mt-14 grid gap-6 md:grid-cols-2">
          {reviews.map((review, index) => {
            const accent = ACCENTS[index % ACCENTS.length];
            return (
              <Reveal
                as="article"
                key={review.id}
                delay={(index % 2) * 120}
                id={`review-${review.id}`}
                aria-labelledby={`review-${review.id}-name`}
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
                      {initials(review.business)}
                    </span>
                    <div className="min-w-0">
                      <h3 id={`review-${review.id}-name`} className="font-display text-2xl font-bold text-ink">
                        {review.business}
                      </h3>
                      <p className="flex flex-wrap items-center gap-1 text-sm text-ink-soft">
                        <MapPin className="h-3.5 w-3.5" aria-hidden="true" />
                        {review.location}
                      </p>
                    </div>
                  </div>
                  <span className="hidden shrink-0 rounded-full bg-leaf-light px-3 py-1 text-xs font-bold text-leaf-dark sm:inline-block">
                    {review.type}
                  </span>
                </header>

                <div className="relative mt-6 flex-1">
                  <Stars rating={review.rating} />
                  <blockquote className="relative mt-3 pl-7 text-lg leading-relaxed font-medium text-ink">
                    <Quote className="absolute -top-1 -left-1 h-6 w-6 text-tomato/30" aria-hidden="true" />
                    <p>“{review.quote}”</p>
                  </blockquote>
                  {/* Attribution: who said it and where it was published */}
                  <p className="mt-3 pl-7 text-sm text-ink-soft">
                    <span aria-hidden="true">— </span>
                    <cite className="font-semibold text-ink not-italic">{review.reviewer}</cite>, {review.reviewerLocation} · Review on{' '}
                    <a href={review.sourceUrl} target="_blank" rel="noopener noreferrer" className="font-semibold text-ink underline underline-offset-4">
                      Yelp
                      <span className="sr-only"> (opens in a new tab)</span>
                    </a>
                    , {review.date}
                  </p>
                </div>

                <p className="mt-6 flex flex-wrap gap-x-5 gap-y-2 border-t-2 border-dashed border-tomato/30 pt-4 text-sm font-semibold">
                  <a
                    href={review.website}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 text-tomato-dark underline-offset-4 hover:underline"
                  >
                    Visit website
                    <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
                    <span className="sr-only">for {review.business} (opens in a new tab)</span>
                  </a>
                  <a
                    href={review.sourceUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 text-leaf-dark underline-offset-4 hover:underline"
                  >
                    <MapPin className="h-3.5 w-3.5" aria-hidden="true" />
                    More reviews on Yelp
                    <span className="sr-only">: {review.business} (opens in a new tab)</span>
                  </a>
                </p>
              </Reveal>
            );
          })}
        </div>
      </div>
    </section>
  );
}
