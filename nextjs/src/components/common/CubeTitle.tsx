'use client';

import { Box, Typography, type Theme } from '@mui/material';
import type { SystemStyleObject } from '@mui/system';
import { space } from '@/theme/space';
import CubeText from '../home/cubes/CubeText';
import { visuallyHidden } from './styles';

interface CubeTitleProps {
  /** One entry per line. */
  lines: string[];
  /** Breaks lines that are too long. Otherwise they have to fit. */
  wrap?: boolean;
  /** Largest size of the letters. */
  maxSize?: string;
  sx?: SystemStyleObject<Theme>;
}

/** Letters of the title font in em, where they differ clearly from the usual 0.86. */
const letterWidths: Record<string, number> = { I: 0.23, ' ': 0.34, '-': 0.54, M: 0.95, '&': 0.96, V: 1.02, W: 1.2 };

const widthInEm = (line: string) =>
  [...line.toUpperCase()].reduce((width, letter) => width + (letterWidths[letter] ?? 0.86), 0);

/** The title of a page, put together from cubes. Screen readers get it in one piece. */
const CubeTitle = ({ lines, wrap, maxSize = '6rem', sx }: CubeTitleProps) => {
  const unbroken = wrap ? lines.flatMap((line) => line.split(' ')) : lines;
  // On phones the longest line has to fit between the margins.
  const longest = Math.max(...unbroken.map(widthInEm)).toFixed(2);

  return (
    <Typography
      variant="h1"
      sx={{
        color: space.text,
        fontSize: {
          xs: `clamp(1.5rem, min(12.5vw, (100vw - 32px) / ${longest}), 4.5rem)`,
          md: `clamp(3.4rem, min(6.6vw, 13vh), ${maxSize})`,
        },
        lineHeight: 1.06,
        letterSpacing: '0.02em',
        mb: { xs: 2.5, md: 3.5 },
        ...sx,
      }}
    >
      <Box component="span" sx={visuallyHidden}>
        {lines.join(' ')}
      </Box>
      <span aria-hidden>
        <CubeText lines={lines} wrap={wrap} />
      </span>
    </Typography>
  );
};

export default CubeTitle;
