import { portfolioProjects, type Project } from '@/data/portfolioData';

/** The gallery has its own page, every other project is described on a page of the same kind. */
export const projectLink = ({ id }: Project) =>
  id === 'arts-and-crafts-gallery' ? '/portfolio/art-gallery' : `/portfolio/${id}`;

/** Featured projects first, then the latest. */
export const sortedProjects = [...portfolioProjects].sort(
  (a, b) => Number(b.featured ?? false) - Number(a.featured ?? false) || b.year.localeCompare(a.year)
);

/**
 * Spreads tiles over 12 columns with at most `perRow` in a row. Every row is full, and the
 * rows with fewer and therefore larger tiles come first.
 */
export function rowSpans(count: number, perRow: number): number[] {
  const rows = Math.ceil(count / perRow);
  return Array.from({ length: rows }, (_, row) => {
    const inRow = Math.floor((count + row) / rows);
    return Array<number>(inRow).fill(12 / inRow);
  }).flat();
}

/** "Orxonox - Open Source Game" is a name and a subtitle. */
export function splitTitle(title: string) {
  const [name, ...rest] = title.split(' - ');
  return { name, subtitle: rest.join(' - ') };
}
