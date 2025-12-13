'use client';

import { ThemeProvider } from '@mui/material/styles';
import CssBaseline from '@mui/material/CssBaseline';

import theme from '@/theme/muiTheme';
import { InstallAppProvider } from '@/components/InstallAppContext';

export default function ClientProviders({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <ThemeProvider theme={theme}>
      <CssBaseline />
      <InstallAppProvider>
        {children}
      </InstallAppProvider>
    </ThemeProvider>
  );
}
