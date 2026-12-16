/**
 * The three subscription tiers. `basePrice` is the price of one box before any prepaid discount.
 * `recurring: false` means a one-time purchase, so billing cycles don't apply.
 */
export const plans = [
  {
    id: 'weekender',
    name: 'The Weekender',
    label: 'Single Box / Gift',
    tagline: 'One box, no commitment. Perfect for gifting or a first taste.',
    basePrice: 52,
    recurring: false,
    shipping: 6.95,
    features: [
      'Any city box you choose, shipped once',
      '5 full-size local goods',
      'Printed neighborhood guide',
      'Free handwritten gift note',
      '$6.95 flat-rate shipping',
    ],
  },
  {
    id: 'explorer',
    name: 'The Explorer',
    label: 'Monthly Subscription',
    tagline: 'A new U.S. city at your door every month.',
    basePrice: 39,
    recurring: true,
    shipping: 0,
    popular: true,
    features: [
      'A new city box every month: pick it or let us surprise you',
      '5–7 full-size local goods',
      'Neighborhood guide + city playlist',
      'Free shipping, always',
      'Member perk: 10% off at featured shops',
      'Skip or cancel anytime',
    ],
  },
  {
    id: 'collector',
    name: 'The Collector',
    label: 'Premium Monthly',
    tagline: 'For superfans who want the full city experience.',
    basePrice: 64,
    recurring: true,
    shipping: 0,
    features: [
      'Everything in The Explorer',
      '1 bonus large-format artisan item',
      'Early access to city reveals',
      'Live online sessions with makers',
      'Free priority shipping',
    ],
  },
];

/** Billing options. The discount (0.1 = 10% off) applies to recurring plans only. */
export const billingCycles = [
  { id: 'monthly', label: 'Monthly', shortLabel: 'month', months: 1, discount: 0 },
  { id: 'prepaid3', label: 'Prepaid 3-Month', shortLabel: '3 months', months: 3, discount: 0.1 },
  { id: 'prepaid6', label: 'Prepaid 6-Month', shortLabel: '6 months', months: 6, discount: 0.15 },
];
