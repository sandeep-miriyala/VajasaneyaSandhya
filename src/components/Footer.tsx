'use client';

import { useState, useEffect } from 'react';
import { Box, Typography } from '@mui/material';

// MATERIAL ICONS
import AccessTimeIcon from '@mui/icons-material/AccessTime';
import FavoriteIcon from '@mui/icons-material/Favorite';
import WbSunnyIcon from '@mui/icons-material/WbSunny';

export default function Footer() {
  const [currentTime, setCurrentTime] = useState(new Date());

  // Deploy time from Vercel env
  const deployTimestamp =
    typeof process !== 'undefined' && process.env.NEXT_PUBLIC_DEPLOY_TIME
      ? new Date(Number(process.env.NEXT_PUBLIC_DEPLOY_TIME))
      : null;

  // Update clock every 60 seconds
  useEffect(() => {
    const timer = setInterval(() => setCurrentTime(new Date()), 60000);
    return () => clearInterval(timer);
  }, []);

  const formattedDateTime = currentTime.toLocaleString('te-IN', {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
    hour12: false,
  });

  return (
    <Box
      component="footer"
      sx={{
        mt: 8,
        py: 5,
        textAlign: 'center',
        background: 'var(--bg)',
        color: 'var(--text)',
        borderTop: '1px solid var(--yellow-border)',
        boxShadow: 'inset 0 4px 12px var(--yellow-shadow)',
        transition: '0.3s ease',
        fontFamily: 'var(--font-main)',
      }}
    >
      {/* TIME DISPLAY */}
      <Typography
        variant="body1"
        fontWeight={700}
        sx={{
          opacity: 0.9,
          display: 'flex',
          justifyContent: 'center',
          alignItems: 'center',
          gap: 1,
          mb: 2,
        }}
      >
        <AccessTimeIcon fontSize="small" />
        ప్రస్తుత సమయం:
        <span style={{ color: 'var(--highlight)', fontWeight: 'bold' }}>
          {formattedDateTime}
        </span>
      </Typography>

      {/* MESSAGE */}
      <Typography
        variant="subtitle2"
        sx={{
          mt: 2,
          opacity: 0.8,
          fontStyle: 'italic',
          color: 'var(--text-dark)',
          display: 'flex',
          justifyContent: 'center',
          alignItems: 'center',
          gap: 1,
          letterSpacing: '0.5px',
        }}
      >
        <WbSunnyIcon fontSize="small" />
        సంధ్యావందనం చేయండి — చేయించండి
        <FavoriteIcon fontSize="small" sx={{ color: '#d32f2f' }} />
      </Typography>

      {/* COPYRIGHT */}
      <Typography
        variant="caption"
        sx={{
          mt: 3,
          display: 'block',
          opacity: 0.45,
        }}
      >
        © {new Date().getFullYear()} వాజసనేయీ సంధ్యావందనం • ఆధ్యాత్మిక సేవలో
      </Typography>
    </Box>
  );
}
