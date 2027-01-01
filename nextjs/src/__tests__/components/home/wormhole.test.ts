import { describe, expect, it } from 'vitest';
import { FLIGHT_SECONDS, PINCH_SECONDS, flight, paceOf } from '@/components/home/wormhole/flight';

const screens = [
  { width: 1440, height: 900 },
  { width: 390, height: 844 },
];
const places = screens.flatMap((size) =>
  [
    [0.5, 0.5],
    [0.2, 0.8],
    [0.8, 0.02],
    [0.35, 0.6],
  ].map(([x, y]) => ({ size, from: { x: size.width * x, y: size.height * y } }))
);

describe('flight through a button', () => {
  it.each(places)('expands from $from until there is only the next page', ({ size, from: { x, y } }) => {
    let previous = 0;
    for (let time = 0; time < FLIGHT_SECONDS; time += 0.02) {
      const { radius, next } = flight(time, { x, y }, size);
      expect(radius).toBeGreaterThanOrEqual(previous);
      previous = radius;

      // The next page covers the sphere, as far as that is on the screen.
      const [left, top] = [x - next.x * next.scale, y - next.y * next.scale];
      expect(left).toBeLessThanOrEqual(Math.max(0, x - radius) + 0.001);
      expect(top).toBeLessThanOrEqual(Math.max(0, y - radius) + 0.001);
      expect(left + size.width * next.scale).toBeGreaterThanOrEqual(Math.min(size.width, x + radius) - 0.001);
      expect(top + size.height * next.scale).toBeGreaterThanOrEqual(Math.min(size.height, y + radius) - 0.001);
    }

    const end = flight(FLIGHT_SECONDS, { x, y }, size);
    expect(end.done).toBe(true);
    expect(end.next.scale).toBe(1);
    expect(end.next.x).toBeCloseTo(x);
    expect(end.next.y).toBeCloseTo(y);
    expect(end.next.lens.offset).toBeCloseTo(0);
    expect(end.radius).toBeGreaterThan(Math.hypot(Math.max(x, size.width - x), Math.max(y, size.height - y)));
  });

  it('takes half the time from the third flight on', () => {
    expect([0, 1, 2, 3, 20].map(paceOf)).toEqual([1, 1, 2, 2, 2]);
  });

  it('pinches the page in before the sphere appears, and then makes it bulge', () => {
    const { size, from } = places[0];
    expect(flight(0, from, size).past.lens.offset).toBeCloseTo(0);
    expect(flight(PINCH_SECONDS, from, size)).toMatchObject({ radius: 0 });
    expect(flight(PINCH_SECONDS, from, size).past.lens.offset).toBeGreaterThan(80);
    expect(flight(PINCH_SECONDS + 0.4, from, size).past.lens.offset).toBeLessThan(0);
  });
});
