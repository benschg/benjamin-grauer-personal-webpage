export type Discipline = 'swim' | 'bike' | 'run';

export interface Leg {
  discipline: Discipline;
  kilometres: number;
}

/**
 * Reads the legs of a race from its distance, e.g. "4km run + 180km bike + 42.2km run".
 * Without a discipline it is a run. Distances without kilometres have no legs.
 */
export function parseCourse(distance = ''): Leg[] {
  return [...distance.matchAll(/(\d+(?:\.\d+)?)\s*km(?:\s+(swim|bike|run))?/g)].map(([, kilometres, discipline]) => ({
    discipline: (discipline as Discipline | undefined) ?? 'run',
    kilometres: Number(kilometres),
  }));
}

export interface Square {
  discipline: Discipline;
  /** How much of the kilometre belongs to the leg. Less than 1 only at its end. */
  part: number;
}

/** One square for every kilometre that has been started. */
export const toSquares = (legs: Leg[]): Square[] =>
  legs.flatMap(({ discipline, kilometres }) =>
    Array.from({ length: Math.ceil(kilometres) }, (_, index) => ({
      discipline,
      part: Math.min(1, Math.round((kilometres - index) * 100) / 100),
    }))
  );
