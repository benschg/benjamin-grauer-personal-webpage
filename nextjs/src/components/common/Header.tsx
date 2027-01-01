'use client';

import { useState } from 'react';
import { AppBar, Box, Toolbar, Typography, useMediaQuery, type Theme } from '@mui/material';
import Link from 'next/link';
import { MobileNavigation, navigationItems } from '../navigation';
import EnergyNavigation from '../home/energy/EnergyNavigation';

const Header = () => {
  const [mobileOpen, setMobileOpen] = useState(false);
  // An open menu would go on blocking the page after turning a phone to landscape.
  const isDesktop = useMediaQuery((theme: Theme) => theme.breakpoints.up('md'));

  const handleDrawerToggle = () => {
    setMobileOpen(!mobileOpen);
  };

  return (
    <>
      <AppBar position="sticky" elevation={0}>
        <Toolbar>
          <Typography
            variant="h6"
            component={Link}
            href="/"
            sx={{
              flexGrow: 1,
              textDecoration: 'none',
              color: 'inherit',
              fontFamily: '"Orbitron", sans-serif',
              fontWeight: 700,
              textTransform: 'uppercase',
              letterSpacing: '2px',
              fontSize: { xs: '1rem', md: '1.25rem' },
            }}
          >
            Benjamin Grauer
          </Typography>

          {/* The style sheet picks the menu, so that it is the right one before the script has loaded. */}
          <Box sx={{ display: { xs: 'none', md: 'block' } }}>
            <EnergyNavigation items={navigationItems} />
          </Box>
          <Box sx={{ display: { md: 'none' } }}>
            <MobileNavigation open={mobileOpen && !isDesktop} onToggle={handleDrawerToggle} />
          </Box>
        </Toolbar>
      </AppBar>
    </>
  );
};

export default Header;
