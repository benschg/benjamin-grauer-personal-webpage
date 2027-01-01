'use client';

import { useState } from 'react';
import { Box, Typography } from '@mui/material';
import { SectionTitle } from '@/components/common';
import { space } from '@/theme/space';
import { impactSectionContent } from './content';
import CubeField from './impact/CubeField';
import { plainButton } from '../common/styles';

const { title, description, highlightsTitle, counts } = impactSectionContent;

const ImpactSection = ({ id = 'impact' }: { id?: string }) => {
  const [selected, setSelected] = useState(0);

  return (
    <Box component="section" id={id}>
      <SectionTitle id={id} title={title} sx={{ mb: 2 }} />
      <Typography sx={{ color: space.textSoft, fontSize: '1.05rem', lineHeight: 1.7, maxWidth: '66ch', mb: { xs: 3, md: 5 } }}>
        {description}
      </Typography>

      <Box
        sx={{
          display: 'grid',
          gridTemplateColumns: { xs: '1fr', md: '6fr 7fr' },
          columnGap: 6,
          alignItems: 'center',
        }}
      >
        <Box sx={{ order: { md: 1 }, maxWidth: { xs: 460, md: 'none' }, width: '100%', mx: 'auto' }}>
          <CubeField layout={counts[selected].layout} />
          <Typography variant="body2" aria-live="polite" sx={{ textAlign: 'center', color: space.textSoft, mt: 1, mb: 2 }}>
            {counts[selected].unit}
          </Typography>
        </Box>
        <Box>
          <Typography variant="h3" sx={{ fontSize: '1rem', letterSpacing: '0.03em', lineHeight: 1.4, mb: 1, color: space.text }}>
            {highlightsTitle}
          </Typography>
          <Box component="ul" sx={{ listStyle: 'none' }}>
            {counts.map((item, index) => {
              const active = index === selected;
              return (
                <Box component="li" key={item.layout} sx={{ '& + &': { borderTop: `1px solid ${space.line}` } }}>
                  <Box
                    component="button"
                    type="button"
                    aria-pressed={active}
                    onClick={() => setSelected(index)}
                    onPointerEnter={(event) => event.pointerType === 'mouse' && setSelected(index)}
                    sx={{
                      ...plainButton,
                      display: 'grid',
                      gridTemplateColumns: { xs: '104px 1fr', sm: '150px 1fr' },
                      columnGap: 2,
                      alignItems: 'center',
                      width: '100%',
                      py: 2,
                    }}
                  >
                    <Typography
                      component="span"
                      sx={{
                        fontFamily: 'var(--font-orbitron), sans-serif',
                        fontWeight: 700,
                        fontSize: { xs: '1.45rem', sm: '2rem' },
                        whiteSpace: 'nowrap',
                        color: active ? space.ember : space.text,
                        transition: 'color 0.2s ease',
                      }}
                    >
                      {item.figure}
                    </Typography>
                    <Typography
                      component="span"
                      sx={{ lineHeight: 1.45, color: active ? space.text : space.textSoft, transition: 'color 0.2s ease' }}
                    >
                      {item.text}
                    </Typography>
                  </Box>
                </Box>
              );
            })}
          </Box>
        </Box>
      </Box>
    </Box>
  );
};

export default ImpactSection;
