"use client";

import React, { useState } from "react";
import { IconButton, Stack, Tooltip, CircularProgress, Snackbar, Alert } from "@mui/material";
import WhatsAppIcon from "@mui/icons-material/WhatsApp";
import TelegramIcon from "@mui/icons-material/Telegram";
import DownloadIcon from "@mui/icons-material/Download";
import html2canvas from "html2canvas";

type Props = {
  targetRef: React.RefObject<HTMLDivElement | null>;
  shareText?: string;
};

type LoadingKey = "whatsapp" | "telegram" | "download" | null;

type DeviceProfile = {
  name: "mobile" | "tablet" | "desktop";
  posterWidth: number;
  scale: number;
  baseFontPx: number;
};

const FOOTER_TEXT =
  "ఓం పూర్ణమదః పూర్ణమిదం ।పూర్ణాత్ పూర్ణముదచ్యతే । పూర్ణస్య పూర్ణమాదాయ ।పూర్ణమే వావశిష్యతే ॥";

/* ================= Device Detection ================= */

function detectDeviceProfile(): DeviceProfile {
  if (typeof window === "undefined") {
    return { name: "desktop", posterWidth: 800, scale: 3, baseFontPx: 16 };
  }

  const width = window.innerWidth;
  const isTouchDevice = "ontouchstart" in window || navigator.maxTouchPoints > 0;
  const ua = navigator.userAgent;
  const isMobileUA = /Android|iPhone|iPod/i.test(ua);
  const isTabletUA = /iPad|Tablet/i.test(ua) || (isTouchDevice && width >= 600 && width < 1024);

  // Higher, uniform scale across profiles — quality should not depend on
  // device class. Width still adapts to fit the platform (phone vs desktop
  // share targets), but pixel density does not degrade on mobile.
  if (isMobileUA && width < 600) {
    return { name: "mobile", posterWidth: 540, scale: 3, baseFontPx: 16 };
  }
  if (isTabletUA) {
    return { name: "tablet", posterWidth: 680, scale: 3, baseFontPx: 16 };
  }
  return { name: "desktop", posterWidth: 800, scale: 3, baseFontPx: 16 };
}

export default function ShareButtons({ targetRef, shareText = "🙏 Vedic Mantra" }: Props) {
  const [loading, setLoading] = useState<LoadingKey>(null);
  const [error, setError] = useState<string | null>(null);

  /* ---- Wait for every image to actually finish loading, and report failures
     instead of silently proceeding with a blank/broken image. ---- */
  const waitForImages = async (root: HTMLElement): Promise<string[]> => {
    const imgs = Array.from(root.querySelectorAll("img"));
    const failed: string[] = [];

    await Promise.all(
      imgs.map(
        (img) =>
          new Promise<void>((resolve) => {
            if (img.complete && img.naturalWidth > 0) {
              resolve();
              return;
            }
            img.onload = () => resolve();
            img.onerror = () => {
              failed.push(img.src);
              resolve(); // don't block capture, but we now KNOW it failed
            };
          })
      )
    );

    return failed;
  };

  /* ================= Generate High-Quality Poster ================= */

  const generateImage = async (): Promise<Blob | null> => {
    if (!targetRef.current) {
      setError("పోస్టర్ కంటెంట్ కనిపించలేదు.");
      return null;
    }

    // Guard against capturing before layout has actually happened
    // (e.g. content still loading, zero-height container).
    const rect = targetRef.current.getBoundingClientRect();
    if (rect.width === 0 || rect.height === 0) {
      setError("కంటెంట్ ఇంకా లోడ్ కాలేదు. కొద్దిసేపు ఆగి మళ్ళీ ప్రయత్నించండి.");
      return null;
    }

    const profile = detectDeviceProfile();

    // Ensure webfonts are fully loaded BEFORE capture — this is one of the
    // most common causes of soft/fallback-font text in html2canvas output.
    if (document.fonts?.ready) {
      await document.fonts.ready;
    }

    let failedImages: string[] = [];

    const canvas = await html2canvas(targetRef.current, {
      backgroundColor: "#ffffff",
      useCORS: true,
      allowTaint: false, // fail loudly rather than silently taint the canvas
      logging: false,
      imageTimeout: 15000, // give slow-loading images (deity artwork etc.) real time
      scale: profile.scale,
      width: profile.posterWidth,
      windowWidth: profile.posterWidth,
      onclone: async (clonedDoc: Document, clonedEl: HTMLElement) => {
        clonedDoc.documentElement.style.fontSize = `${profile.baseFontPx}px`;
        clonedDoc.body.style.fontSize = `${profile.baseFontPx}px`;

        // Turn off font kerning/ligature smoothing quirks some browsers
        // apply differently at capture time than on-screen.
        clonedDoc.body.style.setProperty("-webkit-font-smoothing", "antialiased");
        clonedDoc.body.style.setProperty("text-rendering", "optimizeLegibility");

        clonedEl.style.width = `${profile.posterWidth}px`;
        clonedEl.style.margin = "0";
        clonedEl.style.boxSizing = "border-box";

        const wrapper = clonedDoc.createElement("div");
        wrapper.style.cssText = `
          display: block;
          width: ${profile.posterWidth}px;
          box-sizing: border-box;
          padding: ${profile.name === "mobile" ? "22px 18px 16px" : "30px 26px 20px"};
          background: linear-gradient(180deg, #FFF8E9 0%, #FFFDF8 60%, #FBEFDD 100%);
          border: 3px solid #C9A227;
          border-radius: 18px;
          box-shadow: 0 0 0 6px #FFFBEF inset;
        `;

        clonedEl.parentNode?.insertBefore(wrapper, clonedEl);
        wrapper.appendChild(clonedEl);

        const footer = clonedDoc.createElement("div");
        footer.style.cssText = `
          margin-top: 14px;
          text-align: center;
          font-size: ${profile.name === "mobile" ? "12px" : "13px"};
          line-height: 1.7;
          letter-spacing: 0.02em;
          color: #7A1F1F;
          opacity: 0.85;
        `;
        footer.textContent = FOOTER_TEXT;
        wrapper.appendChild(footer);

        failedImages = await waitForImages(wrapper);
      },
    });

    if (failedImages.length > 0) {
      // Images failed (likely a CORS issue on an external image host) —
      // surface it instead of shipping a poster with blank gaps.
      console.warn("Poster images failed to load:", failedImages);
      setError("కొన్ని చిత్రాలు లోడ్ కాలేదు. పోస్టర్ అసంపూర్ణంగా ఉండవచ్చు.");
    }

    // Minimum output-size sanity check — catches cases where html2canvas
    // silently produced a near-empty canvas.
    if (canvas.width < 100 || canvas.height < 100) {
      setError("పోస్టర్ సరిగ్గా తయారవ్వలేదు. మళ్ళీ ప్రయత్నించండి.");
      return null;
    }

    return new Promise((resolve) => {
      // Max quality PNG (lossless) — no compression artifacts, unlike JPEG.
      canvas.toBlob((blob) => resolve(blob), "image/png", 1.0);
    });
  };

  /* ================= Download ================= */

  const downloadPng = async () => {
    setLoading("download");
    try {
      const blob = await generateImage();
      if (!blob) return; // error already set by generateImage

      const url = URL.createObjectURL(blob);
      const link = document.createElement("a");
      link.href = url;
      link.download = "vedic-mantra.png";
      link.click();
      URL.revokeObjectURL(url);
    } catch (err) {
      console.error("Poster generation failed:", err);
      setError("డౌన్‌లోడ్ విఫలమైంది. మళ్ళీ ప్రయత్నించండి.");
    } finally {
      setLoading(null);
    }
  };

  /* ================= Share ================= */

  const shareViaWebFallback = (platform: "whatsapp" | "telegram") => {
    const text = encodeURIComponent(shareText);
    const url =
      platform === "whatsapp"
        ? `https://wa.me/?text=${text}`
        : `https://t.me/share/url?url=&text=${text}`;
    window.open(url, "_blank", "noopener,noreferrer");
  };

  const shareImage = async (key: Exclude<LoadingKey, "download">) => {
    if (!key) return;
    setLoading(key);
    try {
      const canShareFiles =
        typeof navigator !== "undefined" &&
        !!navigator.canShare &&
        (() => {
          try {
            const probe = new File([""], "probe.png", { type: "image/png" });
            return navigator.canShare({ files: [probe] });
          } catch {
            return false;
          }
        })();

      if (canShareFiles) {
        const blob = await generateImage();
        if (!blob) return;

        const file = new File([blob], "vedic-mantra.png", { type: "image/png" });
        await navigator.share({ files: [file], title: "Vedic Mantra", text: shareText });
      } else {
        await downloadPng();
        shareViaWebFallback(key);
      }
    } catch (err: any) {
      if (err?.name !== "AbortError") {
        console.error("Share failed:", err);
        setError("షేర్ చేయడంలో సమస్య వచ్చింది. మళ్ళీ ప్రయత్నించండి.");
      }
    } finally {
      setLoading(null);
    }
  };

  const buttonBase = (gradient: string, shadow: string) => ({
    width: 48,
    height: 48,
    color: "#fff",
    background: gradient,
    transition: "transform 0.18s ease, box-shadow 0.18s ease",
    boxShadow: `0 4px 12px ${shadow}`,
    "&:hover": {
      transform: "translateY(-3px) scale(1.06)",
      boxShadow: `0 8px 18px ${shadow}`,
    },
    "&:active": {
      transform: "translateY(-1px) scale(0.98)",
    },
    "&.Mui-disabled": {
      opacity: 0.6,
      color: "#fff",
    },
  });

  return (
    <>
      <Stack
        direction="row"
        spacing={2}
        justifyContent="center"
        alignItems="center"
        sx={{
          my: 3,
          py: 2,
          px: 3,
          flexWrap: "wrap",
          borderRadius: "16px",
          background: "linear-gradient(135deg, #FFF8E9 0%, #FFFDF8 50%, #FBEFDD 100%)",
          border: "1px solid #E8CE8A",
        }}
      >
        <Tooltip title="వాట్సాప్‌లో పంపండి" arrow>
          <span>
            <IconButton
              aria-label="వాట్సాప్‌లో పంపండి"
              onClick={() => shareImage("whatsapp")}
              disabled={loading !== null}
              sx={buttonBase("linear-gradient(135deg, #25D366, #128C7E)", "rgba(37,211,102,0.45)")}
            >
              {loading === "whatsapp" ? (
                <CircularProgress size={22} sx={{ color: "#fff" }} />
              ) : (
                <WhatsAppIcon />
              )}
            </IconButton>
          </span>
        </Tooltip>

        <Tooltip title="టెలిగ్రామ్‌లో పంపండి" arrow>
          <span>
            <IconButton
              aria-label="టెలిగ్రామ్‌లో పంపండి"
              onClick={() => shareImage("telegram")}
              disabled={loading !== null}
              sx={buttonBase("linear-gradient(135deg, #34ACE0, #0088CC)", "rgba(0,136,204,0.45)")}
            >
              {loading === "telegram" ? (
                <CircularProgress size={22} sx={{ color: "#fff" }} />
              ) : (
                <TelegramIcon />
              )}
            </IconButton>
          </span>
        </Tooltip>

        <Tooltip title="డౌన్‌లోడ్ చేయండి" arrow>
          <span>
            <IconButton
              aria-label="డౌన్‌లోడ్ చేయండి"
              onClick={downloadPng}
              disabled={loading !== null}
              sx={buttonBase("linear-gradient(135deg, #C9A227, #7A1F1F)", "rgba(122,31,31,0.45)")}
            >
              {loading === "download" ? (
                <CircularProgress size={22} sx={{ color: "#fff" }} />
              ) : (
                <DownloadIcon />
              )}
            </IconButton>
          </span>
        </Tooltip>
      </Stack>

      <Snackbar
        open={!!error}
        autoHideDuration={4000}
        onClose={() => setError(null)}
        anchorOrigin={{ vertical: "bottom", horizontal: "center" }}
      >
        <Alert severity="warning" onClose={() => setError(null)} variant="filled">
          {error}
        </Alert>
      </Snackbar>
    </>
  );
}