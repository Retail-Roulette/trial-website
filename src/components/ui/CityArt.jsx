import { useId } from 'react';

/**
 * A lightweight SVG "postcard" illustration of a city. There are no image files to download,
 * it scales sharply at any size, and the viewBox sets a fixed aspect ratio so the layout doesn't shift as it loads.
 * Each city picks a skyline style and color palette from its data.
 *
 * @param {{ city: object, className?: string }} props
 */
export function CityArt({ city, className = '' }) {
  // useId gives each SVG a unique gradient id. Colons are removed because they break url(#id) references.
  const gradientId = `sky-${useId().replace(/:/g, '')}`;
  const { palette } = city;

  return (
    <svg
      viewBox="0 0 400 260"
      preserveAspectRatio="xMidYMid slice"
      className={className}
      role="img"
      aria-label={ALT_TEXT[city.skyline] ? `${ALT_TEXT[city.skyline]} in ${city.name}, ${city.state}` : city.name}
      focusable="false"
    >
      <defs>
        <linearGradient id={gradientId} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor={palette.skyTop} />
          <stop offset="100%" stopColor={palette.skyBottom} />
        </linearGradient>
      </defs>
      <rect width="400" height="260" fill={`url(#${gradientId})`} />
      <circle cx="300" cy="78" r="34" fill={palette.sun} />
      {city.skyline === 'mountains' && <Mountains palette={palette} />}
      {city.skyline === 'bridges' && <Bridges palette={palette} />}
      {city.skyline === 'mesa' && <Mesa palette={palette} />}
      {city.skyline === 'harbor' && <Harbor palette={palette} />}
    </svg>
  );
}

/** Descriptive alt text for each illustration style, read aloud by screen readers. */
const ALT_TEXT = {
  mountains: 'Illustration of layered Blue Ridge mountain ridges at sunset with a winding road',
  bridges: 'Illustration of a downtown skyline, a snow-capped mountain and an arched bridge over the river',
  mesa: 'Illustration of rounded adobe buildings beneath flat-topped desert mesas at golden hour',
  harbor: 'Illustration of pastel row houses and a church steeple along the harbor',
};

/** Asheville: layered ridgelines and a dashed winding road. */
function Mountains({ palette }) {
  return (
    <g>
      <path
        d="M0 150 L50 118 L95 140 L150 98 L210 135 L260 105 L320 140 L370 115 L400 128 V260 H0Z"
        fill={palette.far}
        opacity="0.55"
      />
      <path d="M0 185 Q70 140 140 172 T280 165 T400 175 V260 H0Z" fill={palette.far} />
      <path d="M0 215 Q90 185 180 208 T400 200 V260 H0Z" fill={palette.near} />
      <path
        d="M120 260 Q150 232 200 224 T290 214"
        fill="none"
        stroke={palette.accent}
        strokeWidth="3"
        strokeDasharray="7 6"
        strokeLinecap="round"
      />
    </g>
  );
}

/** Portland: snow-capped peak, downtown towers and an arched river bridge. */
function Bridges({ palette }) {
  // [x, y, width, height] for each tower
  const towers = [
    [18, 122, 30, 100],
    [52, 100, 26, 122],
    [82, 136, 34, 86],
    [120, 92, 22, 130],
    [146, 128, 30, 94],
    [180, 112, 24, 110],
  ];
  // Cables hang from a quadratic arch whose height at position t (0..1) is y = 200 - 160·t·(1 - t).
  const cables = Array.from({ length: 9 }, (_, i) => {
    const x = 80 + i * 30;
    const t = (x - 40) / 320;
    return { x, y: 200 - 160 * t * (1 - t) };
  });

  return (
    <g>
      <path d="M220 170 L292 70 L364 170Z" fill={palette.far} />
      <path d="M276 92 L292 70 L308 92 L299 88 L292 97 L285 88Z" fill="#ffffff" opacity="0.9" />
      {towers.map(([x, y, w, h]) => (
        <rect key={x} x={x} y={y} width={w} height={h} fill={palette.building} />
      ))}
      <rect y="200" width="400" height="60" fill={palette.far} opacity="0.55" />
      <path d="M40 200 Q200 120 360 200" fill="none" stroke={palette.accent} strokeWidth="4" />
      {cables.map(({ x, y }) => (
        <line key={x} x1={x} y1={y} x2={x} y2="198" stroke={palette.accent} strokeWidth="1.5" />
      ))}
      <rect y="196" width="400" height="6" fill={palette.accent} />
    </g>
  );
}

/** Santa Fe: flat-topped mesas and rounded adobe buildings with wooden roof beams. */
function Mesa({ palette }) {
  const adobes = [
    [50, 168, 90, 42],
    [80, 146, 44, 26],
    [160, 176, 70, 34],
    [250, 162, 100, 48],
    [282, 140, 46, 26],
  ];

  return (
    <g>
      <path
        d="M0 165 L40 165 L60 128 L170 128 L190 165 L250 165 L266 142 L330 142 L346 165 L400 165 V260 H0Z"
        fill={palette.far}
      />
      <rect y="205" width="400" height="55" fill={palette.near} />
      {adobes.map(([x, y, w, h]) => (
        <g key={`${x}-${y}`}>
          <rect x={x} y={y} width={w} height={h} rx="6" fill={palette.building} />
          <rect x={x + w / 2 - 6} y={y + h - 18} width="12" height="18" rx="2" fill={palette.near} opacity="0.75" />
          <rect x={x + 8} y={y + 6} width="10" height="3" fill={palette.near} />
          <rect x={x + w - 18} y={y + 6} width="10" height="3" fill={palette.near} />
        </g>
      ))}
      <rect y="205" width="400" height="3" fill={palette.accent} opacity="0.6" />
    </g>
  );
}

/** Charleston: pastel row houses, a church steeple and harbor water. */
function Harbor({ palette }) {
  const houseColors = ['#F4C7B8', '#F6E3A1', '#BFD8C8', '#F2B8A0', '#CFE0E8', '#F7D9B0'];
  const houseHeights = [82, 98, 86, 104, 90, 80];

  return (
    <g>
      {houseColors.map((color, i) => {
        const x = 20 + i * 50;
        const h = houseHeights[i];
        const y = 205 - h;
        return (
          <g key={color}>
            <rect x={x} y={y} width="48" height={h} fill={color} />
            <rect x={x - 2} y={y - 5} width="52" height="6" fill="#ffffff" opacity="0.8" />
            {[0, 1, 2].map((row) =>
              y + 14 + row * 26 < 190 ? (
                <g key={row}>
                  <rect x={x + 9} y={y + 14 + row * 26} width="9" height="14" fill={palette.near} opacity="0.7" />
                  <rect x={x + 30} y={y + 14 + row * 26} width="9" height="14" fill={palette.near} opacity="0.7" />
                </g>
              ) : null,
            )}
          </g>
        );
      })}
      <rect x="342" y="118" width="24" height="87" fill={palette.building} />
      <path d="M337 120 L354 58 L371 120Z" fill={palette.building} />
      <circle cx="354" cy="140" r="5" fill={palette.sun} />
      <rect y="205" width="400" height="55" fill={palette.far} opacity="0.7" />
      <path
        d="M20 228 q15 -6 30 0 t30 0 M150 244 q15 -6 30 0 t30 0 M280 230 q15 -6 30 0 t30 0"
        fill="none"
        stroke="#ffffff"
        strokeWidth="2"
        opacity="0.7"
      />
    </g>
  );
}
