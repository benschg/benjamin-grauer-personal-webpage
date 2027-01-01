'use client';

import { Fragment, useState } from 'react';
import { Box, Typography } from '@mui/material';
import { space } from '@/theme/space';
import { plainButton } from '../../common/styles';
import type { SkillGroup } from './skillGroups';

export const FavoriteMark = () => (
  <Box
    component="span"
    aria-hidden
    sx={{ display: 'inline-block', width: 8, height: 8, mr: 1, verticalAlign: '0.12em', backgroundColor: space.ember }}
  />
);

/** Ten squares, filled as far as the language is spoken. */
const Proficiency = ({ percent }: { percent: number }) => (
  <Box component="span" aria-hidden sx={{ display: 'inline-flex', gap: '3px', ml: 1.5, verticalAlign: '0.05em' }}>
    {Array.from({ length: 10 }, (_, index) => (
      <Box
        key={index}
        component="span"
        sx={{ width: 8, height: 8, backgroundColor: index * 10 < percent ? space.ember : space.line }}
      />
    ))}
  </Box>
);

const Totals = ({ totals }: Pick<SkillGroup, 'totals'>) => (
  <Box
    component="dl"
    sx={{
      display: 'grid',
      gridTemplateColumns: { xs: 'repeat(4, 1fr)', md: '1fr 1fr' },
      columnGap: 1.5,
      rowGap: 1.5,
      mt: 1.5,
    }}
  >
    {totals.map(({ figure, label }) => (
      <Box key={label} sx={{ display: 'flex', flexDirection: 'column-reverse', justifyContent: 'flex-end' }}>
        <Typography component="dt" sx={{ fontSize: '0.8rem', lineHeight: 1.3, color: space.textSoft }}>
          {label}
        </Typography>
        <Typography
          component="dd"
          sx={{
            fontFamily: 'var(--font-orbitron), sans-serif',
            fontSize: { xs: '1.15rem', md: '1.3rem' },
            fontWeight: 700,
            lineHeight: 1.4,
            color: space.ember,
          }}
        >
          {figure}
        </Typography>
      </Box>
    ))}
  </Box>
);

const outsideLink = {
  display: 'inline-block',
  mt: 1.5,
  fontWeight: 700,
  color: space.ember,
  '&:hover': { color: space.text },
} as const;

/** The skills of a group next to each other. The one that is picked is explained below them. */
const SkillGroupRow = ({ group }: { group: SkillGroup }) => {
  const [selected, setSelected] = useState<string | null>(null);
  const detailsId = `skills-${group.title.toLowerCase().replace(/\W+/g, '-')}`;
  const skill = group.items.find((item) => item.name === selected);

  return (
    <Box
      sx={{
        display: 'grid',
        gridTemplateColumns: { xs: '1fr', md: '200px 1fr' },
        columnGap: 5,
        rowGap: 1,
        borderTop: `1px solid ${space.line}`,
        py: 3,
      }}
    >
      <Box>
        <Typography variant="h3" sx={{ fontSize: '1rem', letterSpacing: '0.03em', lineHeight: 1.4, pt: { md: 1 }, color: space.text }}>
          {group.title}
        </Typography>
        {group.totals.length > 0 && <Totals totals={group.totals} />}
        {group.link && (
          <Box component="a" href={group.link.url} target="_blank" rel="noopener noreferrer" sx={{ ...outsideLink, fontSize: '0.875rem' }}>
            {group.link.text}
          </Box>
        )}
      </Box>
      <Box sx={{ minWidth: 0 }}>
        <Box component="ul" sx={{ listStyle: 'none', display: 'flex', flexWrap: 'wrap', columnGap: 4 }}>
          {group.items.map((item) => {
            const active = item.name === selected;
            return (
              <li key={item.name}>
                <Box
                  component="button"
                  type="button"
                  aria-expanded={active}
                  aria-controls={detailsId}
                  onClick={() => setSelected(active ? null : item.name)}
                  sx={{
                    ...plainButton,
                    py: 0.9,
                    fontSize: { xs: '1.05rem', md: '1.2rem' },
                    fontWeight: 600,
                    color: active ? space.ember : space.text,
                    transition: 'color 0.2s ease',
                    '&:hover': { color: space.ember },
                  }}
                >
                  {item.isFavorite && <FavoriteMark />}
                  {item.icon && (
                    <Box
                      component="span"
                      aria-hidden
                      sx={{ display: 'inline-block', width: 22, height: 15, mr: 1.25, verticalAlign: '-0.05em', '& svg': { display: 'block' } }}
                    >
                      {item.icon}
                    </Box>
                  )}
                  {item.rank && (
                    <Box
                      component="span"
                      sx={{ mr: 1, fontFamily: 'var(--font-orbitron), sans-serif', fontSize: '0.95rem', color: space.ember }}
                    >
                      {item.rank}
                    </Box>
                  )}
                  {item.name}
                  {item.note && (
                    <Box component="span" sx={{ ml: 1, fontSize: '0.85rem', fontWeight: 500, color: space.textSoft }}>
                      {item.note}
                    </Box>
                  )}
                  {item.proficiency !== undefined && <Proficiency percent={item.proficiency} />}
                </Box>
              </li>
            );
          })}
        </Box>
        <Box id={detailsId} aria-live="polite">
          {skill && (
            <Box sx={{ mt: 1.5, mb: 1, p: 3, backgroundColor: space.hull }}>
              <Typography sx={{ maxWidth: '66ch', lineHeight: 1.6, color: space.text }}>{skill.description}</Typography>
              <Box
                component="dl"
                sx={{
                  display: 'grid',
                  gridTemplateColumns: { xs: '1fr', sm: '190px 1fr' },
                  columnGap: 3,
                  rowGap: { sm: 0.75 },
                  mt: 2,
                  fontSize: '0.9rem',
                  lineHeight: 1.5,
                  '& dt': { color: space.text, fontWeight: 700 },
                  '& dd': { color: space.textSoft, mb: { xs: 1, sm: 0 } },
                }}
              >
                {skill.facts.map(({ label, value }) => (
                  <Fragment key={label}>
                    <dt>{label}</dt>
                    <dd>{value}</dd>
                  </Fragment>
                ))}
              </Box>
              {skill.url && (
                <Box
                  component="a"
                  href={skill.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  sx={outsideLink}
                >
                  {skill.name} at Gallup
                </Box>
              )}
            </Box>
          )}
        </Box>
      </Box>
    </Box>
  );
};

export default SkillGroupRow;
