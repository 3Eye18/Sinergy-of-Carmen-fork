import { createTheme } from '@mui/material/styles';

export { DRAWER_WIDTH, MINI_DRAWER_WIDTH } from '@/theme/constants';
export {
  getDrawerSxTransitionMixin,
  getDrawerWidthTransitionMixin,
} from '@/theme/mixins';

const FONT_FAMILY = '"Orbitron", "Rajdhani", "Inter", "Roboto", sans-serif';
const COLORS = {
  primary: {
    main: '#c41e3a',
    dark: '#a0172e',
    light: '#e74c3c',
    contrastText: '#ffffff',
  },
  secondary: {
    main: '#d4a574',
    light: '#e6c199',
    dark: '#b8934f',
    contrastText: '#0e0d0d',
  },
  success: {
    main: '#3d8b40',
    dark: '#2a5a2b',
    light: '#4caf50',
    contrastText: '#ffffff',
  },
  warning: {
    main: '#d99841',
    light: '#ffb866',
    dark: '#b67a2e',
    contrastText: '#000000',
  },
  error: {
    main: '#b23838',
    light: '#d35b5b',
    dark: '#7a2222',
    contrastText: '#ffffff',
  },
  info: {
    main: '#3a5d8c',
    light: '#5f82b0',
    dark: '#2a4061',
    contrastText: '#ffffff',
  },
};

export const theme = createTheme({
  typography: {
    fontFamily: FONT_FAMILY,
    h1: {
      fontSize: '2.5rem',
      fontWeight: 700,
      letterSpacing: '-0.02em',
      lineHeight: 1.2,
    },
    h2: {
      fontSize: '2rem',
      fontWeight: 600,
      lineHeight: 1.3,
    },
    h3: {
      fontSize: '1.75rem',
      fontWeight: 500,
      lineHeight: 1.4,
    },
    h4: {
      fontSize: '1.5rem',
      fontWeight: 500,
      lineHeight: 1.4,
    },
    h5: {
      fontSize: '1.25rem',
      fontWeight: 500,
      lineHeight: 1.5,
    },
    h6: {
      fontSize: '1rem',
      fontWeight: 500,
      lineHeight: 1.6,
    },
    body1: {
      fontSize: '1rem',
      lineHeight: 1.5,
      color: '#e6e6e6',
    },
    body2: {
      fontSize: '0.875rem',
      lineHeight: 1.43,
      color: '#b3b3b3',
    },
    button: {
      fontSize: '0.875rem',
      fontWeight: 700,
      letterSpacing: '0.05em',
      textTransform: 'none',
    },
  },

  colorSchemes: {
    light: {
      palette: {
        mode: 'light',
        primary: {
          main: '#4a90e2',
          dark: '#357abd',
          light: '#6ba3e8',
          contrastText: '#ffffff',
        },
        secondary: {
          main: '#9b59b6',
          light: '#b07cc7',
          dark: '#7d3c98',
          contrastText: '#ffffff',
        },
        success: COLORS.success,
        warning: COLORS.warning,
        error: COLORS.error,
        info: COLORS.info,
        background: {
          default: '#e8e4dc',
          paper: '#f5f3ed',
        },
        text: {
          primary: '#2c2416',
          secondary: '#5d4e37',
        },
        divider: '#d4c4a8',
      },
    },
    dark: {
      palette: {
        mode: 'dark',
        primary: {
          main: '#c41e3a',
          dark: '#a0172e',
          light: '#e74c3c',
          contrastText: '#ffffff',
        },
        secondary: {
          main: '#d4a574',
          light: '#e6c199',
          dark: '#b8934f',
          contrastText: '#0e0d0d',
        },
        success: COLORS.success,
        warning: COLORS.warning,
        error: COLORS.error,
        info: COLORS.info,
        background: {
          default: '#0e0d0d',
          paper: '#1a1a1a',
        },
        text: {
          primary: '#e6e6e6',
          secondary: '#b88d00',
        },
        divider: '#333333',
      },
    },
  },

  defaultColorScheme: 'dark',

  components: {
    MuiCssBaseline: {
      styleOverrides: {
        body: {
          paddingRight: '0 !important',
          overflow: 'visible !important',
        },
        '*': {
          '&::-webkit-scrollbar': {
            width: '8px',
            height: '8px',
          },
          '&::-webkit-scrollbar-track': {
            background: 'transparent',
          },
          '&::-webkit-scrollbar-thumb': {
            borderRadius: '4px',
            border: '1px solid transparent',
            backgroundClip: 'content-box',
            background: 'rgba(196, 30, 58, 0.3)',
            '&:hover': {
              border: '1px solid rgba(0, 0, 0, 0.1)',
              background: 'rgba(196, 30, 58, 0.5)',
            },
            '&:active': {
              border: '1px solid rgba(0, 0, 0, 0.2)',
              background: 'rgba(196, 30, 58, 0.7)',
            },
          },
          '&::-webkit-scrollbar-corner': {
            background: 'transparent',
          },
          scrollbarWidth: 'thin',
          scrollbarColor: 'rgba(196, 30, 58, 0.3) transparent',
        },
        '[data-mui-color-scheme="light"] *': {
          '&::-webkit-scrollbar-thumb': {
            background: 'rgba(74, 144, 226, 0.3)',
            '&:hover': {
              background: 'rgba(74, 144, 226, 0.5)',
            },
            '&:active': {
              background: 'rgba(74, 144, 226, 0.7)',
            },
          },
          scrollbarColor: 'rgba(74, 144, 226, 0.3) transparent',
        },
      },
    },
    MuiButton: {
      styleOverrides: {
        root: ({ theme }) => ({
          borderRadius: 0,
          border: `2px solid ${theme.palette.primary.main}`,
          backgroundColor:
            theme.palette.mode === 'dark' ? '#1a1a1a' : '#f5f5f5',
          color: theme.palette.primary.main,
          transition: 'all 0.15s ease-in-out',
          fontFamily: FONT_FAMILY,
          '&:hover': {
            backgroundColor:
              theme.palette.mode === 'dark' ? '#2a2a2a' : '#e0e0e0',
          },
          '&:active': {
            backgroundColor: theme.palette.mode === 'dark' ? '#000' : '#d0d0d0',
          },
          '&.Mui-disabled': {
            opacity: 0.5,
            borderColor: theme.palette.mode === 'dark' ? '#444' : '#ccc',
            color: theme.palette.mode === 'dark' ? '#777' : '#999',
          },
        }),
      },
    },
    MuiCard: {
      styleOverrides: {
        root: ({ theme }) => ({
          background:
            theme.palette.mode === 'dark'
              ? 'linear-gradient(145deg, #1c1c1c, #0f0f0f)'
              : 'linear-gradient(145deg, #ffffff, #f8f8f8)',
          border: `1px solid ${theme.palette.mode === 'dark' ? '#333' : '#e0e0e0'}`,
          borderRadius: 0,
        }),
      },
    },
    MuiPaper: {
      styleOverrides: {
        root: ({ theme }) => ({
          borderRadius: 0,
          backgroundColor: theme.palette.background.paper,
          border: `1px solid ${theme.palette.divider}`,
        }),
      },
    },
  },
});

export default theme;
