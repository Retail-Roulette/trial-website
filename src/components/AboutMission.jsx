import { HeartHandshake, Leaf, Store } from 'lucide-react';
import { totalSpots } from '../lib/spots.js';
import { CountUp } from './ui/CountUp.jsx';
import { Reveal } from './ui/Reveal.jsx';
import { ScrollDraw } from './ui/ScrollDraw.jsx';
import { SectionHeading } from './ui/SectionHeading.jsx';
import { Shape } from './ui/Shapes.jsx';

const PILLARS = [
  {
    icon: Store,
    title: 'Keep Dollars on Main Street',
    description:
      'The plan: work only with independent, locally owned businesses, with no chains and no white-label goods. Makers would set their own wholesale price and be paid within 15 days.',
    tile: 'bg-sunny text-ink',
  },
  {
    icon: Leaf,
    title: 'Ethical, Small-Batch Sourcing',
    description:
      'Every product is made in the city we feature, in small batches, with local ingredients and materials wherever possible. Boxes ship in recyclable, plastic-free packaging.',
    tile: 'bg-leaf text-white',
  },
  {
    icon: HeartHandshake,
    title: '5% Back to Neighborhoods',
    description:
      'Our goal: five percent of every box would fund neighborhood arts programs and micro-grants for first-time small-business owners in that month’s city.',
    tile: 'bg-tomato text-white',
  },
];

/** Impact metrics. Each number counts up from 0 when it scrolls into view. */
const METRICS = [
  // Real counts from the site's own data, plus the planned give-back (labeled as a goal, not a result).
  { value: totalSpots, format: (n) => `${Math.round(n)}`, label: 'Local Businesses Featured', color: 'text-tomato' },
  { value: 38, format: (n) => `${Math.round(n)}`, label: 'U.S. City Boxes Available', color: 'text-leaf' },
  { value: 5, format: (n) => `${Math.round(n)}%`, label: 'Of Each Box Pledged Back (Concept Goal)', color: 'text-ink' },
];

export function AboutMission() {
  return (
    <section id="mission" aria-labelledby="mission-heading" className="bg-dots-light on-dark relative overflow-hidden bg-tomato py-20 text-white sm:py-28">
      <Shape type="half" drift className="absolute -top-4 right-10 h-24 w-36 rotate-180 text-sunny" />
      <Shape type="ring" drift delay={1.8} className="absolute bottom-24 -left-12 h-36 w-36 text-white/25" />

      <div className="relative mx-auto max-w-7xl px-4 sm:px-8">
        <div className="grid gap-10 lg:grid-cols-2 lg:gap-20">
          <SectionHeading
            id="mission-heading"
            align="left"
            inverted
            tone="sunny"
            eyebrow="Our Mission"
            title={
              <>
                Small businesses make a city <span className="text-sunny">feel like home</span>
              </>
            }
          />
          <Reveal delay={120} className="space-y-5 text-lg leading-relaxed font-medium text-white">
            <p>
              Marlowby started on a road trip. Our founders kept finding the best parts of every city in places that
              were easy to miss: a roaster behind a laundromat, a potter in a converted garage, a bakery that’s used the
              same recipe for forty years.
            </p>
            <p>
              We wanted more people to find those places, and we wanted the owners to get more customers out of it. So
              every Marlowby box is a love letter to one city’s independent makers, and part of every purchase goes back
              into the neighborhoods that inspired it.
            </p>
          </Reveal>
        </div>

        <ul className="mt-14 grid gap-6 md:grid-cols-3">
          {PILLARS.map((pillar, index) => (
            <Reveal as="li" key={pillar.title} delay={index * 110} className="card-lift rounded-[2rem] bg-white p-7 text-ink">
              <span className={`grid h-14 w-14 place-items-center rounded-2xl transition duration-500 hover:rotate-12 ${pillar.tile}`}>
                <pillar.icon className="h-7 w-7" aria-hidden="true" />
              </span>
              <h3 className="mt-5 font-display text-2xl font-bold">{pillar.title}</h3>
              <p className="mt-3 leading-relaxed text-ink-soft">{pillar.description}</p>
            </Reveal>
          ))}
        </ul>

        {/* A line draws itself down into the impact numbers as you scroll */}
        <ScrollDraw
          viewBox="0 0 40 90"
          className="mx-auto mt-6 h-16 w-8 text-sunny"
          strokeWidth={4}
          d="M20 4 C 34 26, 6 48, 20 78"
          head="M10 68 L20 80 L30 68"
        />

        {/* Impact metrics. A description list pairs each number with its label for screen readers. */}
        <dl className="mt-4 grid gap-6 md:grid-cols-3">
          {METRICS.map((metric, index) => (
            <Reveal key={metric.label} delay={index * 110} className="card-lift flex flex-col-reverse rounded-[2rem] bg-sunny px-6 py-9 text-center">
              <dt className="mt-2 text-sm font-extrabold tracking-wide text-ink uppercase">{metric.label}</dt>
              <dd className={`font-display text-6xl font-bold sm:text-7xl ${metric.color}`}>
                <CountUp value={metric.value} format={metric.format} duration={1800} />
              </dd>
            </Reveal>
          ))}
        </dl>

        <p className="mx-auto mt-10 max-w-3xl text-center text-sm leading-relaxed text-white">
          <strong>About this concept:</strong> Marlowby is a business concept created for a web design competition. The
          founding story, maker payment terms and 5% give-back describe how the business is designed to work, not real
          results. The businesses shown in each box are real, but they aren’t affiliated with Marlowby.
        </p>
      </div>
    </section>
  );
}
