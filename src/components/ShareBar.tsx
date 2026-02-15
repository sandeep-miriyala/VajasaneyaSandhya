"use client";

import React from "react";
import { IconButton, Stack } from "@mui/material";
import WhatsAppIcon from "@mui/icons-material/WhatsApp";
import TelegramIcon from "@mui/icons-material/Telegram";
import DownloadIcon from "@mui/icons-material/Download";
import html2canvas from "html2canvas";

type Props = {
  targetRef: React.RefObject<HTMLDivElement | null>;
};

export default function ShareButtons({ targetRef }: Props) {

  const isMobile = typeof window !== "undefined" &&
    /Android|iPhone|iPad|iPod/i.test(navigator.userAgent);

  /* ================= Generate Optimized Image ================= */

  const generateImage = async (): Promise<Blob | null> => {
    if (!targetRef.current) return null;

    const element = targetRef.current;

    // Ensure fonts are loaded
    await new Promise((r) => setTimeout(r, 150));

    const canvas = await html2canvas(element, {
      scale: isMobile ? 1.8 : 2, // Slightly lighter on mobile
      backgroundColor: "#ffffff",
      useCORS: true,
      scrollX: 0,
      scrollY: -window.scrollY,
    });

    return new Promise((resolve) => {
      canvas.toBlob((blob) => resolve(blob), "image/png", 0.95);
    });
  };

  /* ================= Download ================= */

  const downloadPng = async () => {
    const blob = await generateImage();
    if (!blob) return;

    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = "vedic-mantra.png";
    link.click();
    URL.revokeObjectURL(url);
  };

  /* ================= Share ================= */

  const shareImage = async () => {
    const blob = await generateImage();
    if (!blob) return;

    const file = new File([blob], "vedic-mantra.png", {
      type: "image/png",
    });

    // Native mobile share
    if (navigator.canShare && navigator.canShare({ files: [file] })) {
      await navigator.share({
        files: [file],
        title: "Vedic Mantra",
        text: "🙏 Vedic Mantra",
      });
    } else {
      downloadPng(); // fallback
    }
  };

  return (
    <Stack
      direction="row"
      spacing={1}
      justifyContent="center"
      sx={{ my: 2, flexWrap: "wrap" }}
    >
      <IconButton color="success" onClick={shareImage}>
        <WhatsAppIcon />
      </IconButton>

      <IconButton color="primary" onClick={shareImage}>
        <TelegramIcon />
      </IconButton>

      <IconButton color="secondary" onClick={downloadPng}>
        <DownloadIcon />
      </IconButton>
    </Stack>
  );
}
