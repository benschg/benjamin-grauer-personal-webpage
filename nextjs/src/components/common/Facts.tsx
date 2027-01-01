import type { ReactNode } from 'react';
import { Box } from '@mui/material';
import { space } from '@/theme/space';

/** Labels with their values, one per line. */
const Facts = ({ facts }: { facts: { label: string; value: ReactNode }[] }) => (
  <Box component="dl" sx={{ borderBottom: `1px solid ${space.line}` }}>
    {facts.map(({ label, value }) => (
      <Box
        key={label}
        sx={{
          display: 'grid',
          gridTemplateColumns: '120px minmax(0, 1fr)',
          py: { xs: 1, md: 1.35 },
          borderTop: `1px solid ${space.line}`,
        }}
      >
        <Box component="dt" sx={{ color: space.textSoft }}>
          {label}
        </Box>
        <Box component="dd" sx={{ fontWeight: 700 }}>
          {value}
        </Box>
      </Box>
    ))}
  </Box>
);

export default Facts;
