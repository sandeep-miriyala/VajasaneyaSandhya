"use client";

import React, { useCallback } from "react";

import {
  IconButton,
  Stack,
  Tooltip,
} from "@mui/material";

import WhatsAppIcon from "@mui/icons-material/WhatsApp";
import XIcon from "@mui/icons-material/X";
import DownloadIcon from "@mui/icons-material/Download";
import PrintIcon from "@mui/icons-material/Print";

import html2canvas from "html2canvas";

type Props = {
  targetRef: React.RefObject<HTMLDivElement | null>;
};

/* 📐 Export Sizes */
const SOCIAL_SIZE = 1080;

const A4_WIDTH = 2480;

const A4_HEIGHT = 3508;

export default function ShareBarPoem({
  targetRef,
}: Props) {

  /* 📝 Shared Telugu Text */
  const SHARE_TEXT =
    "వాజసనేయీ సంధ్యావందనం\n" +
    "సంధ్యావందనం చేయండి — చేయించండి — ఉపదేశించండి.\n\n" +
    "🌐 https://vajasaneyasandhya.vercel.app/";

  /* 🖼 Generate PNG */
  const generateImage = useCallback(
    async (
      mode: "social" | "a4"
    ) => {

      if (!targetRef.current) {
        return null;
      }

      /* Wait for fonts */
      if (document.fonts?.ready) {
        await document.fonts.ready;
      }

      const isA4 = mode === "a4";

      const canvas = await html2canvas(
        targetRef.current,
        {
          backgroundColor: "#ffffff",
          scale: 2,
          useCORS: true,
          scrollX: 0,
          scrollY: 0,

          onclone: (_, doc) => {

            const root =
              doc.querySelector(
                "[data-poster-root]"
              ) as HTMLElement | null;

            const body =
              doc.querySelector(
                "[data-poster-body]"
              ) as HTMLElement | null;

            if (!root || !body) {
              return;
            }

            Object.assign(root.style, {
              width: isA4
                ? `${A4_WIDTH}px`
                : `${SOCIAL_SIZE}px`,

              height: isA4
                ? `${A4_HEIGHT}px`
                : `${SOCIAL_SIZE}px`,

              display: "flex",
              justifyContent: "center",
              alignItems: "center",
              background: "#ffffff",
            });

            Object.assign(body.style, {
              width: "100%",
              height: "100%",
              maxWidth: isA4
                ? "1800px"
                : "900px",

              padding: isA4
                ? "200px 180px"
                : "80px 72px",

              boxSizing: "border-box",
              display: "flex",
              flexDirection: "column",
              justifyContent: "space-between",
              alignItems: "center",
              textAlign: "center",
              fontFamily:
                "var(--telugu-font-family)",
            });
          },
        }
      );

      return canvas.toDataURL(
        "image/png"
      );
    },
    [targetRef]
  );

  /* ⬇️ Download PNG */
  const download = async (
    mode: "social" | "a4"
  ) => {

    const image =
      await generateImage(mode);

    if (!image) return;

    const link =
      document.createElement("a");

    link.href = image;

    link.download =
      mode === "a4"
        ? "vajasaneyasandhya-a4.png"
        : "vajasaneyasandhya-poem.png";

    link.click();
  };

  /* 📤 Share */
  const share = async () => {

    const image =
      await generateImage("social");

    if (!image) return;

    const blob = await (
      await fetch(image)
    ).blob();

    const file = new File(
      [blob],
      "vajasaneyasandhya.png",
      {
        type: "image/png",
      }
    );

    /* Native share */
    if (
      navigator.canShare?.({
        files: [file],
      })
    ) {

      await navigator.share({
        files: [file],
        title: "వాజసనేయీ సంధ్యావందనం",
        text: SHARE_TEXT,
      });

    } else {

      /* Fallback */
      download("social");
    }
  };


  const shareOnX = async () => {

    const image =
      await generateImage("social");

    if (!image) return;

    /* Download image */
    const link =
      document.createElement("a");

    link.href = image;

    link.download =
      "vajasaneyasandhya.png";

    link.click();

    /* Open X */
   const text =
  encodeURIComponent(
    "వాజసనేయీ సంధ్యావందనం\n" +
    "సంధ్యావందనం చేయండి — చేయించండి — ఉపదేశించండి.\n\n" +
    "🌐 https://vajasaneyasandhya.vercel.app/"
  );

    window.open(
      `https://x.com/intent/tweet?text=${text}`,
      "_blank",
      "noopener,noreferrer"
    );
  };

  return (
  <Stack
    direction="row"
    spacing={2}
    justifyContent="center"
    alignItems="center"
    flexWrap="wrap"
    sx={{
      position: "fixed",
      bottom: 16,
      left: 16,
      right: 16,
      zIndex: 999,
      padding: "12px 16px",
      borderRadius: "24px",
      backdropFilter: "blur(14px)",
      background:
        "rgba(255,255,255,0.88)",
      boxShadow:
        "0 8px 24px rgba(0,0,0,0.12)",
      paddingBottom:
        "env(safe-area-inset-bottom)",
    }}
  >

    {/* WhatsApp */}
    <IconButton
      color="success"
      onClick={share}
      size="large"
      sx={{
        width: 72,
        height: 72,
        borderRadius: "20px",
        background:
          "rgba(37,211,102,0.08)",
        display: "flex",
        flexDirection: "column",
        gap: 0.5,

        "&:hover": {
          background:
            "rgba(37,211,102,0.15)",
        },
      }}
    >
      <WhatsAppIcon fontSize="medium" />

      <span
        style={{
          fontSize: 11,
          fontWeight: 600,
        }}
      >
        Share
      </span>
    </IconButton>

    {/* X */}
    <IconButton
      onClick={shareOnX}
      size="large"
      sx={{
        width: 72,
        height: 72,
        borderRadius: "20px",
        background:
          "rgba(0,0,0,0.05)",
        display: "flex",
        flexDirection: "column",
        gap: 0.5,

        "&:hover": {
          background:
            "rgba(0,0,0,0.10)",
        },
      }}
    >
      <XIcon fontSize="medium" />

      <span
        style={{
          fontSize: 11,
          fontWeight: 600,
        }}
      >
        Post
      </span>
    </IconButton>

    {/* Download */}
    <IconButton
      color="secondary"
      onClick={() =>
        download("social")
      }
      size="large"
      sx={{
        width: 72,
        height: 72,
        borderRadius: "20px",
        background:
          "rgba(156,39,176,0.08)",
        display: "flex",
        flexDirection: "column",
        gap: 0.5,

        "&:hover": {
          background:
            "rgba(156,39,176,0.15)",
        },
      }}
    >
      <DownloadIcon fontSize="medium" />

      <span
        style={{
          fontSize: 11,
          fontWeight: 600,
        }}
      >
        Save
      </span>
    </IconButton>

    {/* Print */}
    <IconButton
      color="primary"
      onClick={() =>
        download("a4")
      }
      size="large"
      sx={{
        width: 72,
        height: 72,
        borderRadius: "20px",
        background:
          "rgba(25,118,210,0.08)",
        display: "flex",
        flexDirection: "column",
        gap: 0.5,

        "&:hover": {
          background:
            "rgba(25,118,210,0.15)",
        },
      }}
    >
      <PrintIcon fontSize="medium" />

      <span
        style={{
          fontSize: 11,
          fontWeight: 600,
        }}
      >
        Print
      </span>
    </IconButton>

  </Stack>
);
}