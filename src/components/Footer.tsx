'use client';

import { useState, useEffect, useMemo } from 'react';
import { Box, Typography, Stack, Divider } from '@mui/material';

// MUI ICONS
import AccessTimeIcon from '@mui/icons-material/AccessTime';
import FavoriteIcon from '@mui/icons-material/Favorite';
import WbSunnyIcon from '@mui/icons-material/WbSunny';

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

  /* ===== VERCEL AUTO GIT INFO (ONE FILE ONLY) ===== */
  const commitHash =
    process.env.NEXT_PUBLIC_VERCEL_GIT_COMMIT_SHA ?? null;

  const appVersion = commitHash
    ? `v1.1 (${commitHash.slice(0, 7)})`
    : 'v1.1';

  // Build time ≈ Deploy time
  const deployTimestamp = commitHash ? new Date() : null;

  /* ===== Clock (minute aligned) ===== */
  useEffect(() => {
    if (typeof window === 'undefined') return;

    const update = () => setCurrentTime(new Date());
    update();

    const now = new Date();
    const delay = (60 - now.getSeconds()) * 1000;

    const timeout = setTimeout(() => {
      update();
      const interval = setInterval(update, 60_000);
      return () => clearInterval(interval);
    }, delay);

    return () => clearTimeout(timeout);
  }, []);

  /* ===== Format Date & Time ===== */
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

  /* ===== Sandhya Label ===== */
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
          sx={{
            display: 'flex',
            alignItems: 'center',
            gap: 1,
            opacity: 0.9,
          }}
        >
          <AccessTimeIcon fontSize="small" sx={{ opacity: 0.7 }} />
          ప్రస్తుత సమయం:
          <Box
            component="span"
            sx={{ fontWeight: 700, color: 'primary.main', ml: 0.5 }}
          >
            {formattedDateTime}
          </Box>
        </Typography>

        {/* ===== SANDHYA ===== */}
        <Typography
          variant="body2"
          sx={{
            fontWeight: 600,
            letterSpacing: '0.3px',
            color: 'secondary.main',
          }}
        >
          ప్రస్తుత సంధ్యా కాలం: {sandhyaLabel}
        </Typography>

        <Divider sx={{ width: '60%', maxWidth: 320 }} />

        {/* ===== MESSAGE ===== */}
        <Typography
          variant="subtitle2"
          sx={{
            fontStyle: 'italic',
            opacity: 0.85,
            display: 'flex',
            alignItems: 'center',
            gap: 1,
          }}
        >
          <WbSunnyIcon fontSize="small" sx={{ color: 'warning.main' }} />
          సంధ్యావందనం చేయండి — చేయించండి
          <FavoriteIcon fontSize="small" sx={{ color: 'error.light' }} />
        </Typography>

        {/* ===== COPYRIGHT ===== */}
        <Typography variant="caption" sx={{ opacity: 0.85 }}>
          © {new Date().getFullYear()} వాజసనేయీ సంధ్యావందనం • ఆధ్యాత్మిక సేవలో
        </Typography>

        {/* ===== AUTO DEPLOY INFO ===== */}
        {deployTimestamp && (
          <>
            <Typography variant="caption" sx={{ opacity: 0.35 }}>
              చివరి నవీకరణ:{' '}
              {deployTimestamp.toLocaleDateString('te-IN', {
                year: 'numeric',
                month: 'long',
                day: 'numeric',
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
