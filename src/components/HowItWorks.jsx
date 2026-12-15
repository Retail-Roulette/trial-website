import { CalendarCheck, MapPinned, PackageOpen } from 'lucide-react';
import { SectionHeading } from './ui/SectionHeading.jsx';

const STEPS = [
  {
    icon: CalendarCheck,
    title: 'Pick Your Plan',
    description:
      'Choose a single gift box, a monthly subscription, or prepay for 3 or 6 months and save up to 15%.',
  },
  {
    icon: MapPinned,
    title: 'We Curate a U.S. City',
    description:
      'Our team partners directly with independent makers, roasters and artists in one spotlight city and pays them fairly for every piece.',
  },
  {
    icon: PackageOpen,
    title: 'Unbox & Experience',
    description:
      'Receive 5–7 full-size local goods plus a printed neighborhood guide and a curated city playlist. It’s a city trip without the airfare.',
  },
];

/**
 * Custom SVG step badge shaped like a scalloped postage stamp, with the step number inside.
 * Decorative only: the "Step 1" text for screen readers lives in the heading.
 */
function StepBadge({ number }) {
  // Build a scalloped circle: 16 small bumps around the edge.
  const bumps = 16;
  const points = Array.from({ length: bumps * 2 }, (_, i) => {
    const angle = (Math.PI * i) / bumps;
    const radius = i % 2 === 0 ? 30 : 27;
    return `${32 + radius * Math.cos(angle)},${32 + radius * Math.sin(angle)}`;
  }).join(' ');

  return (
    <svg viewBox="0 0 64 64" width="64" height="64" className="h-16 w-16" aria-hidden="true" focusable="false">
      <polygon points={points} fill="#234B3E" />
      <circle cx="32" cy="32" r="21" fill="none" stroke="#FAF8F5" strokeWidth="1.5" strokeDasharray="3 3" />
      <text
        x="32"
        y="33"
        textAnchor="middle"
        dominantBaseline="middle"
        fill="#FAF8F5"
        fontFamily="Fraunces, Georgia, serif"
        fontSize="24"
        fontWeight="600"
      >
        {number}
      </text>
    </svg>
  );
}

export function HowItWorks() {
  return (
    <section id="how-it-works" aria-labelledby="how-heading" className="bg-sand py-20 sm:py-28">
      <div className="mx-auto max-w-7xl px-4 sm:px-8">
        <SectionHeading
          id="how-heading"
          eyebrow="How It Works"
          title="Three steps to a new city"
          description="No passport required. Just open the box and meet the people who make a place feel like home."
        />

        <ol className="mt-14 grid gap-6 md:grid-cols-3">
          {STEPS.map((step, index) => (
            <li key={step.title} className="relative flex flex-col items-center rounded-3xl bg-cream p-8 text-center shadow-sm">
              <div className="relative">
                <StepBadge number={index + 1} />
                <span className="absolute -right-3 -bottom-2 grid h-9 w-9 place-items-center rounded-xl bg-white text-terracotta-dark shadow-md">
                  <step.icon className="h-5 w-5" aria-hidden="true" />
                </span>
              </div>
              <h3 className="mt-6 font-serif text-2xl font-semibold text-ink">
                <span className="sr-only">Step {index + 1}: </span>
                {step.title}
              </h3>
              <p className="mt-3 leading-relaxed text-ink-soft">{step.description}</p>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
