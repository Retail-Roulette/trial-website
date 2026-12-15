import { useState } from 'react';
import { Check, Gift, Sparkles } from 'lucide-react';
import { billingCycles, plans } from '../data/plans.js';
import { formatPrice, getQuote } from '../lib/pricing.js';
import { SectionHeading } from './ui/SectionHeading.jsx';

/**
 * Pricing tiers with a billing-cycle toggle. Prices recalculate instantly through getQuote().
 * @param {{ onSelectPlan: (planId: string, cycleId: string) => void }} props
 */
export function PricingPlans({ onSelectPlan }) {
  const [cycleId, setCycleId] = useState('monthly');

  return (
    <section id="pricing" aria-labelledby="pricing-heading" className="py-20 sm:py-28">
      <div className="mx-auto max-w-7xl px-4 sm:px-8">
        <SectionHeading
          id="pricing-heading"
          eyebrow="Pricing"
          title="Choose how you explore"
          description="Every box is worth more than you pay. Prepay for 3 or 6 months and save even more."
        />

        {/* Billing toggle: pressing a button updates every price on the page. */}
        <div className="mt-10 flex justify-center">
          <div role="group" aria-label="Billing cycle" className="inline-flex flex-wrap justify-center gap-1 rounded-3xl bg-sand p-1.5 sm:rounded-full">
            {billingCycles.map((cycle) => {
              const selected = cycle.id === cycleId;
              return (
                <button
                  key={cycle.id}
                  type="button"
                  aria-pressed={selected}
                  onClick={() => setCycleId(cycle.id)}
                  className={`flex items-center gap-2 rounded-full px-4 py-2.5 text-sm font-semibold transition sm:px-5 ${
                    selected ? 'bg-ink text-cream shadow' : 'text-ink-soft hover:text-ink'
                  }`}
                >
                  {cycle.label}
                  {cycle.discount > 0 && (
                    <span
                      className={`rounded-full px-2 py-0.5 text-xs font-bold ${
                        selected ? 'bg-terracotta-light text-ink' : 'bg-sage-light text-sage'
                      }`}
                    >
                      Save {Math.round(cycle.discount * 100)}%
                    </span>
                  )}
                </button>
              );
            })}
          </div>
        </div>

        {/* Plan cards */}
        <div className="mt-14 grid items-stretch gap-6 lg:grid-cols-3">
          {plans.map((plan) => {
            const quote = getQuote(plan.id, cycleId);
            const featured = Boolean(plan.popular);
            const headingId = `plan-${plan.id}`;

            return (
              <article
                key={plan.id}
                aria-labelledby={headingId}
                className={`relative flex flex-col rounded-[2rem] p-7 sm:p-8 ${
                  featured
                    ? 'on-dark bg-ink text-cream shadow-2xl shadow-ink/25 lg:-my-4 lg:py-12'
                    : 'border border-sand-dark bg-white text-ink'
                }`}
              >
                {featured && (
                  <p className="absolute -top-3.5 left-1/2 inline-flex -translate-x-1/2 items-center gap-1.5 whitespace-nowrap rounded-full bg-sage px-4 py-1.5 text-xs font-bold tracking-wide text-cream uppercase shadow-md">
                    <Sparkles className="h-3.5 w-3.5" aria-hidden="true" /> Most Popular
                  </p>
                )}

                <p
                  className={`text-xs font-bold tracking-[0.16em] uppercase ${
                    featured ? 'text-terracotta-light' : 'text-terracotta-dark'
                  }`}
                >
                  {plan.label}
                </p>
                <h3 id={headingId} className="mt-2 font-serif text-3xl font-semibold">
                  {plan.name}
                </h3>
                <p className={`mt-2 text-sm leading-relaxed ${featured ? 'text-cream/85' : 'text-ink-soft'}`}>
                  {plan.tagline}
                </p>

                {/* Price block. aria-live announces the new price when the billing cycle changes. */}
                <div className="mt-6" aria-live="polite">
                  <p className="flex flex-wrap items-baseline gap-x-2">
                    {quote.savings > 0 && (
                      <s className={`text-lg ${featured ? 'text-cream/70' : 'text-ink-soft'}`}>
                        <span className="sr-only">Regular price </span>
                        {formatPrice(plan.basePrice)}
                      </s>
                    )}
                    <span className="font-serif text-5xl font-semibold tabular-nums">{formatPrice(quote.perBox)}</span>
                    <span className={featured ? 'text-cream/85' : 'text-ink-soft'}>
                      {plan.recurring ? 'per box' : 'one-time'}
                    </span>
                  </p>
                  <p className={`mt-2 min-h-10 text-sm ${featured ? 'text-cream/85' : 'text-ink-soft'}`}>
                    {!plan.recurring ? (
                      <span className="inline-flex items-center gap-1.5">
                        <Gift className="h-4 w-4 shrink-0" aria-hidden="true" /> No subscription. Ships the current city box.
                      </span>
                    ) : quote.boxes === 1 ? (
                      'Billed monthly. Skip or cancel anytime.'
                    ) : (
                      <>
                        Billed {formatPrice(quote.total)} every {quote.cycle.shortLabel}.{' '}
                        <strong className={featured ? 'text-terracotta-light' : 'text-sage'}>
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
                          featured ? 'bg-terracotta text-white' : 'bg-sage-light text-sage'
                        }`}
                      >
                        <Check className="h-3 w-3" strokeWidth={3} aria-hidden="true" />
                      </span>
                      <span className={featured ? 'text-cream/90' : 'text-ink'}>{feature}</span>
                    </li>
                  ))}
                </ul>

                <button
                  type="button"
                  onClick={() => onSelectPlan(plan.id, cycleId)}
                  className={`mt-8 w-full rounded-full px-6 py-4 font-semibold transition ${
                    featured ? 'bg-terracotta text-white hover:bg-terracotta-dark' : 'bg-ink text-cream hover:bg-ink/85'
                  }`}
                >
                  Select Plan<span className="sr-only">: {plan.name}</span>
                </button>
              </article>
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
