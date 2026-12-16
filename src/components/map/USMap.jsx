import { memo, useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import { geoAlbersUsa, geoPath } from 'd3-geo';
import { feature } from 'topojson-client';
import us from 'us-atlas/states-albers-10m.json';

/*
 * ───────── Geography setup (runs once, when this file first loads) ─────────
 *
 * us-atlas ships U.S. state shapes that are already projected with the Albers USA projection,
 * the standard "map of America" layout that moves Alaska and Hawaii into insets below the
 * lower 48. Because the shapes are pre-projected, geoPath() can draw them without any projection.
 *
 * To plot cities in the same coordinate space, we build the exact projection us-atlas used
 * (documented in its README) and run each city's real [longitude, latitude] through it.
 */
const WIDTH = 975;
const HEIGHT = 610;
const projection = geoAlbersUsa().scale(1300).translate([487.5, 305]);
const drawPath = geoPath(); // null projection: the topology is already in screen coordinates

const stateFeatures = feature(us, us.objects.states).features;
const STATE_SHAPES = stateFeatures.map((state) => ({ id: state.id, name: state.properties.name, d: drawPath(state) }));

/** Dashed frames around the Alaska (FIPS 02) and Hawaii (FIPS 15) insets, sized from their real bounds. */
const INSETS = [
  { id: '02', label: 'ALASKA' },
  { id: '15', label: 'HAWAII' },
].map(({ id, label }) => {
  const [[x0, y0], [x1, y1]] = drawPath.bounds(stateFeatures.find((state) => state.id === id));
  const pad = 10;
  return { label, x: x0 - pad, y: y0 - pad - 12, width: x1 - x0 + pad * 2, height: y1 - y0 + pad * 2 + 12 };
});

/** True if a [lon, lat] lands on this map (the lower 48, Alaska or Hawaii). Puerto Rico, for example, doesn't. */
export function isOnMap(coords) {
  return projection(coords) != null;
}

/** Projects a city's [lon, lat] into map [x, y]. */
export function projectCity(city) {
  return projection(city.coords);
}

/**
 * Builds a quadratic Bézier "flight arc" between two points.
 * The control point sits above the midpoint, perpendicular to the straight line, so routes bow
 * upward like an airline map. Longer trips bend more, up to a limit.
 */
function buildArc([x0, y0], [x2, y2]) {
  const dx = x2 - x0;
  const dy = y2 - y0;
  const length = Math.hypot(dx, dy) || 1;
  let nx = -dy / length;
  let ny = dx / length;
  if (ny > 0) {
    // Always bend toward the top of the map.
    nx = -nx;
    ny = -ny;
  }
  const bend = Math.min(length * 0.25, 110);
  const cx = (x0 + x2) / 2 + nx * bend;
  const cy = (y0 + y2) / 2 + ny * bend;
  return `M${x0.toFixed(1)},${y0.toFixed(1)} Q${cx.toFixed(1)},${cy.toFixed(1)} ${x2.toFixed(1)},${y2.toFixed(1)}`;
}

/** Ease-in-out cubic: the van starts gently, cruises, then settles onto the pin. */
const easeInOut = (t) => (t < 0.5 ? 4 * t * t * t : 1 - (-2 * t + 2) ** 3 / 2);

const prefersReducedMotion = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches;

/** Every city box is available, so pins share one color; the selected city turns red. */
const PIN_FILL = { available: '#0F7A43', selected: '#CF2A2A' };

/** The state shapes never change, so memo() stops them re-rendering while the van moves. */
const StatesLayer = memo(function StatesLayer({ activeStateName }) {
  return (
    <g aria-hidden="true">
      {STATE_SHAPES.map((state) => (
        <path key={state.id} d={state.d} className={`map-state ${state.name === activeStateName ? 'is-active' : ''}`} />
      ))}
      {INSETS.map((inset) => (
        <g key={inset.label}>
          <rect
            x={inset.x}
            y={inset.y}
            width={inset.width}
            height={inset.height}
            rx="8"
            fill="none"
            stroke="#D6CFC7"
            strokeWidth="1.2"
            strokeDasharray="4 4"
          />
          <text x={inset.x + 8} y={inset.y + 14} fontSize="10" fontWeight="700" letterSpacing="1.5" fill="#57534E">
            {inset.label}
          </text>
        </g>
      ))}
    </g>
  );
});

/** Top-down delivery van, drawn facing right (+x) so rotate(angle) points it along the route. */
function DeliveryVan() {
  return (
    <g>
      <ellipse cx="0" cy="1.5" rx="14" ry="9" fill="#1C1917" opacity="0.18" />
      <rect x="-12" y="-7" width="24" height="14" rx="4" fill="#1C1917" stroke="#FFFFFF" strokeWidth="1.6" />
      <rect x="-9" y="-4.5" width="10" height="9" rx="1.5" fill="#CF2A2A" />
      <rect x="3" y="-5.2" width="5.5" height="10.4" rx="1.8" fill="#BFD8E6" />
      <circle cx="11" cy="-4.4" r="1.2" fill="#FFE9A8" />
      <circle cx="11" cy="4.4" r="1.2" fill="#FFE9A8" />
    </g>
  );
}

/**
 * Interactive SVG map of Marlowby cities with an animated delivery route.
 *
 * Performance note: the van's position changes 60 times a second. Rather than re-rendering React that often,
 * the animation loop writes the van's transform and the trail's dash offset straight onto the SVG elements
 * through refs. React only re-renders when the trip starts and when it ends.
 *
 * @param {object} props
 * @param {object[]} props.cities         every city to plot
 * @param {Set<string>} props.matchingIds  cities that pass the current search/filters (others are dimmed)
 * @param {object} props.selectedCity
 * @param {(id: string) => void} props.onSelect
 * @param {{ coords: [number, number], label: string }} props.origin  where every trip starts (the hub or the visitor's ZIP)
 * @param {boolean} props.started          false until the map scrolls into view, so the first trip is seen
 */
export function USMap({ cities, matchingIds, selectedCity, onSelect, origin, started }) {
  const [trip, setTrip] = useState(null); // { d, to, key }
  const [phase, setPhase] = useState('parked'); // 'parked' | 'driving' | 'arrived'
  const [labelId, setLabelId] = useState(null); // pin under the mouse or keyboard focus
  const [focusId, setFocusId] = useState(selectedCity.id); // roving tabindex target

  const routeRef = useRef(null);
  const shadowRef = useRef(null);
  const vanRef = useRef(null);
  const pinRefs = useRef({});
  const originPoint = useMemo(() => projection(origin.coords), [origin]);

  // Park the van at the starting point until the first trip begins.
  useLayoutEffect(() => {
    if (!started) vanRef.current?.setAttribute('transform', `translate(${originPoint[0]} ${originPoint[1]})`);
  }, [originPoint, started]);

  // Every trip runs from the starting point to the selected box city. Changing either one starts a new trip.
  useEffect(() => {
    if (!started) return;
    const to = projectCity(selectedCity);
    if (Math.hypot(to[0] - originPoint[0], to[1] - originPoint[1]) < 1) {
      // Starting in the box's own city: nothing to drive, so park the van on the pin.
      vanRef.current?.setAttribute('transform', `translate(${to[0]} ${to[1]})`);
      setTrip(null);
      setPhase('arrived');
      return;
    }
    setTrip({ d: buildArc(originPoint, to), to, key: `${selectedCity.id}-${originPoint.join(',')}-${Date.now()}` });
    setPhase('driving');
  }, [selectedCity, originPoint, started]);

  // Animate the van and the trail whenever a new trip begins.
  useEffect(() => {
    if (!trip) return undefined;
    const path = routeRef.current;
    const shadow = shadowRef.current;
    const van = vanRef.current;
    const total = path.getTotalLength();

    [path, shadow].forEach((el) => {
      el.style.strokeDasharray = `${total}`;
      el.style.strokeDashoffset = `${total}`;
    });

    function placeVan(progress) {
      const distance = total * progress;
      const point = path.getPointAtLength(distance);
      // Heading = angle between this point and one slightly further along (or behind, at the very end).
      const ahead = path.getPointAtLength(Math.min(total, distance + 1));
      const behind = path.getPointAtLength(Math.max(0, distance - 1));
      const [ax, ay, bx, by] = distance + 1 <= total ? [point.x, point.y, ahead.x, ahead.y] : [behind.x, behind.y, point.x, point.y];
      const angle = (Math.atan2(by - ay, bx - ax) * 180) / Math.PI;

      van.setAttribute('transform', `translate(${point.x.toFixed(2)} ${point.y.toFixed(2)}) rotate(${angle.toFixed(1)})`);
      const offset = `${total * (1 - progress)}`;
      path.style.strokeDashoffset = offset;
      shadow.style.strokeDashoffset = offset;
    }

    // Reduced motion: skip the drive and snap straight to the destination.
    if (prefersReducedMotion()) {
      placeVan(1);
      setPhase('arrived');
      return undefined;
    }

    const duration = Math.min(3200, Math.max(1200, 900 + total * 2.2));
    let frame;
    let startTime;
    const tick = (now) => {
      startTime ??= now;
      const t = Math.min(1, (now - startTime) / duration);
      placeVan(easeInOut(t));
      if (t < 1) frame = requestAnimationFrame(tick);
      else setPhase('arrived');
    };
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame); // a newer trip takes over from the van's current spot
  }, [trip]);

  // Keep the roving focus target on a city that's still visible after filtering.
  const focusable = cities.filter((city) => matchingIds.has(city.id));
  const rovingId = focusable.some((city) => city.id === focusId) ? focusId : focusable[0]?.id;

  /** Arrow keys move focus between pins (A to Z); Enter or Space selects. */
  function handlePinKeyDown(event, city) {
    if (event.key === 'Enter' || event.key === ' ') {
      event.preventDefault();
      onSelect(city.id);
      return;
    }
    const step = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 }[event.key];
    if (!step) return;
    event.preventDefault();
    const index = focusable.findIndex((c) => c.id === city.id);
    const next = focusable[(index + step + focusable.length) % focusable.length];
    setFocusId(next.id);
    pinRefs.current[next.id]?.focus();
  }

  const labelCities = [selectedCity, cities.find((city) => city.id === labelId)].filter(
    (city, index, list) => city && list.indexOf(city) === index,
  );

  return (
    <svg
      viewBox={`0 0 ${WIDTH} ${HEIGHT}`}
      className="h-auto w-full"
      role="group"
      aria-label="Interactive map of Marlowby city boxes"
      aria-describedby="map-instructions"
    >
      <defs>
        <filter id="route-glow" x="-20%" y="-20%" width="140%" height="140%">
          <feGaussianBlur stdDeviation="2.2" result="blur" />
          <feMerge>
            <feMergeNode in="blur" />
            <feMergeNode in="SourceGraphic" />
          </feMerge>
        </filter>
      </defs>

      <StatesLayer activeStateName={selectedCity.stateName} />

      {/* Route: a dark under-stroke for contrast on the light map, the glowing white trail, then the shimmer. */}
      {trip && (
        <g key={trip.key} aria-hidden="true" fill="none" strokeLinecap="round">
          <path ref={shadowRef} d={trip.d} stroke="#1C1917" strokeOpacity="0.35" strokeWidth="7" />
          <path ref={routeRef} d={trip.d} stroke="#FFFFFF" strokeWidth="3.2" filter="url(#route-glow)" />
          {phase === 'arrived' && <path d={trip.d} stroke="#FFFFFF" strokeWidth="3.2" className="route-shimmer" />}
        </g>
      )}

      {/* City pins */}
      <g>
        {cities.map((city) => {
          const [x, y] = projectCity(city);
          const isMatch = matchingIds.has(city.id);
          const isSelected = city.id === selectedCity.id;
          return (
            <g
              key={city.id}
              ref={(element) => {
                pinRefs.current[city.id] = element;
              }}
              className="map-pin"
              role="button"
              tabIndex={city.id === rovingId ? 0 : -1}
              aria-label={`${city.name}, ${city.state}: ${city.theme}`}
              aria-pressed={isSelected}
              transform={`translate(${x.toFixed(1)} ${y.toFixed(1)})`}
              opacity={isMatch ? 1 : 0.22}
              onClick={() => onSelect(city.id)}
              onKeyDown={(event) => handlePinKeyDown(event, city)}
              onMouseEnter={() => setLabelId(city.id)}
              onMouseLeave={() => setLabelId(null)}
              onFocus={() => {
                setFocusId(city.id);
                setLabelId(city.id);
              }}
              onBlur={() => setLabelId(null)}
            >
              <circle r="13" fill="transparent" />
              <circle className="pin-focus" r="11" fill="none" stroke="#CF2A2A" strokeWidth="2.5" />
              <circle
                className="pin-dot"
                r={isSelected ? 7 : 5.5}
                fill={isSelected ? PIN_FILL.selected : PIN_FILL.available}
                stroke="#FFFFFF"
                strokeWidth={1.8}
              />
            </g>
          );
        })}
      </g>

      {/* Pulsing beacon once the van arrives */}
      {trip && phase === 'arrived' && (
        <g aria-hidden="true" transform={`translate(${trip.to[0]} ${trip.to[1]})`}>
          <circle className="beacon-ring" r="8" fill="none" stroke="#CF2A2A" strokeWidth="2.5" />
        </g>
      )}

      {/* Starting point: a small house marker with its label */}
      <g aria-hidden="true" pointerEvents="none" transform={`translate(${originPoint[0]} ${originPoint[1]})`}>
        <circle r="9" fill="#FFC93C" stroke="#1C1917" strokeWidth="2" />
        <path d="M-4.5 1 L0 -3.5 L4.5 1 M-3 0 V4 H3 V0" fill="none" stroke="#1C1917" strokeWidth="1.6" strokeLinejoin="round" />
        <text
          y="22"
          textAnchor="middle"
          fontSize="13"
          fontWeight="700"
          fill="#1C1917"
          stroke="#FAF8F5"
          strokeWidth="4"
          paintOrder="stroke"
          strokeLinejoin="round"
        >
          {origin.label}
        </text>
      </g>

      {/* The van. Its transform is set by the animation loop, not by React. */}
      <g ref={vanRef} aria-hidden="true" pointerEvents="none">
        <DeliveryVan />
      </g>

      {/* City name labels with a cream halo so they stay readable over borders and routes */}
      <g aria-hidden="true" pointerEvents="none">
        {labelCities.map((city) => {
          const [x, y] = projectCity(city);
          return (
            <text
              key={city.id}
              x={x}
              y={y - 15}
              textAnchor="middle"
              fontSize="15"
              fontWeight="700"
              fill="#1C1917"
              stroke="#FAF8F5"
              strokeWidth="4"
              paintOrder="stroke"
              strokeLinejoin="round"
            >
              {city.name}, {city.state}
            </text>
          );
        })}
      </g>
    </svg>
  );
}
