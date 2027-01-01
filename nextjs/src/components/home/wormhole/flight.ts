import { clamp01 } from '../webgl/helpers';

export const PINCH_SECONDS = 0.62;
export const FLIGHT_SECONDS = 2.3;

/** The flight is only exciting the first times. After two of them it runs at double speed. */
export const paceOf = (earlierFlights: number) => (earlierFlights < 2 ? 1 : 2);

const PINCH_RADIUS = 460;
const PINCH = 0.4;
const BULGE = 0.15;
/** The page around the sphere is bent up to this many times its radius. */
const BULGE_REACH = 4;
const FISHEYE = 0.29;

const smooth = (t: number) => t * t * (3 - 2 * t);
/** Goes from 0 to 1 between two points in time. */
const ramp = (time: number, from: number, to: number) => smooth(clamp01((time - from) / (to - from)));
const clamp = (value: number, min: number, max: number) => Math.min(max, Math.max(min, value));

/** A round area in which a page is bent. Positive offsets pull it in, negative ones make it bulge. */
export interface Lens {
  x: number;
  y: number;
  radius: number;
  offset: number;
}

/**
 * First the page is pinched in around a point, faster and faster. Then a sphere with the next page
 * in it bursts out of there, hangs in the air for a moment, and swallows us. Lengths are in pixels, and lenses are in the coordinates of their page.
 */
export function flight(
  time: number,
  { x, y }: { x: number; y: number },
  { width, height }: { width: number; height: number }
) {
  const farthest = Math.hypot(Math.max(x, width - x), Math.max(y, height - y));
  const grown = clamp01((time - PINCH_SECONDS) / (FLIGHT_SECONDS - PINCH_SECONDS));
  const ball = Math.min(width, height) * 0.17;
  const radius =
    ball * (1 - Math.pow(1 - clamp01(grown / 0.4), 3)) +
    (farthest * 1.04 - ball) * Math.pow(clamp01((grown - 0.18) / 0.82), 3);

  // The page we leave comes closer, too.
  const zoom = 1 + 0.7 * (radius / farthest);
  const pull = clamp01(time / PINCH_SECONDS);
  const pinch = pull * pull * (1 - ramp(time, PINCH_SECONDS, PINCH_SECONDS + 0.2));
  const bulge = ramp(time, PINCH_SECONDS, PINCH_SECONDS + 0.3);
  const pastRadius = Math.max(Math.min(PINCH_RADIUS, Math.hypot(width, height) * 0.4), (radius / zoom) * BULGE_REACH);

  // The next page is small and whole at first, and in its final place at the end. It always covers
  // the sphere, as far as that is on the screen.
  const reach = Math.max(radius, 0.5);
  const full = Math.min(Math.max(x, width - x), Math.max(y, height - y));
  const scale = 1 - Math.pow(1 - Math.min(1, reach / full), 2);
  const middle = (at: number, length: number) =>
    clamp(
      at + (length / 2 - at) * (1 - scale),
      Math.min(reach, at) / scale,
      length - Math.min(reach, length - at) / scale
    );
  const next = { x: middle(x, width), y: middle(y, height) };

  return {
    done: time >= FLIGHT_SECONDS,
    radius,
    pull,
    /** Seconds since the sphere broke through. */
    burst: time - PINCH_SECONDS,
    end: ramp(grown, 0.8, 1),
    /** How hard everything trembles, in pixels. */
    shake: time < PINCH_SECONDS ? 3 * pull ** 3 : 13 * Math.exp(-(time - PINCH_SECONDS) * 5),
    past: { zoom, lens: { x, y, radius: pastRadius, offset: pastRadius * (PINCH * pinch - BULGE * bulge) } as Lens },
    next: {
      ...next,
      scale,
      lens: {
        ...next,
        radius: reach / scale,
        offset: (-FISHEYE * reach * (1 - ramp(grown, 0.55, 1))) / scale,
      } as Lens,
    },
  };
}
