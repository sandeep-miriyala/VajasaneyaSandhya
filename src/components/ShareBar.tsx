import React from "react";
import { IconButton, Stack } from "@mui/material";
import WhatsAppIcon from "@mui/icons-material/WhatsApp";
import TelegramIcon from "@mui/icons-material/Telegram";
import FacebookIcon from "@mui/icons-material/Facebook";
import TwitterIcon from "@mui/icons-material/Twitter";
import DownloadIcon from "@mui/icons-material/Download";
import html2canvas from "html2canvas";

type Props = {
  targetRef: React.RefObject<HTMLDivElement>;
};

export default function ShareButtons({ targetRef }: Props) {

  const generateImage = async () => {
    if (!targetRef.current) return;
    const canvas = await html2canvas(targetRef.current, {
      scale: 2,
      backgroundColor: "#ffffff",
    });
    return canvas.toDataURL("image/png");
  };

  const downloadPng = async () => {
    const img = await generateImage();
    if (!img) return;
    const link = document.createElement("a");
    link.href = img;
    link.download = "mantra.png";
    link.click();
  };

  const shareTo = async (platform: string) => {
    const img = await generateImage();
    if (!img) return;

    const blob = await (await fetch(img)).blob();
    const file = new File([blob], "mantra.png", { type: "image/png" });

    if (navigator.canShare && navigator.canShare({ files: [file] })) {
      navigator.share({
        files: [file],
        title: "Share Mantra",
        text: "Mantra from AksharaChitra",
      });
    } else {
      alert("Your browser does not support direct image sharing.");
    }
  };

  return (
    <Stack direction="row" spacing={1} justifyContent="center" sx={{ my: 2 }}>

      <IconButton color="success" onClick={() => shareTo("whatsapp")}>
        <WhatsAppIcon />
      </IconButton>

      <IconButton color="primary" onClick={() => shareTo("telegram")}>
        <TelegramIcon />
      </IconButton>

      <IconButton color="primary" onClick={() => shareTo("facebook")}>
        <FacebookIcon />
      </IconButton>

      <IconButton color="primary" onClick={() => shareTo("twitter")}>
        <TwitterIcon />
      </IconButton>

      <IconButton color="secondary" onClick={downloadPng}>
        <DownloadIcon />
      </IconButton>

    </Stack>
  );
}
