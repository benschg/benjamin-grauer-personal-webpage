import type { ReactNode } from 'react';
import { Box, Typography } from '@mui/material';
import { space } from '@/theme/space';

/** A part of a page with its heading in a column of its own. */
const SideSection = ({ title, children }: { title: string; children: ReactNode }) => (
  <Box
    component="section"
    sx={{
      display: 'grid',
      gridTemplateColumns: { xs: 'minmax(0, 1fr)', md: '240px minmax(0, 1fr)' },
      columnGap: 5,
      rowGap: 2.5,
      borderTop: `1px solid ${space.line}`,
      py: { xs: 5, md: 7 },
    }}
  >
    <Typography variant="h2" sx={{ fontSize: { xs: '1.25rem', md: '1.3rem' }, letterSpacing: '0.03em', lineHeight: 1.3 }}>
      {title}
    </Typography>
    <Box>{children}</Box>
  </Box>
);

export default SideSection;
