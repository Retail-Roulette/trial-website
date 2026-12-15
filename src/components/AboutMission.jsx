import { HeartHandshake, Leaf, Store } from 'lucide-react';
import { SectionHeading } from './ui/SectionHeading.jsx';

const PILLARS = [
  {
    icon: Store,
    title: 'Keep Dollars on Main Street',
    description:
      'We only partner with independent, locally owned businesses: no chains and no white-label goods. Makers set their own wholesale price, and we pay them within 15 days.',
  },
  {
    icon: Leaf,
    title: 'Ethical, Small-Batch Sourcing',
    description:
      'Every product is made in the city we feature, in small batches, with local ingredients and materials wherever possible. Boxes ship in recyclable, plastic-free packaging.',
  },
  {
    icon: HeartHandshake,
    title: '5% Back to Neighborhoods',
    description:
      'Five percent of every box funds neighborhood arts programs and micro-grants for first-time small-business owners in that month’s city.',
  },
];

const METRICS = [
  { value: '120+', label: 'Small Businesses Partnered' },
  { value: '24', label: 'U.S. Cities Explored' },
  { value: '$45K+', label: 'Reinvested in Local Communities' },
];

export function AboutMission() {
  return (
    <section id="mission" aria-labelledby="mission-heading" className="on-dark relative overflow-hidden bg-ink py-20 text-cream sm:py-28">
      <div className="pointer-events-none absolute -top-40 right-0 h-96 w-96 rounded-full bg-terracotta/20 blur-3xl" aria-hidden="true" />

      <div className="relative mx-auto max-w-7xl px-4 sm:px-8">
        <div className="grid gap-10 lg:grid-cols-2 lg:gap-20">
          <SectionHeading
            id="mission-heading"
            align="left"
            inverted
            eyebrow="Our Mission"
            title={
              <>
                Small businesses make a city <em className="font-medium text-terracotta-light">feel like home</em>
              </>
            }
          />
          <div className="space-y-5 text-lg leading-relaxed text-cream/85">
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
          </div>
        </div>

        <ul className="mt-14 grid gap-6 md:grid-cols-3">
          {PILLARS.map((pillar) => (
            <li key={pillar.title} className="rounded-3xl border border-cream/15 bg-cream/5 p-7">
              <span className="grid h-12 w-12 place-items-center rounded-2xl bg-terracotta text-white">
                <pillar.icon className="h-6 w-6" aria-hidden="true" />
              </span>
              <h3 className="mt-5 font-serif text-2xl font-semibold">{pillar.title}</h3>
              <p className="mt-3 leading-relaxed text-cream/80">{pillar.description}</p>
            </li>
          ))}
        </ul>

        {/* Impact metrics. A description list pairs each number with its label for screen readers. */}
        <dl className="mt-14 grid gap-px overflow-hidden rounded-3xl bg-cream/15 sm:grid-cols-3">
          {METRICS.map((metric) => (
            <div key={metric.label} className="flex flex-col-reverse bg-sage px-6 py-10 text-center">
              <dt className="mt-2 text-sm font-semibold tracking-wide text-cream/90 uppercase">{metric.label}</dt>
              <dd className="font-serif text-5xl font-semibold text-cream sm:text-6xl">{metric.value}</dd>
            </div>
          ))}
        </dl>
      </div>
    </section>
  );
}
