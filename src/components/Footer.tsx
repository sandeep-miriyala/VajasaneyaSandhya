'use client';

import React, { useState, useEffect, useMemo } from 'react';
import { Box, Typography, Stack, Chip, useTheme } from '@mui/material';
import AccessTimeIcon from '@mui/icons-material/AccessTime';
import WifiIcon from '@mui/icons-material/Wifi';
import WifiOffIcon from '@mui/icons-material/WifiOff';

const FOOTER_YEAR = new Date().getFullYear();

function getSandhyaInfo(date: Date) {
  const hour = date.getHours();

  if (hour >= 4 && hour < 11)
    return { label: '🌅 ప్రాతః సంధ్య', color: '#f57c00' };

  if (hour >= 11 && hour < 16)
    return { label: '☀️ మాధ్యాహ్నిక సంధ్య', color: '#ef6c00' };

  if (hour >= 16 && hour < 20)
    return { label: '🌇 సాయంత్ర సంధ్య', color: '#8e24aa' };

  return { label: '🌙 రాత్రి కాలం', color: '#3949ab' };
}

const Footer: React.FC = () => {
  const theme = useTheme();
  const [currentTime, setCurrentTime] = useState<Date>(new Date());
  const [isOnline, setIsOnline] = useState<boolean>(
    typeof navigator !== 'undefined' ? navigator.onLine : true
  );

  /* -------- Time Update -------- */
  useEffect(() => {
    const interval = setInterval(() => {
      setCurrentTime(new Date());
    }, 30_000); // every 30 seconds

    return () => clearInterval(interval);
  }, []);

  /* -------- Online Status -------- */
  useEffect(() => {
    const updateStatus = () => setIsOnline(navigator.onLine);

    window.addEventListener('online', updateStatus);
    window.addEventListener('offline', updateStatus);

    return () => {
      window.removeEventListener('online', updateStatus);
      window.removeEventListener('offline', updateStatus);
    };
  }, []);

  const formattedDateTime = useMemo(() => {
    return currentTime.toLocaleString('te-IN', {
      weekday: 'short',
      day: 'numeric',
      month: 'short',
      hour: '2-digit',
      minute: '2-digit',
      hour12: false,
    });
  }, [currentTime]);

  const sandhya = useMemo(() => {
    return getSandhyaInfo(currentTime);
  }, [currentTime]);

  return (
    <Box
      component="footer"
      role="contentinfo"
      sx={{
        py: 1.2,
        px: 2,
        borderTop: `1px solid ${theme.palette.divider}`,
        background: `linear-gradient(to right, ${theme.palette.background.paper}, ${theme.palette.grey[50]})`,
        backdropFilter: 'blur(4px)',
      }}
    >
      <Stack
        direction={{ xs: 'column', sm: 'row' }}
        spacing={1}
        alignItems="center"
        justifyContent="space-between"
        maxWidth={800}
        mx="auto"
      >
        {/* TIME + SANDHYA */}
        <Stack
          direction="row"
          spacing={1}
          alignItems="center"
          aria-live="polite"
        >
          <AccessTimeIcon fontSize="small" color="action" />

          <Typography
            variant="caption"
            sx={{ fontWeight: 600 }}
          >
            {formattedDateTime}
          </Typography>

          <Typography
            variant="caption"
            sx={{
              fontWeight: 500,
              color: sandhya.color,
            }}
          >
            {sandhya.label}
          </Typography>
        </Stack>

        {/* ONLINE STATUS */}
        <Chip
          size="small"
          icon={
            isOnline ? (
              <WifiIcon fontSize="small" />
            ) : (
              <WifiOffIcon fontSize="small" />
            )
          }
          label={isOnline ? 'ఆన్‌లైన్' : 'ఆఫ్‌లైన్'}
          color={isOnline ? 'success' : 'warning'}
          variant="outlined"
          aria-live="polite"
        />

        {/* COPYRIGHT */}
        <Typography
          variant="caption"
          sx={{
            opacity: 0.7,
            whiteSpace: 'nowrap',
          }}
        >
          © {FOOTER_YEAR} వాజసనేయీ సంధ్యావందనం · యుక్తిశాల AI
        </Typography>
      </Stack>
    </Box>
  );
};

export default Footer;
