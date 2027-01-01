import { describe, expect, it } from 'vitest';
import { createSprings } from '@/components/home/webgl/springs';

const options = { stiffness: 20, damping: 2.6, cooling: 1.5 };

describe('createSprings', () => {
  it('moves only what was pushed, and brings it back to rest', () => {
    const springs = createSprings(2, options);
    springs.push(1, 5, 0, -3);
    springs.heat(1, 2);
    expect(springs.state[7]).toBe(1);

    springs.step(1 / 60);
    expect([...springs.state.slice(0, 4)]).toEqual([0, 0, 0, 0]);
    expect(springs.state[4]).toBeGreaterThan(0);
    expect(springs.state[6]).toBeLessThan(0);

    let steps = 0;
    while (springs.step(1 / 60) && steps < 2000) steps++;
    expect(steps).toBeLessThan(2000);
    expect(Math.abs(springs.state[4])).toBeLessThan(0.01);
  });

  it('stays stable at the longest time step, even with stiff springs', () => {
    const springs = createSprings(1, { stiffness: 70, damping: 5, cooling: 2 });
    springs.push(0, 500, 0, 0);
    for (let i = 0; i < 400; i++) {
      springs.step(0.05);
      expect(Math.abs(springs.state[0])).toBeLessThan(200);
    }
    expect(Math.abs(springs.state[0])).toBeLessThan(0.1);
  });
});
