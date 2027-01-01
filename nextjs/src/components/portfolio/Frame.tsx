import type { ReactNode } from 'react';
import { Box } from '@mui/material';
import { Star } from '@mui/icons-material';
import { chamfer, space } from '@/theme/space';

interface FrameProps {
  /** Width to height, like the CSS property. */
  ratio?: string | number;
  /** Size of the cut corners. */
  cut?: number;
  featured?: boolean;
  children: ReactNode;
}

/** A picture with a thin line around it. Links light up the line by the class name `frame`. */
const Frame = ({ ratio = '16 / 10', cut = 20, featured = false, children }: FrameProps) => (
  <Box
    className="frame"
    style={{ aspectRatio: ratio }}
    sx={{
      position: 'relative',
      p: '1px',
      clipPath: chamfer(cut),
      backgroundColor: space.line,
      transition: 'background-color 0.2s ease',
    }}
  >
    <Box sx={{ position: 'relative', height: '100%', clipPath: chamfer(cut), backgroundColor: space.hull }}>{children}</Box>
    {featured && (
      <Box
        sx={{
          position: 'absolute',
          top: 0,
          right: 0,
          display: 'grid',
          placeItems: 'center',
          width: 38,
          height: 38,
          backgroundColor: space.ember,
          color: space.void,
        }}
      >
        <Star titleAccess="Featured" sx={{ fontSize: 20 }} />
      </Box>
    )}
  </Box>
);

export default Frame;
