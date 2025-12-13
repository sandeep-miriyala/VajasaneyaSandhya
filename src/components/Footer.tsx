'use client';

import { useState, useEffect, useMemo } from 'react';
import { Box, Typography, Stack, Divider } from '@mui/material';

// MATERIAL ICONS
import AccessTimeIcon from '@mui/icons-material/AccessTime';
import FavoriteIcon from '@mui/icons-material/Favorite';
import WbSunnyIcon from '@mui/icons-material/WbSunny';

export default function Footer() {
  const [currentTime, setCurrentTime] = useState<Date | null>(null);

  /* ===== Safe deploy time (optional) ===== */
  const deployTimestamp =
    typeof process !== 'undefined' && process.env.NEXT_PUBLIC_DEPLOY_TIME
      ? new Date(Number(process.env.NEXT_PUBLIC_DEPLOY_TIME))
      : null;

  /* ===== Clock update ===== */
  useEffect(() => {
    if (typeof window === 'undefined') return;

    setCurrentTime(new Date()); // initial
    const timer = setInterval(() => setCurrentTime(new Date()), 60_000);
    return () => clearInterval(timer);
  }, []);

  /* ===== Format time (memoized) ===== */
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
      <Stack spacing={2} alignItems="center">

        {/* ===== TIME DISPLAY ===== */}
        <Typography
          variant="body1"
          fontWeight={600}
          sx={{
            display: 'flex',
            alignItems: 'center',
            gap: 1,
            opacity: 0.9,
          }}
        >
          <AccessTimeIcon fontSize="small" />
          ప్రస్తుత సమయం:
          <Box component="span" sx={{ fontWeight: 700, color: 'primary.main' }}>
            {formattedDateTime}
          </Box>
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
            letterSpacing: '0.4px',
          }}
        >
          <WbSunnyIcon fontSize="small" />
          సంధ్యావందనం చేయండి — చేయించండి
          <FavoriteIcon fontSize="small" sx={{ color: 'error.main' }} />
        </Typography>

        {/* ===== COPYRIGHT ===== */}
        <Typography
          variant="caption"
          sx={{ opacity: 0.5 }}
        >
          © {new Date().getFullYear()} వాజసనేయీ సంధ్యావందనం • ఆధ్యాత్మిక సేవలో
        </Typography>

        {/* ===== DEPLOY INFO (optional) ===== */}
        {deployTimestamp && (
          <Typography variant="caption" sx={{ opacity: 0.35 }}>
            చివరి నవీకరణ: {deployTimestamp.toLocaleDateString('te-IN')}
          </Typography>
        )}

      </Stack>
    </Box>
  );
}
