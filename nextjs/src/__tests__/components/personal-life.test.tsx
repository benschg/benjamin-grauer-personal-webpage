import { describe, expect, it } from 'vitest';
import { fireEvent, render, screen, within } from '@testing-library/react';
import SportsTimelineSection from '@/components/personal-life/SportsTimelineSection';
import { parseCourse, toSquares } from '@/components/personal-life/sports/parseCourse';
import { sportsTimeline } from '@/data/sportsTimelineData';

describe('parseCourse', () => {
  it('reads the legs of a triathlon', () => {
    expect(parseCourse('3.8km swim, 180km bike, 42.2km run')).toEqual([
      { discipline: 'swim', kilometres: 3.8 },
      { discipline: 'bike', kilometres: 180 },
      { discipline: 'run', kilometres: 42.2 },
    ]);
  });

  it('takes a distance without a discipline for a run', () => {
    expect(parseCourse('42.195 km')).toEqual([{ discipline: 'run', kilometres: 42.195 }]);
  });

  it.each([undefined, '', 'Olympic+ distance with extreme elevation'])('finds no legs in %j', (distance) => {
    expect(parseCourse(distance)).toEqual([]);
  });
});

describe('toSquares', () => {
  it('draws one square for every started kilometre', () => {
    const squares = toSquares(parseCourse('42.195 km'));
    expect(squares).toHaveLength(43);
    expect(squares.at(-2)!.part).toBe(1);
    expect(squares.at(-1)!.part).toBeCloseTo(0.2);
  });

  it('keeps the legs apart', () => {
    const disciplines = toSquares(parseCourse('1.5km swim + 2km run')).map(({ discipline }) => discipline);
    expect(disciplines).toEqual(['swim', 'swim', 'run', 'run']);
  });
});

describe('sports timeline', () => {
  const shown = () => screen.getAllByRole('article').length;

  it('shows every race, and with a filter as many as its button says', () => {
    render(<SportsTimelineSection />);
    expect(shown()).toBe(sportsTimeline.length);
    for (const button of within(screen.getByRole('group', { name: 'Show' })).getAllByRole('button')) {
      fireEvent.click(button);
      expect(button).toHaveAttribute('aria-pressed', 'true');
      expect(`(${shown()})`).toBe(button.textContent!.match(/\(\d+\)/)![0]);
    }
  });
});
