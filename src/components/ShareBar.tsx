"use client";

import React, { useState } from "react";
import { IconButton, Stack, Tooltip, CircularProgress, Snackbar, Alert } from "@mui/material";
import WhatsAppIcon from "@mui/icons-material/WhatsApp";
import TelegramIcon from "@mui/icons-material/Telegram";
import DownloadIcon from "@mui/icons-material/Download";
import html2canvas from "html2canvas";

type Props = {
  targetRef: React.RefObject<HTMLDivElement | null>;
  shareText?: string; // e.g. mantra title, used in WhatsApp/Telegram web fallback text
};

type LoadingKey = "whatsapp" | "telegram" | "download" | null;

export default function ShareButtons({ targetRef, shareText = " Vedic Mantra" }: Props) {
  const [loading, setLoading] = useState<LoadingKey>(null);
  const [error, setError] = useState<string | null>(null);

  const isMobile =
    typeof window !== "undefined" &&
    /Android|iPhone|iPad|iPod/i.test(navigator.userAgent);

  /* ================= Generate Themed, Optimized Image ================= */

  const waitForImages = async (root: HTMLElement) => {
    const imgs = Array.from(root.querySelectorAll("img"));
    await Promise.all(
      imgs.map((img) =>
        img.complete
          ? Promise.resolve()
          : new Promise<void>((resolve) => {
              img.onload = () => resolve();
              img.onerror = () => resolve(); // don't block on a broken image
            })
      )
    );
  };

  const generateImage = async (): Promise<Blob | null> => {
    if (!targetRef.current) return null;

    const original = targetRef.current;

    // Ensure webfonts are ready before capture (more reliable than a fixed delay)
    if (document.fonts?.ready) {
      await document.fonts.ready;
    }

    // Themed wrapper — maroon/gold panchangam palette, matches the poster theme
    const wrapper = document.createElement("div");
    wrapper.style.cssText = `
      display: inline-block;
      padding: 28px 24px 20px;
      background: linear-gradient(180deg, #FFF8E9 0%, #FFFDF8 60%, #FBEFDD 100%);
      border: 3px solid #C9A227;
      border-radius: 18px;
      box-shadow: 0 0 0 6px #FFFBEF inset;
    `;

    const clone = original.cloneNode(true) as HTMLElement;
    clone.style.margin = "0";
    wrapper.appendChild(clone);

    const footer = document.createElement("div");
    footer.style.cssText = `
      margin-top: 14px;
      text-align: center;
      font-size: 13px;
      letter-spacing: 0.03em;
      color: #7A1F1F;
      opacity: 0.8;
    `;
    footer.textContent = "ఓం పూర్ణమదః పూర్ణమిదం ।పూర్ణాత్ పూర్ణముదచ్యతే । పూర్ణస్య పూర్ణమాదాయ ।పూర్ణమే వావశిష్యతే ॥";
    wrapper.appendChild(footer);

    wrapper.style.position = "fixed";
    wrapper.style.left = "-9999px";
    wrapper.style.top = "0";
    document.body.appendChild(wrapper);

    try {
      await waitForImages(wrapper);

      const canvas = await html2canvas(wrapper, {
        scale: isMobile ? 1.8 : 2,
        backgroundColor: "#ffffff",
        useCORS: true,
      });

      return await new Promise((resolve) => {
        canvas.toBlob((blob) => resolve(blob), "image/png", 0.95);
      });
    } finally {
      document.body.removeChild(wrapper);
    }
  };

  /* ================= Download ================= */

  const downloadPng = async () => {
    setLoading("download");
    try {
      const blob = await generateImage();
      if (!blob) throw new Error("no-blob");

      const url = URL.createObjectURL(blob);
      const link = document.createElement("a");
      link.href = url;
      link.download = "vedic-mantra.png";
      link.click();
      URL.revokeObjectURL(url);
    } catch {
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
        if (!blob) throw new Error("no-blob");

        const file = new File([blob], "vedic-mantra.png", { type: "image/png" });
        await navigator.share({ files: [file], title: "Vedic Mantra", text: shareText });
      } else {
        // Desktop / unsupported: open the platform's web share link instead
        // of silently downloading — the person still gets a WhatsApp/Telegram
        // action, they just attach the file manually after downloading it.
        await downloadPng();
        shareViaWebFallback(key);
      }
    } catch (err: any) {
      if (err?.name !== "AbortError") {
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
        autoHideDuration={3500}
        onClose={() => setError(null)}
        anchorOrigin={{ vertical: "bottom", horizontal: "center" }}
      >
        <Alert severity="error" onClose={() => setError(null)} variant="filled">
          {error}
        </Alert>
      </Snackbar>
    </>
  );
}