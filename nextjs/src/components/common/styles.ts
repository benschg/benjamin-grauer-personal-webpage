import { keyframes } from '@mui/material/styles';
import { chamfer, space } from '@/theme/space';

export const visuallyHidden = {
  position: 'absolute',
  width: '1px',
  height: '1px',
  overflow: 'hidden',
  clipPath: 'inset(50%)',
  whiteSpace: 'nowrap',
} as const;

/** Resets a <button> to plain text. */
export const plainButton = {
  appearance: 'none',
  border: 0,
  background: 'none',
  font: 'inherit',
  color: 'inherit',
  textAlign: 'left',
  cursor: 'pointer',
  '&:focus-visible': { outline: `2px solid ${space.ember}`, outlineOffset: '4px' },
} as const;

/** A button that is switched on or off, e.g. a filter. */
export const toggleButton = (active: boolean) =>
  ({
    ...plainButton,
    display: 'flex',
    alignItems: 'center',
    gap: 1,
    px: 2,
    py: 1,
    fontWeight: 700,
    fontSize: '0.95rem',
    clipPath: chamfer(8),
    backgroundColor: active ? space.ember : space.hull,
    color: active ? space.void : space.textSoft,
    transition: 'background-color 0.2s ease, color 0.2s ease',
    '& svg': { fontSize: '1.15rem' },
    '&:hover': { color: active ? space.void : space.text },
    '&:focus-visible': { outline: `2px solid ${space.text}`, outlineOffset: '-4px' },
  }) as const;

const rise = keyframes`
  from { opacity: 0; transform: translateY(16px); }
  to { opacity: 1; transform: none; }
`;

/** Lets text come up after `delay` seconds, once the cubes of the title have arrived. */
export const riseIn = (delay: number) => ({
  animation: `${rise} 0.9s cubic-bezier(0.2, 0.7, 0.2, 1) ${delay}s both`,
  '@media (prefers-reduced-motion: reduce)': { animation: 'none' },
});
