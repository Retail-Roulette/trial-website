import { CalendarCheck, MapPinned, PackageOpen } from 'lucide-react';
import { Marker } from './ui/Marker.jsx';
import { Reveal } from './ui/Reveal.jsx';
import { ScrollDraw } from './ui/ScrollDraw.jsx';
import { SectionHeading } from './ui/SectionHeading.jsx';
import { Shape } from './ui/Shapes.jsx';

const STEPS = [
  {
    icon: CalendarCheck,
    title: 'Pick Your Plan',
    description: 'Choose a single gift box, a monthly subscription, or prepay for 3 or 6 months and save up to 15%.',
    badge: '#CF2A2A',
  },
  {
    icon: MapPinned,
    title: 'We Curate a U.S. City',
    description:
      'Each box spotlights independent makers, roasters and artists from one city. In the Marlowby business concept, makers would be partners paid fairly for every piece.',
    badge: '#0F7A43',
  },
  {
    icon: PackageOpen,
    title: 'Unbox & Experience',
    description:
      'Receive 5–7 full-size local goods plus a printed neighborhood guide and a curated city playlist. It’s a city trip without the airfare.',
    badge: '#1C1917',
  },
];

/**
 * Custom SVG step badge shaped like a scalloped postage stamp, with the step number inside.
 * Decorative only: the "Step 1" text for screen readers lives in the heading.
 */
function StepBadge({ number, color }) {
  // Build a scalloped circle: 16 small bumps around the edge.
  const bumps = 16;
  const points = Array.from({ length: bumps * 2 }, (_, i) => {
    const angle = (Math.PI * i) / bumps;
    const radius = i % 2 === 0 ? 30 : 27;
    return `${32 + radius * Math.cos(angle)},${32 + radius * Math.sin(angle)}`;
  }).join(' ');

  return (
    <svg viewBox="0 0 64 64" width="72" height="72" className="h-18 w-18" aria-hidden="true" focusable="false">
      <polygon points={points} fill={color} />
      <circle cx="32" cy="32" r="21" fill="none" stroke="#FFFFFF" strokeWidth="1.5" strokeDasharray="3 3" />
      <text
        x="32"
        y="34"
        textAnchor="middle"
        dominantBaseline="middle"
        fill="#FFFFFF"
        fontFamily="Fredoka, ui-rounded, system-ui, sans-serif"
        fontSize="26"
        fontWeight="700"
      >
        {number}
      </text>
    </svg>
  );
}

/** Curvy connector arrows between the step cards. They draw themselves as you scroll. */
function StepArrow() {
  return (
    <>
      {/* Desktop: a thick arrow that starts inside this card, crosses the 80px gap and lands inside the next card */}
      <ScrollDraw
        viewBox="0 0 128 64"
        className="absolute top-16 -right-[6.75rem] hidden h-16 w-32 text-ink md:block"
        strokeWidth={6}
        d="M6 46 C 34 4, 86 2, 118 34"
        head="M100 34 L119 36 L115 17"
      />
      {/* Mobile: the same idea pointing down, from this card's bottom into the top of the next card */}
      <ScrollDraw
        viewBox="0 0 64 112"
        className="absolute -bottom-[5.75rem] left-[30%] h-28 w-16 text-ink md:hidden"
        strokeWidth={6}
        d="M18 6 C 54 34, 50 74, 30 104"
        head="M22 88 L29 106 L46 96"
      />
    </>
  );
}

/** Earlier cards sit above later ones, so each arrow stays visible where it overlaps the next card. */
const STACKING = ['z-30', 'z-20', 'z-10'];

export function HowItWorks() {
  return (
    <section id="how-it-works" aria-labelledby="how-heading" className="bg-dots relative overflow-hidden bg-sunny py-20 sm:py-28">
      <Shape type="ring" drift className="absolute -top-10 -left-10 h-40 w-40 text-white/60" />
      <Shape type="triangle" drift delay={1.2} className="absolute right-6 bottom-10 h-16 w-16 rotate-12 text-tomato/85" />

      <div className="relative mx-auto max-w-7xl px-4 sm:px-8">
        <SectionHeading
          id="how-heading"
          tone="white"
          eyebrow="How It Works"
          title={
            <>
              Three steps to a <Marker color="white">new city</Marker>
            </>
          }
          description="No passport required. Just open the box and meet the people who make a place feel like home."
        />

        <ol className="mt-16 grid gap-16 md:grid-cols-3 md:gap-20">
          {STEPS.map((step, index) => (
            <Reveal
              as="li"
              key={step.title}
              delay={index * 120}
              className={`relative flex flex-col items-center rounded-[2rem] bg-white p-8 text-center shadow-[0_8px_0_0_rgb(28_25_23_/_0.12)] ${STACKING[index]}`}
            >
              <div className="relative transition duration-500 hover:-rotate-6">
                <StepBadge number={index + 1} color={step.badge} />
                <span className="absolute -right-3 -bottom-2 grid h-10 w-10 place-items-center rounded-xl bg-sunny text-ink shadow-md">
                  <step.icon className="h-5 w-5" aria-hidden="true" />
                </span>
              </div>
              <h3 className="mt-6 font-display text-2xl font-bold text-ink">
                <span className="sr-only">Step {index + 1}: </span>
                {step.title}
              </h3>
              <p className="mt-3 leading-relaxed text-ink-soft">{step.description}</p>
              {index < STEPS.length - 1 && <StepArrow />}
            </Reveal>
          ))}
        </ol>
      </div>
    </section>
  );
}
