'use client';

import { useState, useEffect } from 'react';
import { Box, Container, Typography } from '@mui/material';
import { LocationOn, Email, GitHub } from '@mui/icons-material';
import { sharedProfile } from '@/data/shared-profile';
import { space } from '@/theme/space';
import StravaIcon from '@/components/icons/StravaIcon';
import SteamIcon from '@/components/icons/SteamIcon';

interface SiteSettings {
  public_email: string | null;
  public_address: string | null;
}

const profiles = [
  { name: 'GitHub', url: sharedProfile.github, Icon: GitHub },
  { name: 'Strava', url: sharedProfile.strava, Icon: StravaIcon },
  { name: 'Steam', url: sharedProfile.steam, Icon: SteamIcon },
];

const row = { display: 'flex', alignItems: 'center', gap: 1, '& svg': { color: space.ember } };
const link = {
  ...row,
  transition: 'color 0.2s ease',
  '&:hover': { color: space.ember },
  '&:focus-visible': { outline: `2px solid ${space.ember}`, outlineOffset: '4px' },
};

/** The shelf below the hero: how to get in touch. */
const ContactShelf = () => {
  const [settings, setSettings] = useState<SiteSettings>({
    public_email: null,
    public_address: null,
  });

  useEffect(() => {
    const fetchSettings = async () => {
      try {
        const response = await fetch('/api/public-contact');
        if (response.ok) {
          const data = await response.json();
          setSettings({
            public_email: data.public_email,
            public_address: data.public_address,
          });
        }
      } catch (err) {
        console.error('Failed to fetch public contact:', err);
      }
    };
    fetchSettings();
  }, []);

  // Use public settings from DB, fallback to defaults
  const displayEmail = settings.public_email || sharedProfile.email;
  const displayAddress = settings.public_address || sharedProfile.location;

  return (
    <Box
      component="section"
      aria-labelledby="contact-title"
      sx={{
        position: 'relative',
        backgroundColor: space.hull,
        borderTop: `1px solid ${space.line}`,
        borderBottom: `1px solid ${space.line}`,
      }}
    >
      <Container
        maxWidth="lg"
        sx={{
          display: 'flex',
          flexWrap: 'wrap',
          alignItems: 'center',
          columnGap: { xs: 3, md: 4 },
          rowGap: 1.75,
          minHeight: { md: 95 },
          py: { xs: 3, md: 2 },
          fontWeight: 600,
          color: space.text,
        }}
      >
        <Typography
          id="contact-title"
          variant="h2"
          sx={{ fontSize: '1.05rem', letterSpacing: '0.04em', width: { xs: '100%', lg: 'auto' }, mr: { lg: 'auto' } }}
        >
          Get in Touch
        </Typography>
        <Box sx={{ ...row, width: { xs: '100%', sm: 'auto' } }}>
          <LocationOn aria-hidden />
          {displayAddress}
        </Box>
        <Box component="a" href={`mailto:${displayEmail}`} sx={{ ...link, width: { xs: '100%', sm: 'auto' } }}>
          <Email aria-hidden />
          {displayEmail}
        </Box>
        {profiles.map(({ name, url, Icon }) => (
          <Box key={name} component="a" href={url} target="_blank" rel="noopener noreferrer" sx={link}>
            <Icon aria-hidden />
            {name}
          </Box>
        ))}
      </Container>
    </Box>
  );
};

export default ContactShelf;
