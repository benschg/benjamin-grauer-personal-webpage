import { beforeAll, describe, expect, it, vi } from 'vitest';
import { fireEvent, render, screen, within } from '@testing-library/react';
import { ImpactSection, SkillsSection, TimelineSection } from '@/components/working-life';
import { impactSectionContent, timelineEvents } from '@/components/working-life/content';
import { skillGroups } from '@/components/working-life/skills/skillGroups';
import { stations } from '@/components/working-life/content/stations';
import { CUBE_COUNT, FIELD, layouts } from '@/components/working-life/impact/cubeLayouts';

vi.mock('next/navigation', async (original) => ({
  ...(await original<object>()),
  useRouter: () => ({ push: vi.fn() }),
}));

beforeAll(() => {
  vi.stubGlobal('matchMedia', () => ({ matches: false, addEventListener() {}, removeEventListener() {} }));
});

describe('cubes', () => {
  it.each(impactSectionContent.counts)('shows $figure with exactly $count of them', ({ layout, count }) => {
    expect(layouts[layout]).toHaveLength(count);
    expect(count).toBeLessThanOrEqual(CUBE_COUNT);
  });

  it('keeps every cube inside the picture', () => {
    for (const { x, y, scale } of Object.values(layouts).flat()) {
      expect(x - scale).toBeGreaterThan(0);
      expect(x + scale).toBeLessThan(FIELD.width);
      expect(y - scale).toBeGreaterThan(0);
      expect(y + scale).toBeLessThan(FIELD.height);
    }
  });

  it('says what a cube stands for', () => {
    render(<ImpactSection />);
    fireEvent.click(screen.getByRole('button', { name: /200\+/ }));
    expect(screen.getByText('Every cube is a medical professional.')).toBeInTheDocument();
  });
});

describe('career timeline', () => {
  it('only highlights events that exist', () => {
    const ids = timelineEvents.map((event) => event.id);
    expect(ids).toEqual(expect.arrayContaining(Object.keys(stations)));
  });

  it('shows every event, and only the chosen kind when filtered', () => {
    render(<TimelineSection />);
    expect(screen.getAllByRole('heading', { level: 3 })).toHaveLength(timelineEvents.length);
    fireEvent.click(screen.getByRole('button', { name: /^Education/ }));
    expect(screen.getAllByRole('heading', { level: 3 })).toHaveLength(
      timelineEvents.filter((event) => event.type === 'education').length
    );
  });

  it('opens the details of an event', () => {
    render(<TimelineSection />);
    const button = screen.getByRole('button', { name: /Certified Scrum Master/ });
    expect(button).toHaveAttribute('aria-expanded', 'false');
    fireEvent.click(button);
    expect(button).toHaveAttribute('aria-expanded', 'true');
  });
});

describe('skills', () => {
  it('explains a skill when it is picked, and closes it again', () => {
    render(<SkillsSection />);
    const list = within(screen.getByText('Coding Languages').parentElement!.parentElement!);
    const button = list.getByRole('button', { name: /TypeScript/ });
    fireEvent.click(button);
    expect(list.getByText(/Designed rich user experience/)).toBeInTheDocument();
    fireEvent.click(button);
    expect(list.queryByText(/Designed rich user experience/)).not.toBeInTheDocument();
  });

  it('shows the totals of every group', () => {
    render(<SkillsSection />);
    for (const text of ['500K+', '100+', '20+', '50+', '18+', '84%', 'Team size led', 'Lines of code written']) {
      expect(screen.getByText(text)).toBeInTheDocument();
    }
  });

  it('shows everything that is known about a skill', () => {
    render(<SkillsSection />);
    for (const { items } of skillGroups) {
      for (const { name, facts } of items) {
        const button = screen.getAllByRole('button').find((element) => element.textContent?.includes(name))!;
        fireEvent.click(button);
        const details = document.getElementById(button.getAttribute('aria-controls')!)!;
        for (const { label, value } of facts) {
          expect(details).toHaveTextContent(label);
          expect(details).toHaveTextContent(value);
        }
      }
    }
  });
});
