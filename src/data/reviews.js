/**
 * Full 5-star customer reviews from Yelp for independent businesses featured in Marlowby city boxes.
 * Quotes are copied word for word, and each card credits the reviewer (as their name appears on Yelp),
 * the review date and Yelp as the source. Cite Yelp in Works Cited.
 * `cityId` links each business to its city in citiesData.js.
 */
const yelpLink = (business, location) =>
  `https://www.yelp.com/search?find_desc=${encodeURIComponent(business)}&find_loc=${encodeURIComponent(location)}`;

export const reviews = [
  {
    id: 'anansi-beat',
    business: 'Anansi Beat',
    cityId: 'portland-or',
    location: 'Portland, OR',
    type: 'African drums & goods',
    rating: 5,
    quote:
      'The service was great! The owner is very friendly and attentive. I got a great deal on three beautiful outfits! Definitely recommend checking this shop out. It is unique and fun to look around.',
    reviewer: 'Bell J.',
    reviewerLocation: 'Portland, OR',
    date: 'July 27, 2024',
    website: 'https://anansiafricandrums.com/',
    sourceUrl: yelpLink('Anansi Beat', 'Portland, OR'),
  },
  {
    id: 'fujiya-hawaii',
    business: 'Fujiya Hawaiʻi',
    cityId: 'honolulu',
    location: 'Honolulu, HI',
    type: 'Mochi & Japanese sweets',
    rating: 5,
    quote:
      'I love this place so much. The quality of the mochi is excellent and soft and fresh. I especially love the jumbo strawberry. The last time I had mochi delicious was in Japan. I wish they shipped in the US because I would send this to all my family and friends.',
    reviewer: 'Marlee B.',
    reviewerLocation: 'Oakley, CA',
    date: 'December 10, 2026',
    website: 'https://www.fujiyahawaii.com/',
    sourceUrl: yelpLink('Fujiya Hawaii', 'Honolulu, HI'),
  },
  {
    id: 'aloy-thai',
    business: 'Aloy Thai Eatery',
    cityId: 'denver',
    location: 'Capitol Hill, Denver, CO',
    type: 'Thai restaurant',
    rating: 5,
    quote:
      'Go to place for takeout or dine in!! Panang curry, krapow basil, tom yum and pineapple fried rice to name a few favorites.',
    reviewer: 'Emma H.',
    reviewerLocation: 'Highlands Ranch, CO',
    date: 'November 23, 2026',
    website: 'https://www.aloythai.com/thai-eatery/',
    sourceUrl: yelpLink('Aloy Thai Eatery', 'Denver, CO'),
  },
  {
    id: 'aladdin',
    business: 'Aladdin Mediterranean Cuisine',
    cityId: 'houston',
    location: 'Houston, TX',
    type: 'Mediterranean restaurant',
    rating: 5,
    quote:
      'Consistent, fresh, flavorful food, generous portions and a very friendly staff. Aladdin is always the right choice.',
    reviewer: 'Doug W.',
    reviewerLocation: 'Houston, TX',
    date: 'November 16, 2026',
    website: 'https://aladdinshouston.com/',
    sourceUrl: yelpLink('Aladdin Mediterranean Cuisine', 'Houston, TX'),
  },
];
