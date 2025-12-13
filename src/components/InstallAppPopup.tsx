'use client';

import { useEffect, useMemo } from 'react';
import {
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Button,
  Typography,
  Stack,
} from '@mui/material';

import InstallMobileIcon from '@mui/icons-material/InstallMobile';
import CloseIcon from '@mui/icons-material/Close';

import { usePWAInstallPrompt } from './usePWAInstallPrompt';
import { useInstallApp } from './InstallAppContext';

interface NavigatorWithStandalone extends Navigator {
  standalone?: boolean;
}

export default function InstallAppPopup() {
  const { canInstall, promptInstall, isInstalled: pwaInstalled } =
    usePWAInstallPrompt();

  const { open, closeInstall } = useInstallApp();

  /* ---------- Detect already installed ---------- */
  const isAlreadyInstalled = useMemo(() => {
    if (typeof window === 'undefined') return false;

    return (
      pwaInstalled ||
      window.matchMedia('(display-mode: standalone)').matches ||
      (window.navigator as NavigatorWithStandalone).standalone === true
    );
  }, [pwaInstalled]);

  /* ---------- Auto-close after install ---------- */
  useEffect(() => {
    if (typeof window === 'undefined') return;

    const handleInstalled = () => {
      closeInstall();
    };

    window.addEventListener('appinstalled', handleInstalled);
    return () => window.removeEventListener('appinstalled', handleInstalled);
  }, [closeInstall]);

  /* ---------- Do not render if not needed ---------- */
  if (!open || !canInstall || isAlreadyInstalled) return null;

  return (
    <Dialog
      open={open}
      onClose={closeInstall}
      maxWidth="xs"
      fullWidth
      aria-labelledby="install-app-title"
    >
      <DialogTitle
        id="install-app-title"
        sx={{ display: 'flex', alignItems: 'center', gap: 1 }}
      >
        <InstallMobileIcon color="primary" />
        యాప్‌ను ఇన్‌స్టాల్ చేయాలా?
      </DialogTitle>

      <DialogContent>
        <Stack spacing={1}>
          <Typography variant="body1">
            ఈ యాప్‌ను ఇన్‌స్టాల్ చేస్తే
          </Typography>
          <Typography variant="body2" color="text.secondary">
            • వేగంగా ఓపెన్ అవుతుంది  
            • ఆఫ్‌లైన్‌లో కూడా పనిచేస్తుంది  
            • హోమ్ స్క్రీన్ నుంచే ఉపయోగించవచ్చు
          </Typography>
        </Stack>
      </DialogContent>

      <DialogActions sx={{ px: 3, pb: 2 }}>
        <Button
          onClick={closeInstall}
          startIcon={<CloseIcon />}
          color="inherit"
        >
          తర్వాత
        </Button>

        <Button
          variant="contained"
          onClick={() => {
            promptInstall();
            closeInstall();
          }}
          startIcon={<InstallMobileIcon />}
        >
          Install
        </Button>
      </DialogActions>
    </Dialog>
  );
}
