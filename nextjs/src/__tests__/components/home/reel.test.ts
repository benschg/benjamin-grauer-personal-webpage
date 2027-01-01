import { describe, expect, it } from 'vitest';
import { HOP_LEAD, REEL_SEGMENTS, nextHop } from '@/components/home/gate/reel';

describe('nextHop', () => {
  it('stays put inside a segment', () => {
    for (const time of [0, 10, 20, 43, 50.9, 63.6, 67.7]) expect(nextHop(time)).toBeNull();
  });

  it('skips the private parts of the reel', () => {
    for (let time = 20.2; time < 42.9; time += 0.1) expect(nextHop(time)).toBe(43);
    for (let time = 51; time < 63.5; time += 0.1) expect(nextHop(time)).toBe(63.6);
  });

  it('announces a hop shortly before the cut', () => {
    expect(nextHop(19.5, HOP_LEAD)).toBeNull();
    expect(nextHop(20, HOP_LEAD)).toBe(43);
  });

  it('never hops at the end of the reel, where the video loops by itself', () => {
    expect(REEL_SEGMENTS.at(-1)?.end).toBe(Infinity);
    expect(nextHop(67.7, HOP_LEAD)).toBeNull();
  });
});
