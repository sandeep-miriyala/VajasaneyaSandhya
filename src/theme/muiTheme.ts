'use client';

import { createTheme } from '@mui/material/styles';

const theme = createTheme({
  palette: {
    mode: 'light',
    primary: {
      main: '#8d6e63',
    },
    secondary: {
      main: '#f9a825',
    },
    background: {
      default: '#fff8e1',
      paper: '#ffffff',
    },
  },
  typography: {
    fontFamily: [
      'Inter',
      'Noto Sans Telugu',
      'Ramabhadra',
      'sans-serif',
    ].join(','),
  },
});

export default theme;
