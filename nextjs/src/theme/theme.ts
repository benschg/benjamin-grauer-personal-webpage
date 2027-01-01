'use client';

import { createTheme } from '@mui/material/styles';
import { chamfer, space } from './space';

declare module '@mui/material/styles' {
  interface Theme {
    status: {
      danger: string;
    };
  }

  interface ThemeOptions {
    status?: {
      danger?: string;
    };
  }
}

/** Surfaces that float above the page. */
const floating = {
  backgroundColor: space.hull,
  backgroundImage: 'none',
  border: `1px solid ${space.line}`,
};

const theme = createTheme({
  palette: {
    mode: 'dark',
    primary: {
      main: space.ember,
      dark: '#e06a2c',
      light: '#ffb08a',
      contrastText: space.void,
    },
    background: {
      default: space.void,
      paper: space.hull,
    },
    text: {
      primary: space.text,
      secondary: space.textSoft,
    },
    divider: space.line,
  },
  shape: {
    borderRadius: 0,
  },
  typography: {
    fontFamily: '"Quicksand", sans-serif',
    h1: {
      fontFamily: '"Orbitron", sans-serif',
      textTransform: 'uppercase',
      letterSpacing: '3px',
      fontWeight: 900,
    },
    h2: {
      fontFamily: '"Orbitron", sans-serif',
      textTransform: 'uppercase',
      letterSpacing: '2px',
      fontWeight: 700,
    },
    h3: {
      fontFamily: '"Orbitron", sans-serif',
      textTransform: 'uppercase',
      letterSpacing: '2px',
      fontWeight: 700,
    },
    h4: {
      fontFamily: '"Orbitron", sans-serif',
      textTransform: 'uppercase',
      letterSpacing: '2px',
      fontWeight: 700,
    },
    h5: {
      fontFamily: '"Orbitron", sans-serif',
      textTransform: 'uppercase',
      letterSpacing: '1px',
      fontWeight: 600,
    },
    h6: {
      fontFamily: '"Orbitron", sans-serif',
      textTransform: 'uppercase',
      letterSpacing: '1px',
      fontWeight: 600,
    },
    button: {
      fontFamily: '"Orbitron", sans-serif',
      textTransform: 'uppercase',
      letterSpacing: '1px',
      fontWeight: 600,
    },
    body1: {
      fontFamily: '"Quicksand", sans-serif',
      fontSize: '1rem',
      lineHeight: 1.6,
    },
    body2: {
      fontFamily: '"Quicksand", sans-serif',
      fontSize: '0.9rem',
      lineHeight: 1.6,
    },
  },
  components: {
    MuiButton: {
      styleOverrides: {
        root: {
          padding: '0.7rem 1.4rem',
          transition: 'background-color 0.2s ease, color 0.2s ease, border-color 0.2s ease',
        },
        contained: {
          clipPath: chamfer(10),
          boxShadow: 'none',
        },
        // Like the energy buttons: brown, and glowing once they are pointed at.
        containedPrimary: {
          backgroundColor: space.clay,
          color: space.text,
          '&:hover': { backgroundColor: space.ember, color: space.void },
        },
      },
    },
    MuiFab: {
      styleOverrides: {
        root: {
          borderRadius: 0,
          clipPath: chamfer(10),
          boxShadow: 'none',
          backgroundColor: space.clay,
          color: space.text,
          '&:hover': { backgroundColor: space.ember, color: space.void },
        },
      },
    },
    MuiToggleButton: {
      styleOverrides: {
        root: {
          borderColor: space.line,
          color: space.textSoft,
          '&.Mui-selected, &.Mui-selected:hover': { backgroundColor: space.ember, color: space.void },
        },
      },
    },
    MuiPaper: {
      styleOverrides: {
        // Without the lighter shade that the dark mode adds.
        root: { backgroundImage: 'none' },
      },
    },
    MuiCard: {
      styleOverrides: {
        root: { border: `1px solid ${space.line}` },
      },
    },
    MuiDialog: {
      styleOverrides: {
        paper: { ...floating, clipPath: chamfer(18) },
      },
    },
    MuiPopover: {
      styleOverrides: {
        paper: floating,
      },
    },
    MuiTooltip: {
      styleOverrides: {
        tooltip: { ...floating, color: space.text, fontSize: '0.8rem' },
        arrow: { color: space.hull },
      },
    },
    MuiOutlinedInput: {
      styleOverrides: {
        notchedOutline: { borderColor: space.line },
      },
    },
    MuiAppBar: {
      styleOverrides: {
        root: {
          backgroundColor: space.void,
          backgroundImage: 'none',
        },
      },
    },
  },
});

export default theme;
