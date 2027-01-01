'use client';

import { Box, IconButton, Drawer, List, ListItem, ListItemButton, Typography } from '@mui/material';
import { Menu as MenuIcon, Close as CloseIcon } from '@mui/icons-material';
import Link from 'next/link';
import { space } from '@/theme/space';
import { navigationItems } from './NavigationLinks';
import type { NavItem } from './NavItem';

interface MobileNavigationProps {
  open: boolean;
  onToggle: () => void;
  items?: NavItem[];
}

const MobileNavigation = ({ open, onToggle, items = navigationItems }: MobileNavigationProps) => {
  return (
    <>
      {/* Mobile Menu Button */}
      <IconButton color="inherit" aria-label="open drawer" edge="end" onClick={onToggle}>
        <MenuIcon />
      </IconButton>

      {/* Mobile Drawer */}
      <Drawer
        variant="temporary"
        anchor="right"
        open={open}
        onClose={onToggle}
        ModalProps={{
          keepMounted: true,
        }}
        sx={{
          display: { xs: 'block', md: 'none' },
          '& .MuiDrawer-paper': {
            boxSizing: 'border-box',
            width: 'min(320px, 86vw)',
            backgroundColor: space.void,
            borderLeft: `1px solid ${space.line}`,
          },
        }}
      >
        <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', minHeight: 56, pl: 3, pr: 1.5 }}>
          <Typography variant="h6" component="p" sx={{ fontSize: '1rem', color: space.textSoft }}>
            Menu
          </Typography>
          <IconButton color="inherit" aria-label="close drawer" onClick={onToggle}>
            <CloseIcon />
          </IconButton>
        </Box>
        <List disablePadding>
          {items.map((item) => (
            <ListItem key={item.text} disablePadding sx={{ borderTop: `1px solid ${space.line}` }}>
              <ListItemButton
                component={Link}
                href={item.href}
                onClick={onToggle}
                sx={{
                  px: 3,
                  py: 2.5,
                  fontFamily: '"Orbitron", sans-serif',
                  fontSize: '1.15rem',
                  fontWeight: 700,
                  letterSpacing: '0.04em',
                  textTransform: 'uppercase',
                  '&:hover, &.Mui-focusVisible': { color: space.ember },
                }}
              >
                {item.text}
              </ListItemButton>
            </ListItem>
          ))}
        </List>
      </Drawer>
    </>
  );
};

export default MobileNavigation;
