'use client';

import { Box } from '@mui/material';
import { ArrowBack } from '@mui/icons-material';
import Link from 'next/link';
import { space } from '@/theme/space';

const BackLink = ({ href, children }: { href: string; children: string }) => (
  <Box
    component={Link}
    href={href}
    sx={{
      display: 'inline-flex',
      alignItems: 'center',
      gap: 1,
      py: 1,
      fontWeight: 700,
      color: space.ember,
      transition: 'color 0.2s ease',
      '& svg': { fontSize: '1.2rem', transition: 'transform 0.25s ease' },
      '&:hover': { color: space.text, '& svg': { transform: 'translateX(-5px)' } },
      '&:focus-visible': { outline: `2px solid ${space.ember}`, outlineOffset: '4px' },
      '@media (prefers-reduced-motion: reduce)': { '& svg': { transition: 'none' } },
    }}
  >
    <ArrowBack />
    {children}
  </Box>
);

export default BackLink;
