'use client';

import { useState, useEffect, useMemo } from 'react';
import { Box, Typography, Stack, Chip } from '@mui/material';

// ICONS
import AccessTimeIcon from '@mui/icons-material/AccessTime';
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

  /* ===== CLOCK ===== */
  useEffect(() => {
    const update = () => setCurrentTime(new Date());
    update();
    const interval = setInterval(update, 60_000);
    return () => clearInterval(interval);
  }, []);

  /* ===== ONLINE / OFFLINE ===== */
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

  const formattedDateTime = useMemo(() => {
    if (!currentTime) return '';
    return currentTime.toLocaleString('te-IN', {
      day: 'numeric',
      month: 'short',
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
        mt: 0,            
        py: 0.6,              
        px: 1,
        borderTop: '1px solid',
        borderColor: 'divider',
        backgroundColor: 'background.default',
      }}
    >
      <Stack spacing={0.3} alignItems="center">

        {/* LINE 1 */}
        <Typography
          variant="caption"
          sx={{
            display: 'flex',
            alignItems: 'center',
            gap: 0.6,
            fontWeight: 600,
            whiteSpace: 'nowrap',
          }}
        >
          <AccessTimeIcon fontSize="inherit" />
          {formattedDateTime} • {sandhyaLabel}
          <Chip
            size="small"
            icon={isOnline ? <WifiIcon /> : <WifiOffIcon />}
            label={isOnline ? 'ఆన్‌లైన్' : 'ఆఫ్‌లైన్'}
            color={isOnline ? 'success' : 'warning'}
            variant="outlined"
            sx={{ ml: 0.5 }}
          />
        </Typography>

    
        <Typography variant="caption" sx={{ opacity: 0.6 }}>
          © {new Date().getFullYear()} వాజసనేయీ సంధ్యావందనం |
          యుక్తిశాల AI ప్రయోగశాల సమర్పణ |ఆఫ్‌లైన్ | గోప్యత | ఓపెన్ సోర్స్
        </Typography>

      </Stack>
    </Box>
  );
}
