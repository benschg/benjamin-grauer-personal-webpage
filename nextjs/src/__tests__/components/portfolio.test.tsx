import { describe, expect, it } from 'vitest';
import { fireEvent, render, screen, waitFor, within } from '@testing-library/react';
import ArtworkGallery from '@/components/portfolio/ArtworkGallery';
import ProjectsSection from '@/components/portfolio/ProjectsSection';
import { projectLink, rowSpans, sortedProjects, splitTitle } from '@/components/portfolio/projects';
import { artworkGallery } from '@/data/artworkData';
import { portfolioProjects } from '@/data/portfolioData';

describe('rowSpans', () => {
  it('puts the larger tiles first', () => {
    expect(rowSpans(7, 4)).toEqual([4, 4, 4, 3, 3, 3, 3]);
    expect(rowSpans(3, 2)).toEqual([12, 6, 6]);
    expect(rowSpans(0, 4)).toEqual([]);
  });

  it('fills every row, whatever the number of tiles', () => {
    for (const perRow of [1, 2, 3, 4]) {
      for (let count = 1; count <= 24; count++) {
        const spans = rowSpans(count, perRow);
        expect(spans).toHaveLength(count);
        expect(Math.min(...spans)).toBeGreaterThanOrEqual(12 / perRow);
        let column = 0;
        for (const span of spans) {
          column += span;
          expect(column).toBeLessThanOrEqual(12);
          column %= 12;
        }
        expect(column).toBe(0);
      }
    }
  });
});

describe('projects', () => {
  it('splits a title into name and subtitle', () => {
    expect(splitTitle('Orxonox - Open Source Game')).toEqual({ name: 'Orxonox', subtitle: 'Open Source Game' });
    expect(splitTitle('AI Mosaic Studio')).toEqual({ name: 'AI Mosaic Studio', subtitle: '' });
  });

  it('sorts all of them, the featured ones first', () => {
    expect(sortedProjects).toHaveLength(portfolioProjects.length);
    const featured = sortedProjects.map((project) => Boolean(project.featured));
    expect(featured).toEqual([...featured].sort((a, b) => Number(b) - Number(a)));
  });

  it('leads to the gallery and to one page for every other project', () => {
    const links = portfolioProjects.map(projectLink);
    expect(new Set(links).size).toBe(links.length);
    expect(links).toContain('/portfolio/art-gallery');
    expect(links).not.toContain('/portfolio/arts-and-crafts-gallery');
  });
});

describe('portfolio page', () => {
  const shown = () => screen.queryAllByRole('link').length;
  const press = (name: string | RegExp) => fireEvent.click(screen.getByRole('button', { name }));

  it('shows as many projects as the button of the category says', () => {
    render(<ProjectsSection />);
    expect(shown()).toBe(portfolioProjects.length);
    for (const button of within(screen.getByRole('group', { name: 'Show' })).getAllByRole('button')) {
      fireEvent.click(button);
      expect(`(${shown()})`).toBe(button.textContent!.match(/\(\d+\)/)![0]);
    }
  });

  it('shows the same projects as a list', () => {
    render(<ProjectsSection />);
    press('Featured Only');
    const count = shown();
    expect(count).toBe(portfolioProjects.filter((project) => project.featured).length);
    press('list view');
    expect(shown()).toBe(count);
  });

  it('says so if nothing matches', () => {
    render(<ProjectsSection />);
    press(/^3D Graphics/);
    press('Featured Only');
    expect(shown()).toBe(0);
    expect(screen.getByText('No projects found')).toBeInTheDocument();
    expect(screen.getByText('0 projects')).toBeInTheDocument();
  });
});

describe('art gallery', () => {
  it('opens an artwork, goes through the others with the arrow keys and closes', async () => {
    render(<ArtworkGallery />);
    const tiles = screen.getAllByRole('listitem');
    expect(tiles).toHaveLength(artworkGallery.length);

    fireEvent.click(within(tiles[0]).getByRole('button'));
    const box = screen.getByRole('dialog');
    const position = (number: number) => `${number} / ${artworkGallery.length}`;
    expect(box).toHaveTextContent(position(1));

    fireEvent.keyDown(box, { key: 'ArrowRight' });
    expect(box).toHaveTextContent(position(2));
    fireEvent.keyDown(box, { key: 'ArrowLeft' });
    fireEvent.keyDown(box, { key: 'ArrowLeft' });
    expect(box).toHaveTextContent(position(artworkGallery.length));

    fireEvent.keyDown(box, { key: 'Escape' });
    await waitFor(() => expect(screen.queryByRole('dialog')).not.toBeInTheDocument());
  });
});
