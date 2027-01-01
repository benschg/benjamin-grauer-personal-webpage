'use client';

import { useState } from 'react';
import { AppBar, Toolbar, Typography, useTheme, useMediaQuery } from '@mui/material';
import Link from 'next/link';
import { DesktopNavigation, MobileNavigation, navigationItems } from '../navigation';
import EnergyNavigation from '../home/energy/EnergyNavigation';

interface HeaderProps {
  /** Dark bar without a shadow, for the space theme of the homepage. */
  dark?: boolean;
}

const Header = ({ dark = false }: HeaderProps) => {
  const [mobileOpen, setMobileOpen] = useState(false);
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down('md'));

  const handleDrawerToggle = () => {
    setMobileOpen(!mobileOpen);
  };

  return (
    <>
      <AppBar
        position="sticky"
        elevation={dark ? 0 : undefined}
        sx={
          dark
            ? {
                backgroundColor: '#0d0807',
                backgroundImage: 'none',
              }
            : undefined
        }
      >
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

          {/* Desktop Menu */}
          {!isMobile && (dark ? <EnergyNavigation items={navigationItems} /> : <DesktopNavigation />)}

          {/* Mobile Menu */}
          {isMobile && <MobileNavigation open={mobileOpen} onToggle={handleDrawerToggle} />}
        </Toolbar>
      </AppBar>
    </>
  );
};

export default Header;
