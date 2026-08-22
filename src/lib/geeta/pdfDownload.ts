"use client";

import type { GeetaChapterResponse, GeetaSloka } from "@/types/geeta";

const PAGE_WIDTH_PT = 595.28; // A4 width in points
const PAGE_HEIGHT_PT = 841.89; // A4 height in points

export async function downloadChapterPdf(
  chapter: GeetaChapterResponse,
  renderPage: (sloka: GeetaSloka | null) => Promise<HTMLElement | null>,
  onProgress: (current: number, total: number) => void,
  isCancelled: () => boolean
): Promise<{ cancelled: boolean }> {
  const { jsPDF } = await import("jspdf");
  const html2canvas = (await import("html2canvas")).default;

  const doc = new jsPDF({ unit: "pt", format: "a4" });
  const total = chapter.slokas.length;

  const addImagePage = async (el: HTMLElement, isFirst: boolean) => {
    const canvas = await html2canvas(el, {
      backgroundColor: "#FFFDF8",
      scale: 2,
    });
    const imgData = canvas.toDataURL("image/png");
    const ratio = canvas.height / canvas.width;
    const imgHeight = Math.min(PAGE_WIDTH_PT * ratio, PAGE_HEIGHT_PT);

    if (!isFirst) doc.addPage();
    doc.addImage(imgData, "PNG", 0, 0, PAGE_WIDTH_PT, imgHeight);
  };

  // Cover / title page
  const coverEl = await renderPage(null);
  if (coverEl) await addImagePage(coverEl, true);

  for (let i = 0; i < total; i++) {
    if (isCancelled()) return { cancelled: true };

    const sloka = chapter.slokas[i];
    const el = await renderPage(sloka);
    if (!el) continue;

    await addImagePage(el, false);
    onProgress(i + 1, total);

    await new Promise((r) => setTimeout(r, 20));
  }

  if (isCancelled()) return { cancelled: true };

  doc.save(`${chapter.title || "Geeta"}-${chapter.chapter}.pdf`);
  return { cancelled: false };
}