'use client';

import { useEffect, useState } from 'react';
import { Box, IconButton, Typography } from '@mui/material';
import { ChevronLeft, ChevronRight, LinkedIn } from '@mui/icons-material';
import { SectionTitle } from '@/components/common';
import { space } from '../home/colors';
import { ExternalEnergyLink } from './EnergyLink';
import { recommendations, recommendationsSectionContent, type Recommendation } from './content';
import { plainButton } from './styles';

// Fisher-Yates shuffle helper
function shuffleArray<T>(array: T[]): T[] {
  const shuffled = [...array];
  for (let i = shuffled.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
  }
  return shuffled;
}

/** Longer texts are cut off at first. */
const LONG_TEXT = 420;

const Quote = ({ recommendation }: { recommendation: Recommendation }) => {
  const [open, setOpen] = useState(false);
  const textId = `recommendation-${recommendation.id}`;
  const { highlightText, recommendationText, recommenderName, recommenderTitle, recommenderCompany } = recommendation;
  const long = recommendationText.length > LONG_TEXT;

  return (
    <Box component="figure">
      <Box component="blockquote">
        <Typography
          sx={{
            fontSize: { xs: '1.6rem', md: '2.4rem' },
            fontWeight: 600,
            lineHeight: 1.22,
            color: space.text,
            textWrap: 'balance',
            minHeight: { md: '2.44em' },
          }}
        >
          “{highlightText}”
        </Typography>
        <Typography
          id={textId}
          sx={{
            mt: 3,
            maxWidth: '66ch',
            lineHeight: 1.7,
            color: space.textSoft,
            ...(long && !open && { display: '-webkit-box', WebkitBoxOrient: 'vertical', WebkitLineClamp: 6, overflow: 'hidden' }),
          }}
        >
          {recommendationText}
        </Typography>
      </Box>
      {long && (
        <Box
          component="button"
          type="button"
          aria-expanded={open}
          aria-controls={textId}
          onClick={() => setOpen(!open)}
          sx={{ ...plainButton, mt: 1, py: 1, fontWeight: 700, color: space.ember, '&:hover': { color: space.text } }}
        >
          {open ? 'Show less' : 'Read all of it'}
        </Box>
      )}
      <Box component="figcaption" sx={{ mt: 2 }}>
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
          <Typography sx={{ fontWeight: 700, fontSize: '1.1rem', color: space.text }}>{recommenderName}</Typography>
          {recommendation.linkedInUrl && (
            <Box
              component="a"
              href={recommendation.linkedInUrl}
              target="_blank"
              rel="noopener noreferrer"
              aria-label={`${recommenderName} on LinkedIn`}
              sx={{ display: 'flex', color: space.ember, '&:hover': { color: space.text } }}
            >
              <LinkedIn fontSize="small" />
            </Box>
          )}
        </Box>
        <Typography sx={{ color: space.textSoft }}>
          {recommenderTitle}, {recommenderCompany}
        </Typography>
        <Typography variant="body2" sx={{ color: space.textSoft }}>
          {recommendation.relationship}, {recommendation.date}
        </Typography>
      </Box>
    </Box>
  );
};

const RecommendationsSection = ({ id = 'recommendations' }: { id?: string }) => {
  // Start with original order (matches server), shuffle after hydration
  const [people, setPeople] = useState<Recommendation[]>(recommendations);
  const [index, setIndex] = useState(0);

  useEffect(() => {
    const frame = requestAnimationFrame(() => setPeople(shuffleArray(recommendations)));
    return () => cancelAnimationFrame(frame);
  }, []);

  const move = (by: number) => setIndex((index + by + people.length) % people.length);
  const { title, subtitle, cta } = recommendationsSectionContent;
  const arrow = { color: space.ember, border: `1px solid ${space.line}`, borderRadius: 0, '&:hover': { backgroundColor: space.hull } };

  return (
    <Box component="section" id={id}>
      <SectionTitle id={id} title={title} sx={{ mb: 1.5 }} />
      <Typography sx={{ color: space.textSoft, fontSize: '1.05rem', mb: { xs: 3, md: 5 } }}>{subtitle}</Typography>

      <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', md: '1fr 280px' }, columnGap: 8, alignItems: 'start' }}>
        <Box
          onKeyDown={(event) => {
            if (event.key === 'ArrowLeft') move(-1);
            if (event.key === 'ArrowRight') move(1);
          }}
        >
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5, mb: 3 }}>
            <IconButton aria-label="Previous recommendation" onClick={() => move(-1)} sx={arrow}>
              <ChevronLeft />
            </IconButton>
            <IconButton aria-label="Next recommendation" onClick={() => move(1)} sx={arrow}>
              <ChevronRight />
            </IconButton>
            <Typography aria-live="polite" sx={{ color: space.textSoft }}>
              {index + 1} of {people.length}
            </Typography>
          </Box>
          <Quote key={people[index].id} recommendation={people[index]} />
        </Box>
        <Box component="ul" sx={{ listStyle: 'none', display: { xs: 'none', md: 'block' } }}>
          {people.map((person, i) => (
            <li key={person.id}>
              <Box
                component="button"
                type="button"
                aria-pressed={i === index}
                onClick={() => setIndex(i)}
                sx={{
                  ...plainButton,
                  width: '100%',
                  py: 0.6,
                  pl: 2,
                  borderLeft: `2px solid ${i === index ? space.ember : space.line}`,
                  fontWeight: i === index ? 700 : 500,
                  color: i === index ? space.text : space.textSoft,
                  '&:hover': { color: space.ember },
                }}
              >
                {person.recommenderName}
              </Box>
            </li>
          ))}
        </Box>
      </Box>

      <Box sx={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: 3, mt: 6 }}>
        <Typography sx={{ fontSize: '1.2rem', fontWeight: 600, color: space.text }}>{cta.text}</Typography>
        <ExternalEnergyLink href={cta.linkUrl}>{cta.linkText}</ExternalEnergyLink>
      </Box>
    </Box>
  );
};

export default RecommendationsSection;
