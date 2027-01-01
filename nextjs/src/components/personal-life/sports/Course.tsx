'use client';

import { useRef } from 'react';
import { Box } from '@mui/material';
import { useInView } from 'framer-motion';
import { space } from '@/theme/space';
import { toSquares, type Discipline, type Leg } from './parseCourse';

export const disciplineColors: Record<Discipline, string> = {
  swim: '#8fd0ff',
  bike: space.clay,
  run: space.ember,
};

/** A marathon fills exactly one row. */
const COLUMNS = 43;
const PITCH = 12;
const SIZE = 9;
/** All races are run at the same pace, so a long one takes its time. */
const SECONDS_PER_KILOMETRE = 0.013;

interface CourseProps {
  legs: Leg[];
  /** Races that were not finished stay hollow. */
  finished: boolean;
}

/** The course of a race: one square for every kilometre. They light up once it is on screen. */
const Course = ({ legs, finished }: CourseProps) => {
  const ref = useRef<SVGSVGElement>(null);
  const started = useInView(ref, { once: true, amount: 0.6 });
  const squares = toSquares(legs);
  const rows = Math.ceil(squares.length / COLUMNS);

  return (
    <Box
      component="svg"
      ref={ref}
      viewBox={`0 0 ${COLUMNS * PITCH - (PITCH - SIZE)} ${rows * PITCH - (PITCH - SIZE)}`}
      aria-hidden
      sx={{
        display: 'block',
        width: '100%',
        maxWidth: 516,
        height: 'auto',
        '& rect': { opacity: started ? 1 : 0.25, transition: 'opacity 0.35s ease' },
        '@media (prefers-reduced-motion: reduce)': { '& rect': { opacity: 1, transition: 'none' } },
      }}
    >
      {squares.map(({ discipline, part }, index) => {
        const inset = finished ? 0 : 0.5;
        return (
          <rect
            key={index}
            x={(index % COLUMNS) * PITCH + inset}
            y={Math.floor(index / COLUMNS) * PITCH + inset}
            width={Math.max(1, SIZE * part - 2 * inset)}
            height={SIZE - 2 * inset}
            fill={finished ? disciplineColors[discipline] : 'none'}
            stroke={finished ? 'none' : disciplineColors[discipline]}
            style={{ transitionDelay: `${(index * SECONDS_PER_KILOMETRE).toFixed(3)}s` }}
          />
        );
      })}
    </Box>
  );
};

export default Course;
