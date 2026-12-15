import { billingCycles, plans } from '../data/plans.js';

/** Rounds to whole cents so we never display values like $35.099999. */
const toCents = (amount) => Math.round(amount * 100) / 100;

export function getPlan(id) {
  return plans.find((plan) => plan.id === id) ?? plans[0];
}

export function getCycle(id) {
  return billingCycles.find((cycle) => cycle.id === id) ?? billingCycles[0];
}

/**
 * Calculates the full price breakdown for a plan + billing cycle.
 * One-time plans (The Weekender) ignore the cycle and are always one box.
 *
 * Example: Explorer ($39) prepaid for 3 months at 10% off
 *   subtotal = 39 × 3 = $117.00, savings = $11.70, total = $105.30, perBox = $35.10
 *
 * @returns {{ plan, cycle, boxes, perBox, subtotal, savings, shipping, total }}
 */
export function getQuote(planId, cycleId) {
  const plan = getPlan(planId);
  const cycle = plan.recurring ? getCycle(cycleId) : getCycle('monthly');

  const boxes = cycle.months;
  const subtotal = toCents(plan.basePrice * boxes);
  const savings = toCents(subtotal * cycle.discount);
  const discounted = toCents(subtotal - savings);

  return {
    plan,
    cycle,
    boxes,
    perBox: toCents(discounted / boxes),
    subtotal,
    savings,
    shipping: plan.shipping,
    total: toCents(discounted + plan.shipping),
  };
}

/** Formats a number as US dollars, hiding cents on whole amounts ($39 vs. $35.10). */
export function formatPrice(amount) {
  const hasCents = amount % 1 !== 0;
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
    minimumFractionDigits: hasCents ? 2 : 0,
    maximumFractionDigits: 2,
  }).format(amount);
}
