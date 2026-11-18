"use client";

import React, { useCallback } from "react";
import { IconButton, Stack, Tooltip } from "@yuktishaalaa/yuktai/ui";
import { WhatsApp as WhatsAppIcon } from "../lib/yuktai-icons";
import { Download as DownloadIcon } from "../lib/yuktai-icons";
import { PictureAsPdfRounded as PdfIcon } from "../lib/yuktai-icons";
import { downloadBlocksPdf } from "@/lib/pdf/downloadBlocksPdf";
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
      const targetWidth = isA4 ? A4_WIDTH : SOCIAL_SIZE;
      const targetHeight = isA4 ? A4_HEIGHT : SOCIAL_SIZE;

      const canvas = await html2canvas(targetRef.current, {
        backgroundColor: POSTER_BG, // was "#ffffff"
        scale: 2,
        useCORS: true,
        scrollX: 0,
        scrollY: 0,
        width: targetWidth,
        height: targetHeight,
        windowWidth: CAPTURE_WINDOW_WIDTH, // see comment above

        onclone: (_, doc) => {
          const root = doc.querySelector(
            "[data-poster-root]"
          ) as HTMLElement | null;

          const body = doc.querySelector(
            "[data-poster-body]"
          ) as HTMLElement | null;

          if (!root || !body) return;

     
          Object.assign(root.style, {
            width: `${targetWidth}px`,
            height: `${targetHeight}px`,
            boxSizing: "border-box",
            background: POSTER_BG, // was "#ffffff"
         
  
            padding: isA4 ? "260px 0" : "100px 0",
          });

          Object.assign(body.style, {
            width: isA4 ? "1800px" : "900px",
            margin: "0 auto",
            boxSizing: "border-box",
            
            padding: isA4 ? "160px 140px" : "48px 36px",
            textAlign: "center",
            fontFamily: "var(--telugu-font-family)",
            border: `2px solid ${POSTER_BORDER}`,
            borderRadius: "12px",
          });

         
          const titleEl = doc.querySelector(
            "[data-poster-title]"
          ) as HTMLElement | null;

          if (titleEl) {
            Object.assign(titleEl.style, {
              fontSize: isA4 ? "92px" : "40px",
              lineHeight: "1.45",
            });
          }

          doc
            .querySelectorAll("[data-poster-line]")
            .forEach((el) => {
              Object.assign((el as HTMLElement).style, {
                fontSize: isA4 ? "68px" : "30px",
                lineHeight: isA4 ? "2.3" : "1.9",
              });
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

  /* 📄 PDF: పద్యం / శ్లోకం మొత్తం */
  const downloadPdf = async () => {
    if (!targetRef.current) return;
    try {
      await downloadBlocksPdf([targetRef.current], "telugu-padyam");
    } catch (err) {
      console.error("PDF generation failed:", err);
    }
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

      <Tooltip title="PDF డౌన్‌లోడ్">
        <IconButton color="error" onClick={downloadPdf} aria-label="PDF గా డౌన్‌లోడ్ చేయండి">
          <PdfIcon />
        </IconButton>
      </Tooltip>
    </Stack>
  );
}