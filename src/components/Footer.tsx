'use client';

import React, { useState, useEffect, useMemo } from 'react';
import { Box, Typography, Stack, Chip } from '@mui/material';
import AccessTimeIcon from '@mui/icons-material/AccessTime';
import WifiIcon from '@mui/icons-material/Wifi';
import WifiOffIcon from '@mui/icons-material/WifiOff';

const FOOTER_YEAR = new Date().getFullYear();

function getSandhyaLabel(date: Date): string {
  const hour = date.getHours();
  if (hour >= 4 && hour < 11) return '🌅 ప్రాతః సంధ్య';
  if (hour >= 11 && hour < 16) return '☀️ మాధ్యాహ్నిక సంధ్య';
  if (hour >= 16 && hour < 20) return '🌇 సాయంత్ర సంధ్య';
  return '🌙 రాత్రి కాలం';
}

const Footer: React.FC = () => {
  const [currentTime, setCurrentTime] = useState<Date | null>(null);
  const [isOnline, setIsOnline] = useState<boolean>(true);

  useEffect(() => {
    const update = () => setCurrentTime(new Date());
    update();
    const interval = setInterval(update, 60_000);
    return () => clearInterval(interval);
  }, []);

  useEffect(() => {
    const updateStatus = () => {
      if (typeof navigator !== 'undefined') {
        setIsOnline(navigator.onLine ?? true);
      }
    };
    updateStatus();
    if (typeof window !== 'undefined') {
      window.addEventListener('online', updateStatus);
      window.addEventListener('offline', updateStatus);
      return () => {
        window.removeEventListener('online', updateStatus);
        window.removeEventListener('offline', updateStatus);
      };
    }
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
        py: { xs: 1, sm: 1.2 },
        px: { xs: 1.5, sm: 2 },
        borderTop: '1px solid',
        borderColor: 'divider',
        backgroundColor: 'background.paper',
        boxShadow: '0 -2px 8px rgba(0,0,0,0.08)',
      }}
    >
      <Stack
        spacing={{ xs: 0.8, sm: 0.5 }}
        direction={{ xs: 'column', sm: 'row' }}
        alignItems={{ xs: 'center', sm: 'flex-start' }}
        justifyContent="space-between"
        maxWidth={600}
        mx="auto"
      >
        {/* TIME + SANDHYA */}
        <Stack
          direction={{ xs: 'column', sm: 'row' }}
          spacing={{ xs: 0.5, sm: 1 }}
          alignItems="center"
          flex={1}
        >
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.8 }}>
            <AccessTimeIcon 
              fontSize="small" 
              sx={{ color: 'text.secondary' }}
            />
            <Typography
              variant="caption"
              sx={{
                fontWeight: 600,
                color: 'text.primary',
                fontSize: { xs: '0.75rem', sm: '0.8rem' },
              }}
            >
              {formattedDateTime}
            </Typography>
          </Box>
          
          {sandhyaLabel && (
            <Typography
              variant="caption"
              sx={{
                fontWeight: 500,
                fontSize: { xs: '0.75rem', sm: '0.8rem' },
              }}
            >
              {sandhyaLabel}
            </Typography>
          )}
        </Stack>

        {/* STATUS CHIP */}
        <Chip
          size="small"
          icon={isOnline ? <WifiIcon fontSize="small" /> : <WifiOffIcon fontSize="small" />}
          label={isOnline ? 'ఆన్‌లైన్' : 'ఆఫ్‌లైన్'}
          color={isOnline ? 'success' : 'warning'}
          variant="outlined"
          sx={{
            fontSize: '0.7rem',
            height: 24,
            '& .MuiChip-label': { px: 0.8 },
          }}
        />

        {/* COPYRIGHT */}
        <Typography
          variant="caption"
          sx={{
            opacity: 0.7,
            fontSize: { xs: '0.7rem', sm: '0.75rem' },
            textAlign: { xs: 'center', sm: 'right' },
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
