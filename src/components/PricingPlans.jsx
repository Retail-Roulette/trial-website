import { useState } from 'react';
import { Check, Gift, Sparkles } from 'lucide-react';
import { billingCycles, plans } from '../data/plans.js';
import { formatPrice, getQuote } from '../lib/pricing.js';
import { CountUp } from './ui/CountUp.jsx';
import { Marker } from './ui/Marker.jsx';
import { Reveal } from './ui/Reveal.jsx';
import { SectionHeading } from './ui/SectionHeading.jsx';
import { Shape } from './ui/Shapes.jsx';

/** Color for the tab along the top of each non-featured card. */
const PLAN_TABS = { weekender: 'bg-sunny', collector: 'bg-leaf' };

/**
 * Pricing tiers with a billing-cycle toggle. Prices recalculate instantly through getQuote(),
 * and the numbers roll smoothly from the old price to the new one.
 * @param {{ onSelectPlan: (planId: string, cycleId: string) => void }} props
 */
export function PricingPlans({ onSelectPlan }) {
  const [cycleId, setCycleId] = useState('monthly');

  return (
    <section id="pricing" aria-labelledby="pricing-heading" className="relative overflow-hidden bg-cream py-20 sm:py-28">
      <Shape type="plus" drift className="absolute top-24 left-[8%] hidden h-8 w-8 text-leaf md:block" />
      <Shape type="star" drift delay={1.4} className="absolute top-40 right-[9%] hidden h-9 w-9 text-sunny md:block" />

      <div className="relative mx-auto max-w-7xl px-4 sm:px-8">
        <SectionHeading
          id="pricing-heading"
          tone="leaf"
          eyebrow="Pricing"
          title={
            <>
              Choose how you <Marker>explore</Marker>
            </>
          }
          description="Every box is worth more than you pay. Prepay for 3 or 6 months and save even more."
        />

        {/* Billing toggle: pressing a button updates every price on the page. */}
        <Reveal className="mt-10 flex justify-center">
          <div role="group" aria-label="Billing cycle" className="inline-flex flex-wrap justify-center gap-1 rounded-3xl bg-sand p-1.5 sm:rounded-full">
            {billingCycles.map((cycle) => {
              const selected = cycle.id === cycleId;
              return (
                <button
                  key={cycle.id}
                  type="button"
                  aria-pressed={selected}
                  onClick={() => setCycleId(cycle.id)}
                  className={`flex items-center gap-2 rounded-full px-4 py-2.5 text-sm font-bold transition duration-300 sm:px-5 ${
                    selected ? 'bg-ink text-white shadow-md' : 'text-ink-soft hover:bg-white hover:text-ink'
                  }`}
                >
                  {cycle.label}
                  {cycle.discount > 0 && (
                    <span className={`rounded-full px-2 py-0.5 text-xs font-extrabold ${selected ? 'bg-sunny text-ink' : 'bg-leaf-light text-leaf-dark'}`}>
                      Save {Math.round(cycle.discount * 100)}%
                    </span>
                  )}
                </button>
              );
            })}
          </div>
        </Reveal>

        {/* Plan cards */}
        <div className="mt-14 grid items-stretch gap-6 lg:grid-cols-3">
          {plans.map((plan, index) => {
            const quote = getQuote(plan.id, cycleId);
            const featured = Boolean(plan.popular);
            const headingId = `plan-${plan.id}`;

            return (
              <Reveal
                as="article"
                key={plan.id}
                delay={index * 110}
                aria-labelledby={headingId}
                className={`card-lift relative flex flex-col rounded-[2rem] p-7 sm:p-8 ${
                  featured
                    ? 'on-dark bg-dots-light bg-tomato text-white shadow-2xl shadow-tomato/30 lg:-my-5 lg:py-12'
                    : 'overflow-hidden border-2 border-sand-dark bg-white text-ink'
                }`}
              >
                {!featured && <span className={`absolute inset-x-0 top-0 h-2.5 ${PLAN_TABS[plan.id]}`} aria-hidden="true" />}
                {featured && (
                  <p className="absolute -top-4 left-1/2 inline-flex -translate-x-1/2 -rotate-2 items-center gap-1.5 whitespace-nowrap rounded-full bg-sunny px-4 py-1.5 text-xs font-extrabold tracking-wide text-ink uppercase shadow-md">
                    <Sparkles className="h-3.5 w-3.5" aria-hidden="true" /> Most Popular
                  </p>
                )}

                <p className={`text-xs font-extrabold tracking-[0.16em] uppercase ${featured ? 'text-white' : 'text-tomato-dark'}`}>
                  {plan.label}
                </p>
                <h3 id={headingId} className="mt-2 font-display text-3xl font-bold">
                  {plan.name}
                </h3>
                <p className={`mt-2 text-sm leading-relaxed ${featured ? 'text-white' : 'text-ink-soft'}`}>{plan.tagline}</p>

                {/* Price block. aria-live announces the new price when the billing cycle changes. */}
                <div className="mt-6" aria-live="polite">
                  <p className="flex flex-wrap items-baseline gap-x-2">
                    {quote.savings > 0 && (
                      <s className={`text-lg ${featured ? 'text-white' : 'text-ink-soft'}`}>
                        <span className="sr-only">Regular price </span>
                        {formatPrice(plan.basePrice)}
                      </s>
                    )}
                    <CountUp value={quote.perBox} format={formatPrice} duration={700} className="font-display text-6xl font-bold" />
                    <span className={`font-semibold ${featured ? 'text-white' : 'text-ink-soft'}`}>
                      {plan.recurring ? 'per box' : 'one-time'}
                    </span>
                  </p>
                  <p className={`mt-2 min-h-10 text-sm ${featured ? 'text-white' : 'text-ink-soft'}`}>
                    {!plan.recurring ? (
                      <span className="inline-flex items-center gap-1.5">
                        <Gift className="h-4 w-4 shrink-0" aria-hidden="true" /> No subscription. Ships any city box you choose.
                      </span>
                    ) : quote.boxes === 1 ? (
                      'Billed monthly. Skip or cancel anytime.'
                    ) : (
                      <>
                        Billed {formatPrice(quote.total)} every {quote.cycle.shortLabel}.{' '}
                        <strong
                          className={
                            featured ? 'text-white underline decoration-sunny decoration-[3px] underline-offset-4' : 'text-leaf-dark'
                          }
                        >
                          You save {formatPrice(quote.savings)}.
                        </strong>
                      </>
                    )}
                  </p>
                </div>

                <ul className="mt-6 flex-1 space-y-3" aria-label={`${plan.name} includes`}>
                  {plan.features.map((feature) => (
                    <li key={feature} className="flex items-start gap-3 text-sm">
                      <span
                        className={`mt-0.5 grid h-5 w-5 shrink-0 place-items-center rounded-full ${
                          featured ? 'bg-white text-tomato' : 'bg-leaf-light text-leaf-dark'
                        }`}
                      >
                        <Check className="h-3 w-3" strokeWidth={3} aria-hidden="true" />
                      </span>
                      <span className={featured ? 'font-medium text-white' : 'text-ink'}>{feature}</span>
                    </li>
                  ))}
                </ul>

                <button
                  type="button"
                  onClick={() => onSelectPlan(plan.id, cycleId)}
                  className={`btn-toy mt-8 w-full rounded-full px-6 py-4 text-lg font-bold ${
                    featured ? 'bg-sunny text-ink hover:bg-white' : 'bg-ink text-white hover:bg-leaf'
                  }`}
                >
                  Select Plan<span className="sr-only">: {plan.name}</span>
                </button>
              </Reveal>
            );
          })}
        </div>

        <p className="mt-12 text-center text-sm text-ink-soft">
          Every plan includes a printed neighborhood guide. Prepaid discounts apply to subscription plans.
        </p>
      </div>
    </section>
  );
}
