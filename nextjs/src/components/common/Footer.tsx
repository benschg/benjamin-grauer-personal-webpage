'use client';

import type { ReactNode } from 'react';
import { Box, Container, Grid, Typography, Link as MuiLink } from '@mui/material';
import { Email, LocationOn } from '@mui/icons-material';
import Link from 'next/link';
import { space } from '@/theme/space';
import { SocialLinksGroup, socialLinks, fitnessLinks } from '../social';
import { sharedProfile } from '../../data/shared-profile';

const legalLinks = [
  { text: 'Open Source', href: '/attributions' },
  { text: 'Privacy Policy', href: '/privacy-policy' },
];

const contactRow = { display: 'flex', alignItems: 'center', gap: 1, '& svg': { fontSize: '1.2rem', color: space.ember } };

const FooterColumn = ({ title, children }: { title: string; children: ReactNode }) => (
  <Grid size={{ xs: 12, md: 4 }}>
    <Typography variant="h6" component="h2" sx={{ mb: 2, fontSize: '1rem', color: space.text }}>
      {title}
    </Typography>
    {children}
  </Grid>
);

const Footer = () => {
  return (
    <Box
      component="footer"
      sx={{
        backgroundColor: space.hull,
        borderTop: `1px solid ${space.line}`,
        color: space.textSoft,
        mt: 'auto',
        pt: 5,
        pb: 3,
      }}
    >
      <Container maxWidth="lg">
        <Grid container spacing={4} sx={{ mb: 4 }}>
          <FooterColumn title="Contact">
            {sharedProfile.location && (
              <Typography variant="body2" sx={{ ...contactRow, mb: 1 }}>
                <LocationOn aria-hidden />
                {sharedProfile.location}
              </Typography>
            )}
            {sharedProfile.email && (
              <Typography variant="body2" sx={contactRow}>
                <Email aria-hidden />
                <MuiLink href={`mailto:${sharedProfile.email}`} color="inherit" underline="hover">
                  {sharedProfile.email}
                </MuiLink>
              </Typography>
            )}
          </FooterColumn>

          <FooterColumn title="Social & Professional">
            <SocialLinksGroup links={socialLinks} />
          </FooterColumn>

          <FooterColumn title="Fitness">
            <SocialLinksGroup links={fitnessLinks} />
          </FooterColumn>
        </Grid>

        <Box
          sx={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            flexWrap: 'wrap',
            gap: 1,
            borderTop: `1px solid ${space.line}`,
            pt: 2,
          }}
        >
          <Typography variant="body2" sx={{ fontSize: '0.8rem' }}>
            © 2025 Benjamin Grauer. All rights reserved.
            {process.env.NEXT_PUBLIC_GIT_HASH && (
              <Box component="span" sx={{ ml: 1, opacity: 0.7 }}>
                ({process.env.NEXT_PUBLIC_GIT_HASH})
              </Box>
            )}
          </Typography>
          <Box sx={{ display: 'flex', gap: 2 }}>
            {legalLinks.map(({ text, href }) => (
              <MuiLink
                key={href}
                component={Link}
                href={href}
                underline="hover"
                sx={{ color: 'inherit', fontSize: '0.8rem', '&:hover': { color: space.text } }}
              >
                {text}
              </MuiLink>
            ))}
          </Box>
        </Box>
      </Container>
    </Box>
  );
};

export default Footer;
