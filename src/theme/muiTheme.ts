'use client';

import { createTheme } from '@mui/material/styles';

const theme = createTheme({
  palette: {
    mode: 'light',
    primary: {
      main: '#20204f',
    },
    secondary: {
      main: '#d4a017',
    },
    background: {
      default: '#f7f5ef',
      paper: '#ffffff',
    },
  },
  typography: {
    fontFamily: [
      'Gurajada-Regular',
      'sans-serif',
    ].join(','),
  },
});

export default theme;
