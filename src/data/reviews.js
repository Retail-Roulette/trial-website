/**
 * Real 5-star Google reviews for independent businesses featured in Marlowby city boxes.
 * Quotes were copied by hand from each business's Google Maps listing (cite Google Maps in Works Cited).
 * `cityId` links each business to its city in citiesData.js.
 */
const googleMapsLink = (query) => `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(query)}`;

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
    website: 'https://anansiafricandrums.com/',
    mapsUrl: googleMapsLink('Anansi Beat, 3409 SE Belmont St, Portland, OR'),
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
    website: 'https://www.fujiyahawaii.com/',
    mapsUrl: googleMapsLink("Fujiya Hawai'i, 930 Hau'oli St, Honolulu, HI"),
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
    website: 'https://www.aloythai.com/thai-eatery/',
    mapsUrl: googleMapsLink('Aloy Thai Eatery, 211 E 7th Ave, Denver, CO'),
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
    website: 'https://aladdinshouston.com/',
    mapsUrl: googleMapsLink('Aladdin Mediterranean Cuisine, 912 Westheimer Rd, Houston, TX'),
  },
];
