"use client";

// పేజీలోని blocks (ఒక్కో instruction card) ని A4 PDF గా మారుస్తుంది.
// పొడవైన block (ఉదా: 108 నామాలు) ని ఎన్ని పేజీలైనా ముక్కలుగా కోస్తుంది.

const PAGE_W = 595.28; // A4 pt
const PAGE_H = 841.89;
const MARGIN = 28;
const MAX_CANVAS_PX = 12000; // iOS/Safari canvas పరిమితి లోపు ఉండేందుకు

// buttons, video, audio, share bar వంటివి PDF లో రాకూడదు
const ignore = (el: Element) =>
  el.tagName === "BUTTON" ||
  el.tagName === "VIDEO" ||
  el.tagName === "AUDIO" ||
  el.hasAttribute("data-pdf-ignore");

export async function downloadBlocksPdf(blocks: HTMLElement[], fileName: string) {
  const { jsPDF } = await import("jspdf");
  const html2canvas = (await import("html2canvas")).default;

  if (document.fonts?.ready) await document.fonts.ready;

  const doc = new jsPDF({ unit: "pt", format: "a4" });
  const contentW = PAGE_W - MARGIN * 2;
  let y = MARGIN;
  let firstPage = true;

  const newPage = () => {
    if (!firstPage) doc.addPage();
    firstPage = false;
    y = MARGIN;
  };
  newPage();

  for (const el of blocks) {
    const h = el.scrollHeight || el.getBoundingClientRect().height;
    if (!h) continue;
    const scale = Math.max(1, Math.min(2, MAX_CANVAS_PX / h));

    const canvas = await html2canvas(el, {
      backgroundColor: "#FFFFFF",
      scale,
      useCORS: true,
      logging: false,
      ignoreElements: ignore,
    });

    const ptPerPx = contentW / canvas.width;
    const totalPt = canvas.height * ptPerPx;

    // block మొత్తం మిగిలిన స్థలంలో పడితే అలాగే పెట్టు
    if (totalPt <= PAGE_H - MARGIN - y) {
      doc.addImage(canvas.toDataURL("image/jpeg", 0.92), "JPEG", MARGIN, y, contentW, totalPt);
      y += totalPt + 12;
      continue;
    }

    // లేకపోతే ఈ పేజీలో మిగిలిన స్థలం నుంచే మొదలుపెట్టి ముక్కలుగా కోయి
    if (PAGE_H - MARGIN - y < 120) newPage();
    let top = 0;
    while (top < canvas.height) {
      if (top > 0) newPage();
      const availPx = Math.floor((PAGE_H - MARGIN - y) / ptPerPx);
      const hPx = Math.min(availPx, canvas.height - top);
      const part = document.createElement("canvas");
      part.width = canvas.width;
      part.height = hPx;
      const ctx = part.getContext("2d");
      if (!ctx) break;
      ctx.fillStyle = "#FFFFFF";
      ctx.fillRect(0, 0, part.width, part.height);
      ctx.drawImage(canvas, 0, top, canvas.width, hPx, 0, 0, canvas.width, hPx);
      doc.addImage(part.toDataURL("image/jpeg", 0.92), "JPEG", MARGIN, y, contentW, hPx * ptPerPx);
      y += hPx * ptPerPx + 12;
      top += hPx;
    }

    await new Promise((r) => setTimeout(r, 20));
  }

  // ఫైల్ పేరు ఇంగ్లీష్ అక్షరాలలో: తెలుగు పేర్లను కొన్ని browsers "download" గా మార్చేస్తాయి.
  // ఇచ్చిన పేరులో ఇంగ్లీష్ లేకపోతే పేజీ URL చివరి భాగం (ఉదా: yajnavalkyanamavali) వాడుతుంది.
  const ascii = (t: string) => t.replace(/\.pdf$/i, "").replace(/[^A-Za-z0-9]+/g, "-").replace(/^-+|-+$/g, "");
  const fromUrl = ascii(decodeURIComponent(location.pathname.split("/").filter(Boolean).pop() || ""));
  const base = ascii(fileName) || fromUrl || "vajasaneya-sandhya";
  const url = URL.createObjectURL(doc.output("blob"));
  const a = document.createElement("a");
  a.href = url;
  a.download = `${base}.pdf`;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 4000);
}
