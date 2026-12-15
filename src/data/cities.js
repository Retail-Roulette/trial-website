/**
 * Mock data for each city box. The businesses and people are illustrative,
 * written to show how real Marlowby partners would be presented.
 *
 * Shape of a city:
 *   id, name, state, theme, releaseMonth, status ('past' | 'current' | 'upcoming'),
 *   blurb, skyline (which <CityArt> drawing to use), palette (illustration colors),
 *   items[] (5 products), experience (cultural highlight), playlist
 *
 * Shape of an item:
 *   name, maker, value (retail USD), category ('food' | 'art' | 'wellness'), icon, note
 */
export const cities = [
  {
    id: 'asheville',
    name: 'Asheville',
    state: 'NC',
    theme: 'Blue Ridge Harvest',
    releaseMonth: 'November 2026',
    status: 'past',
    blurb:
      'Mountain honey, river-forged metalwork and the string-band music you hear on porches all over the Blue Ridge.',
    skyline: 'mountains',
    palette: {
      skyTop: '#E8A87C',
      skyBottom: '#F6E3CC',
      sun: '#FCEBD2',
      far: '#8C9C86',
      near: '#3E5A4C',
      accent: '#B84A24',
      building: '#3E5A4C',
    },
    items: [
      {
        name: 'Sourwood Honey, 9 oz',
        maker: 'Pisgah Hollow Apiary',
        value: 18,
        category: 'food',
        icon: 'honey',
        note: 'Raw and unfiltered, harvested from sourwood blooms each July.',
      },
      {
        name: 'Hand-Forged Bottle Opener',
        maker: 'French Broad Forge',
        value: 34,
        category: 'art',
        icon: 'metal',
        note: 'Hammered from reclaimed railroad spikes in a riverside shop.',
      },
      {
        name: 'Smoked Pepper Hot Sauce',
        maker: 'River Arts Pepper Co.',
        value: 11,
        category: 'food',
        icon: 'food',
        note: 'Fermented for 60 days with Carolina-grown peppers.',
      },
      {
        name: 'Mountain Mint Tea Blend',
        maker: 'Laurel Cove Herbals',
        value: 16,
        category: 'wellness',
        icon: 'botanical',
        note: 'Wild-crafted mint, lemon balm and tulsi for slow evenings.',
      },
      {
        name: 'Woven Cotton Tea Towel',
        maker: 'Mountain Loom Collective',
        value: 24,
        category: 'art',
        icon: 'textile',
        note: 'Loomed by a cooperative of five local weavers.',
      },
    ],
    experience: {
      kind: 'Listening Guide',
      icon: 'music',
      title: 'Front Porch Sessions',
      description:
        'A printed primer on Appalachian string-band music, with notes from a local fiddler and a map of the best weekly jam nights.',
      highlights: ['5 venues with open jams', 'History of the clawhammer banjo', 'A beginner fiddle tune, tabbed out'],
    },
    playlist: { title: 'Front Porch Sessions', tracks: 16 },
  },
  {
    id: 'portland',
    name: 'Portland',
    state: 'OR',
    theme: 'Rain, Roast & Rose',
    releaseMonth: 'December 2026',
    status: 'current',
    blurb:
      'Bridges, bookstalls and serious coffee. This box celebrates the makers who keep Portland weird, cozy and caffeinated.',
    skyline: 'bridges',
    palette: {
      skyTop: '#9FB6C2',
      skyBottom: '#EDE3D4',
      sun: '#F7EBD0',
      far: '#7E979A',
      near: '#2D4A4C',
      accent: '#B84A24',
      building: '#2D4A4C',
    },
    items: [
      {
        name: 'Single-Origin Coffee, 12 oz',
        maker: 'Ferncliff Roasting Co.',
        value: 22,
        category: 'food',
        icon: 'coffee',
        note: 'Washed Ethiopian beans roasted in 15-pound batches.',
      },
      {
        name: 'Stoneware Pour-Over Mug',
        maker: 'Willamette Clay Studio',
        value: 38,
        category: 'art',
        icon: 'craft',
        note: 'Wheel-thrown with a speckled glaze inspired by river stones.',
      },
      {
        name: 'Marionberry Preserves',
        maker: 'Sellwood Pantry',
        value: 12,
        category: 'food',
        icon: 'food',
        note: 'Oregon berries and cane sugar, nothing else.',
      },
      {
        name: 'Letterpress Transit-Map Print',
        maker: 'Burnside Press',
        value: 28,
        category: 'art',
        icon: 'print',
        note: 'An 11×14 print of the city’s streetcar lines.',
      },
      {
        name: 'Cedar & Moss Soy Candle',
        maker: 'Forest Park Candle Works',
        value: 26,
        category: 'wellness',
        icon: 'candle',
        note: 'A calming forest scent poured in reusable amber glass.',
      },
    ],
    experience: {
      kind: 'Walking Tour',
      icon: 'walk',
      title: 'Bridges & Bookstalls Loop',
      description:
        'A fold-out illustrated neighborhood guide for a 3-mile walk across the river, with stops chosen by the makers in this box.',
      highlights: ['4 river crossings', '6 indie bookshops & record stores', '3 food-cart pods worth the detour'],
    },
    playlist: { title: 'Rain on Burnside', tracks: 14 },
  },
  {
    id: 'santa-fe',
    name: 'Santa Fe',
    state: 'NM',
    theme: 'High Desert Light',
    releaseMonth: 'January 2027',
    status: 'upcoming',
    blurb:
      'Red chile, piñon smoke and adobe glowing at golden hour. A box inspired by the oldest capital city in the U.S.',
    skyline: 'mesa',
    palette: {
      skyTop: '#D9774B',
      skyBottom: '#F3C99A',
      sun: '#FFF1D6',
      far: '#B4613C',
      near: '#7A4128',
      accent: '#234B3E',
      building: '#D49A6A',
    },
    items: [
      {
        name: 'Stone-Ground Red Chile',
        maker: 'Acequia Spice House',
        value: 14,
        category: 'food',
        icon: 'food',
        note: 'Sun-dried northern New Mexico chiles, ground in small lots.',
      },
      {
        name: 'Hand-Glazed Terracotta Bowl',
        maker: 'Arroyo Kiln Studio',
        value: 42,
        category: 'art',
        icon: 'craft',
        note: 'Fired with local clay, so every bowl is one of a kind.',
      },
      {
        name: 'Piñon Roast Coffee, 10 oz',
        maker: 'Sangre Roasters',
        value: 19,
        category: 'food',
        icon: 'coffee',
        note: 'Medium roast blended with roasted piñon nuts.',
      },
      {
        name: 'Juniper & Sage Bath Soak',
        maker: 'Mesa Botánica',
        value: 21,
        category: 'wellness',
        icon: 'bath',
        note: 'Mineral salts with hand-harvested high-desert botanicals.',
      },
      {
        name: 'Linocut Adobe Skyline Print',
        maker: 'Plaza Ink Studio',
        value: 30,
        category: 'art',
        icon: 'print',
        note: 'Hand-pulled two-color print, signed and numbered.',
      },
    ],
    experience: {
      kind: 'Recipe Card',
      icon: 'recipe',
      title: 'Green Chile Stew, the Family Way',
      description:
        'A recipe card from a third-generation Santa Fe cook for a winter pot of stew, seasoned with the red chile in this box.',
      highlights: ['Serves 6, ready in 90 minutes', 'Tips for roasting chiles at home', 'A local bakery’s tortilla pairing'],
    },
    playlist: { title: 'Golden Hour on the Plaza', tracks: 12 },
  },
  {
    id: 'charleston',
    name: 'Charleston',
    state: 'SC',
    theme: 'Lowcountry Table',
    releaseMonth: 'February 2027',
    status: 'upcoming',
    blurb:
      'Pastel row houses, sweetgrass baskets and a kitchen culture shaped by Gullah Geechee tradition and the tides.',
    skyline: 'harbor',
    palette: {
      skyTop: '#A9CBC8',
      skyBottom: '#F4EEE5',
      sun: '#FFF6E5',
      far: '#7FA9A6',
      near: '#234B3E',
      accent: '#B84A24',
      building: '#234B3E',
    },
    items: [
      {
        name: 'Heirloom Stone-Ground Grits',
        maker: 'Edisto Mill Co.',
        value: 13,
        category: 'food',
        icon: 'grain',
        note: 'Milled from heirloom white corn on a 1940s stone mill.',
      },
      {
        name: 'Sweetgrass Coaster Set (4)',
        maker: 'Rainey Family Weavers',
        value: 36,
        category: 'art',
        icon: 'textile',
        note: 'Hand-coiled by a third-generation Gullah Geechee basket maker.',
      },
      {
        name: 'Benne Seed Wafers',
        maker: 'Battery Street Bakehouse',
        value: 12,
        category: 'food',
        icon: 'food',
        note: 'Thin, toasty sesame cookies baked from a Lowcountry recipe.',
      },
      {
        name: 'Indigo-Dyed Linen Napkins (2)',
        maker: 'Cooper River Indigo',
        value: 32,
        category: 'art',
        icon: 'textile',
        note: 'Naturally dyed with indigo grown just outside the city.',
      },
      {
        name: 'Magnolia & Sea Salt Hand Balm',
        maker: 'Tidewater Apothecary',
        value: 18,
        category: 'wellness',
        icon: 'bath',
        note: 'Shea butter balm scented with Southern magnolia blossom.',
      },
    ],
    experience: {
      kind: 'Walking Tour',
      icon: 'walk',
      title: 'Rainbow Row & Hidden Gardens',
      description:
        'An illustrated walking map through the historic district, with garden gates, a sweetgrass market stall and the best shrimp & grits in town.',
      highlights: ['2-mile route along the Battery', '5 hidden garden alleys', 'Where to meet sweetgrass artisans'],
    },
    playlist: { title: 'Lowcountry Low Tide', tracks: 15 },
  },
];

/** The box shipping right now, shown in the hero spotlight card. */
export const featuredCity = cities.find((city) => city.status === 'current') ?? cities[0];

/** Adds up the estimated retail value of every item in a box. */
export function boxValue(city) {
  return city.items.reduce((total, item) => total + item.value, 0);
}
