"use client";

import React, { useState, useEffect, useMemo } from "react";
import { Box, Typography, Stack, Chip, useTheme } from "@mui/material";
import AccessTimeIcon from "@mui/icons-material/AccessTime";
import WifiIcon from "@mui/icons-material/Wifi";
import WifiOffIcon from "@mui/icons-material/WifiOff";

function getSandhyaInfo(date: Date) {
  const hour = date.getHours();

  if (hour >= 4 && hour < 11)
    return { label: "🌅 ప్రాతః సంధ్య", color: "#f57c00" };

  if (hour >= 11 && hour < 16)
    return { label: "☀️ మాధ్యాహ్నిక సంధ్య", color: "#ef6c00" };

  if (hour >= 16 && hour < 20)
    return { label: "🌇 సాయంత్ర సంధ్య", color: "#8e24aa" };

  return { label: "🌙 రాత్రి కాలం", color: "#3949ab" };
}

const Footer: React.FC = () => {
  const theme = useTheme();

  const [currentTime, setCurrentTime] = useState<Date | null>(null);
  const [isOnline, setIsOnline] = useState<boolean | null>(null);

  useEffect(() => {
    const updateTime = () => setCurrentTime(new Date());
    updateTime();
    const interval = setInterval(updateTime, 30000);
    return () => clearInterval(interval);
  }, []);

  useEffect(() => {
    const updateStatus = () => setIsOnline(navigator.onLine);
    updateStatus();

    window.addEventListener("online", updateStatus);
    window.addEventListener("offline", updateStatus);

    return () => {
      window.removeEventListener("online", updateStatus);
      window.removeEventListener("offline", updateStatus);
    };
  }, []);

  // ✅ ALWAYS RUN HOOKS
  const formattedDateTime = useMemo(() => {
    if (!currentTime) return "";
    return currentTime.toLocaleString("te-IN", {
      weekday: "short",
      day: "numeric",
      month: "short",
      hour: "2-digit",
      minute: "2-digit",
      hour12: false,
    });
  }, [currentTime]);

  const sandhya = useMemo(() => {
    if (!currentTime) return { label: "", color: "" };
    return getSandhyaInfo(currentTime);
  }, [currentTime]);

  const year = currentTime?.getFullYear() ?? "";

  // ✅ CONDITION AFTER HOOKS
  if (!currentTime || isOnline === null) return null;

  return (
    <Box
      component="footer"
      sx={{
        py: 1.2,
        px: 2,
        borderTop: `1px solid ${theme.palette.divider}`,
      }}
    >
      <Stack direction="row" spacing={1} alignItems="center">
        <AccessTimeIcon fontSize="small" />

        <Typography variant="caption">{formattedDateTime}</Typography>

        <Typography variant="caption" sx={{ color: sandhya.color }}>
          {sandhya.label}
        </Typography>

        <Chip
          size="small"
          icon={
            isOnline ? (
              <WifiIcon fontSize="small" />
            ) : (
              <WifiOffIcon fontSize="small" />
            )
          }
          label={isOnline ? "ఆన్‌లైన్" : "ఆఫ్‌లైన్"}
          color={isOnline ? "success" : "warning"}
          variant="outlined"
        />

        <Typography variant="caption">
          © {year} వాజసనేయీ సంధ్యావందనం
        </Typography>
      </Stack>
    </Box>
  );
};

export default Footer;