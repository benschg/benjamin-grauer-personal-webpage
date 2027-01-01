/** Places cubes on an isometric floor. Every arrangement has exactly as many as it stands for. */

export const FIELD = { width: 600, height: 460 };
/** As many cubes as the largest arrangement needs. */
export const CUBE_COUNT = 200;

export type LayoutName = 'teams' | 'people' | 'projects' | 'audience' | 'block';
type Point = [x: number, y: number, z: number];

export interface Placed {
  x: number;
  y: number;
  scale: number;
}

function grid(columns: number, rows: number, gap: number, height: (column: number, row: number) => number = () => 0) {
  const points: Point[] = [];
  for (let row = 0; row < rows; row++) {
    for (let column = 0; column < columns; column++) points.push([column * gap, row * gap, height(column, row)]);
  }
  return points;
}

/** Curved rows of 11, 13, 15... seats around a stage at the front, rising towards the back. */
function amphitheatre(rows: number) {
  const points: Point[] = [];
  const width = (150 / 180) * Math.PI;
  for (let row = 0; row < rows; row++) {
    const seats = 11 + 2 * row;
    const radius = 5.3 + 1.4 * row;
    for (let seat = 0; seat < seats; seat++) {
      const angle = (5 / 4) * Math.PI + (seat / (seats - 1) - 0.5) * width;
      points.push([radius * Math.cos(angle), radius * Math.sin(angle), 0.6 * row]);
    }
  }
  return points;
}

const arrangements: Record<LayoutName, Point[]> = {
  teams: grid(5, 3, 2.1),
  people: grid(10, 10, 1.45, (column, row) => 0.9 * Math.cos(Math.hypot(column - 4.5, row - 4.5) * 0.75)),
  projects: grid(8, 5, 1.7),
  audience: amphitheatre(10),
  block: [...grid(5, 3, 1), ...grid(5, 3, 1, () => 1)],
};

const COS = Math.cos(Math.PI / 6);
const project = ([x, y, z]: Point) => ({ x: (x - y) * COS, y: (x + y) / 2 - z });
const round = (value: number) => Math.round(value * 100) / 100;

const PADDING = 24;
/** So that a few cubes do not become huge. */
const MAX_SCALE = 62;

function place(points: Point[]): Placed[] {
  // From back to front, because that is the order in which they are painted.
  const spots = [...points].sort((a, b) => a[0] + a[1] + a[2] - (b[0] + b[1] + b[2])).map(project);
  const xs = spots.map((spot) => spot.x);
  const ys = spots.map((spot) => spot.y);
  // A cube reaches this far around its centre.
  const [left, right] = [Math.min(...xs) - COS, Math.max(...xs) + COS];
  const [top, bottom] = [Math.min(...ys) - 1, Math.max(...ys) + 1];
  const scale = Math.min(
    MAX_SCALE,
    (FIELD.width - 2 * PADDING) / (right - left),
    (FIELD.height - 2 * PADDING) / (bottom - top)
  );
  return spots.map((spot) => ({
    x: round(FIELD.width / 2 + (spot.x - (left + right) / 2) * scale),
    y: round(FIELD.height / 2 + (spot.y - (top + bottom) / 2) * scale),
    scale: round(scale),
  }));
}

export const layouts = Object.fromEntries(
  Object.entries(arrangements).map(([name, points]) => [name, place(points)])
) as Record<LayoutName, Placed[]>;
