"use client";

import React, { useCallback } from "react";
import { IconButton, Stack, Tooltip } from "@mui/material";
import WhatsAppIcon from "@mui/icons-material/WhatsApp";
import DownloadIcon from "@mui/icons-material/Download";
import html2canvas from "html2canvas";

type Props = {
  targetRef: React.RefObject<HTMLDivElement | null>;
};

/* Sizes */
const SOCIAL_SIZE = 1080;
const A4_WIDTH = 2480;
const A4_HEIGHT = 3508;

// Temple teal — same tokens as PoemCardNew.tsx / poemPoster.ts
const POSTER_BG = "#F0F7F5";
const POSTER_BORDER = "#0F4C43";

// FIX: html2canvas renders its internal clone inside an iframe whose default
// width is the ACTUAL device window width — not the 900px/1800px we force
// onto root.style below. Since PoemCardNew.tsx now has textAlign switch at
// the md breakpoint (900px in MUI's default theme), a phone user's capture
// would otherwise evaluate at their real ~375px width and get the mobile
// left-aligned style baked into the exported PNG, while a desktop user gets
// the centered style — two different-looking posters for the same poem.
// Forcing windowWidth here makes every export render at the md breakpoint
// regardless of the device that triggered it.
const CAPTURE_WINDOW_WIDTH = 1280;

export default function ShareButtons({ targetRef }: Props) {

  /* 🔹 Shared Telugu Text */
 const SHARE_TEXT =
    "వాజసనేయీ సంధ్యావందనం\n" +
    "సంధ్యావందనం చేయండి — చేయించండి — ఉపదేశించండి.\n\n" +
    "🌐 https://vajasaneyasandhya.vercel.app/";

  /* 🖼 Generate Image */
  const generateImage = useCallback(
    async (mode: "social" | "a4") => {
      if (!targetRef.current) return null;

      if (document.fonts?.ready) {
        await document.fonts.ready;
      }

      const isA4 = mode === "a4";

      const canvas = await html2canvas(targetRef.current, {
        backgroundColor: POSTER_BG, // was "#ffffff"
        scale: 2,
        useCORS: true,
        scrollX: 0,
        scrollY: 0,
        windowWidth: CAPTURE_WINDOW_WIDTH, // NEW — see comment above

        onclone: (_, doc) => {
          const root = doc.querySelector(
            "[data-poster-root]"
          ) as HTMLElement | null;

          const body = doc.querySelector(
            "[data-poster-body]"
          ) as HTMLElement | null;

          if (!root || !body) return;

          Object.assign(root.style, {
            width: isA4 ? `${A4_WIDTH}px` : `${SOCIAL_SIZE}px`,
            height: isA4 ? `${A4_HEIGHT}px` : `${SOCIAL_SIZE}px`,
            display: "flex",
            justifyContent: "center",
            alignItems: "center",
            background: POSTER_BG, // was "#ffffff"
          });

          Object.assign(body.style, {
            width: "100%",
            height: "100%",
            maxWidth: isA4 ? "1800px" : "900px",
            padding: isA4 ? "200px 180px" : "80px 72px",
            boxSizing: "border-box",
            display: "flex",
            flexDirection: "column",
            justifyContent: "space-between",
            alignItems: "center",
            textAlign: "center",
            fontFamily: "var(--telugu-font-family)",
            border: `2px solid ${POSTER_BORDER}`,
            borderRadius: "12px",
          });
        },
      });

      return canvas.toDataURL("image/png");
    },
    [targetRef]
  );

  /* ⬇️ Download */
  const download = async (mode: "social" | "a4") => {
    const img = await generateImage(mode);
    if (!img) return;

    const link = document.createElement("a");
    link.href = img;
    link.download =
      mode === "a4" ? "telugu-padyam-A4.png" : "telugu-padyam.png";
    link.click();
  };

  const share = async () => {
    const img = await generateImage("social");
    if (!img) return;

    const blob = await (await fetch(img)).blob();
    const file = new File([blob], "telugu-padyam.png", {
      type: "image/png",
    });

    if (navigator.canShare?.({ files: [file] })) {
      await navigator.share({
        files: [file],
        title: "వాజసనేయీ సంధ్యావందనం",
        text: SHARE_TEXT,
      });
    } else {
      download("social");
    }
  };

const shareOnX = async () => {
  const img = await generateImage("social");
  if (!img) return;

  // 1️⃣ Download image (mandatory for X)
  const link = document.createElement("a");
  link.href = img;
  link.download = "vajasaneyasandhya.png";
  link.click();

  // 2️⃣ Open X with text
  const text = encodeURIComponent(
    "వాజసనేయీ సంధ్యావందనం\n" +
    "సంధ్యావందనం చేయండి — చేయించండి — ఉపదేశించండి.\n\n" +
    "🌐 https://vajasaneyasandhya.vercel.app/"
  );

  window.open(
    `https://twitter.com/intent/tweet?text=${text}`,
    "_blank",
    "noopener,noreferrer"
  );
};


  return (
    <Stack direction="row" spacing={1}>
      <Tooltip title="వాట్సాప్ / టెలిగ్రామ్">
        <IconButton color="success" onClick={share} aria-label="వాట్సాప్‌లో పంచుకోండి">
          <WhatsAppIcon />
        </IconButton>
      </Tooltip>


      <Tooltip title="సోషల్ డౌన్‌లోడ్">
        <IconButton color="secondary" onClick={() => download("social")} aria-label="పోస్టర్ డౌన్‌లోడ్ చేయండి">
          <DownloadIcon />
        </IconButton>
      </Tooltip>
    </Stack>
  );
}