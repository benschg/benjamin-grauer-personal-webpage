import { Box } from '@mui/material';
import { CUBE_COUNT, FIELD, layouts, type LayoutName } from './cubeLayouts';

const COS = 0.866;
const cubes = Array.from({ length: CUBE_COUNT }, (_, index) => index);

/** The same cubes in every arrangement. Those that are not needed wait, shrunk, in the middle. */
const CubeField = ({ layout }: { layout: LayoutName }) => (
  <Box
    component="svg"
    viewBox={`0 0 ${FIELD.width} ${FIELD.height}`}
    aria-hidden
    sx={{
      display: 'block',
      width: '100%',
      height: 'auto',
      overflow: 'visible',
      '& g': { transition: 'transform 0.9s cubic-bezier(0.3, 0, 0.15, 1), opacity 0.35s ease' },
      '@media (prefers-reduced-motion: reduce)': { '& g': { transition: 'none' } },
    }}
  >
    {cubes.map((index) => {
      const spot = layouts[layout][index];
      return (
        <g
          key={index}
          style={{
            transform: spot
              ? `translate(${spot.x}px, ${spot.y}px) scale(${spot.scale})`
              : `translate(${FIELD.width / 2}px, ${FIELD.height / 2}px) scale(0)`,
            opacity: spot ? 1 : 0,
            transitionDelay: `${(index % 25) * 12}ms`,
          }}
        >
          <polygon points={`0,-1 ${COS},-0.5 0,0 ${-COS},-0.5`} fill="#ffb68c" />
          <polygon points={`${-COS},-0.5 0,0 0,1 ${-COS},0.5`} fill="#d9622b" />
          <polygon points={`${COS},-0.5 0,0 0,1 ${COS},0.5`} fill="#7c2f14" />
        </g>
      );
    })}
  </Box>
);

export default CubeField;
