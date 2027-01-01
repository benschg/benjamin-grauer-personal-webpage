'use client';

import { Box, Typography } from '@mui/material';
import { SectionTitle } from '@/components/common';
import { space } from '../home/colors';
import { skillsSectionContent } from './content';
import SkillGroupRow, { FavoriteMark } from './skills/SkillGroupRow';
import { skillGroups } from './skills/skillGroups';

const SkillsSection = ({ id = 'skills' }: { id?: string }) => (
  <Box component="section" id={id}>
    <SectionTitle id={id} title={skillsSectionContent.title} sx={{ mb: 1.5 }} />
    <Box sx={{ display: 'flex', flexWrap: 'wrap', columnGap: 4, mb: 3, color: space.textSoft }}>
      <Typography>{skillsSectionContent.instruction}</Typography>
      <Typography>
        <FavoriteMark />
        {skillsSectionContent.favorite}
      </Typography>
    </Box>
    <Box sx={{ borderBottom: `1px solid ${space.line}` }}>
      {skillGroups.map((group) => (
        <SkillGroupRow key={group.title} group={group} />
      ))}
    </Box>
  </Box>
);

export default SkillsSection;
