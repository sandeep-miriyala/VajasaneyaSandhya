'use client';

import { ReactNode } from 'react';
import { ThemeProvider, CssBaseline } from '@mui/material';
import theme from '@/theme/muiTheme';
import { InstallAppProvider } from '@/components/InstallAppContext';

export default function ClientProviders({ children }: { children: ReactNode }) {
  return (
    <ThemeProvider theme={theme}>
      <CssBaseline />
      <InstallAppProvider>
        {children}
      </InstallAppProvider>
    </ThemeProvider>
  );
}
