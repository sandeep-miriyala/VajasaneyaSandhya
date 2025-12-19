'use client';

import { useState, useEffect, useMemo } from 'react';
import { Box, Typography, Stack, Divider, Chip } from '@mui/material';

// MUI ICONS
import AccessTimeIcon from '@mui/icons-material/AccessTime';
import FavoriteIcon from '@mui/icons-material/Favorite';
import WbSunnyIcon from '@mui/icons-material/WbSunny';
import WifiIcon from '@mui/icons-material/Wifi';
import WifiOffIcon from '@mui/icons-material/WifiOff';

/* ===== Sandhya Logic ===== */
function getSandhyaLabel(date: Date) {
  const hour = date.getHours();
  if (hour >= 4 && hour < 11) return '🌅 ప్రాతః సంధ్య';
  if (hour >= 11 && hour < 16) return '☀️ మాధ్యాహ్నిక సంధ్య';
  if (hour >= 16 && hour < 20) return '🌇 సాయంత్ర సంధ్య';
  return '🌙 రాత్రి కాలం';
}

export default function Footer() {
  const [currentTime, setCurrentTime] = useState<Date | null>(null);
  const [isOnline, setIsOnline] = useState(true);

  /* ===== BUILD INFO (Vercel-safe) ===== */
  const commitHash = process.env.NEXT_PUBLIC_VERCEL_GIT_COMMIT_SHA ?? null;
  const buildTimeRaw = process.env.NEXT_PUBLIC_DEPLOY_TIME ?? null;

  const buildDate = buildTimeRaw
    ? new Date(Number(buildTimeRaw))
    : null;

  const appVersion = commitHash
    ? `v1.1 (${commitHash.slice(0, 7)})`
    : 'v1.1';

  /* ===== Clock (minute aligned, memory-safe) ===== */
  useEffect(() => {
    let interval: NodeJS.Timeout;

    const update = () => setCurrentTime(new Date());
    update();

    const now = new Date();
    const delay = (60 - now.getSeconds()) * 1000;

    const timeout = setTimeout(() => {
      update();
      interval = setInterval(update, 60_000);
    }, delay);

    return () => {
      clearTimeout(timeout);
      if (interval) clearInterval(interval);
    };
  }, []);

  /* ===== Online / Offline ===== */
  useEffect(() => {
    const updateStatus = () => setIsOnline(navigator.onLine);
    updateStatus();

    window.addEventListener('online', updateStatus);
    window.addEventListener('offline', updateStatus);

    return () => {
      window.removeEventListener('online', updateStatus);
      window.removeEventListener('offline', updateStatus);
    };
  }, []);

  /* ===== Format Time ===== */
  const formattedDateTime = useMemo(() => {
    if (!currentTime) return '';
    return currentTime.toLocaleString('te-IN', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
      hour12: false,
    });
  }, [currentTime]);

  const sandhyaLabel = useMemo(() => {
    if (!currentTime) return '';
    return getSandhyaLabel(currentTime);
  }, [currentTime]);

  return (
    <Box
      component="footer"
      role="contentinfo"
      sx={{
        mt: 8,
        py: { xs: 4, md: 5 },
        px: 2,
        textAlign: 'center',
        backgroundColor: 'background.default',
        color: 'text.primary',
        borderTop: '1px solid',
        borderColor: 'divider',
      }}
    >
      <Stack spacing={2.2} alignItems="center">

        {/* ===== TIME ===== */}
        <Typography
          variant="body2"
          fontWeight={600}
          sx={{ display: 'flex', alignItems: 'center', gap: 1 }}
        >
          <AccessTimeIcon fontSize="small" sx={{ opacity: 0.7 }} />
          ప్రస్తుత సమయం:
          <Box component="span" sx={{ fontWeight: 700, ml: 0.5 }}>
            {formattedDateTime}
          </Box>
        </Typography>

        {/* ===== SANDHYA ===== */}
        <Typography
          variant="body2"
          sx={{ fontWeight: 600, color: 'secondary.main' }}
        >
          ప్రస్తుత సంధ్యా కాలం: {sandhyaLabel}
        </Typography>

        {/* ===== ONLINE / OFFLINE ===== */}
        <Chip
          size="small"
          icon={isOnline ? <WifiIcon /> : <WifiOffIcon />}
          label={isOnline ? 'ఆన్‌లైన్' : 'ఆఫ్‌లైన్'}
          color={isOnline ? 'success' : 'warning'}
          variant="outlined"
          aria-live="polite"
        />

        <Divider sx={{ width: '60%', maxWidth: 320 }} />

        {/* ===== MESSAGE ===== */}
        <Typography
          variant="subtitle2"
          sx={{ fontStyle: 'italic', display: 'flex', gap: 1 }}
        >
          <WbSunnyIcon fontSize="small" sx={{ color: 'warning.main' }} />
          సంధ్యావందనం చేయండి — చేయించండి
          <FavoriteIcon fontSize="small" sx={{ color: 'error.light' }} />
        </Typography>

        {/* ===== COPYRIGHT ===== */}
        <Typography variant="caption" sx={{ opacity: 0.85 }}>
          © {new Date().getFullYear()} వాజసనేయీ సంధ్యావందనం • ఆధ్యాత్మిక సేవలో
        </Typography>

        {/* ===== BUILD INFO ===== */}
        {buildDate && (
          <>
            <Typography variant="caption" sx={{ opacity: 0.45 }}>
              చివరి బిల్డ్:
              {' '}
              {buildDate.toLocaleString('te-IN', {
                year: 'numeric',
                month: 'long',
                day: 'numeric',
                hour: '2-digit',
                minute: '2-digit',
                hour12: false,
              })}
            </Typography>

            <Typography variant="caption" sx={{ opacity: 0.45 }}>
              వెర్షన్: {appVersion}
            </Typography>
          </>
        )}
      </Stack>
    </Box>
  );
}
