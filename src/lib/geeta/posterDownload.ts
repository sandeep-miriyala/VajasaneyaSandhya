"use client";

export interface PosterProgress {
  current: number;
  total: number;
}

export async function captureElementAsPngBlob(
  el: HTMLElement
): Promise<Blob> {
  const html2canvas = (await import("html2canvas")).default;

  // Force layout to settle and read the element's true dimensions before
  // capture — on mobile PWAs, html2canvas can otherwise crop to the
  // current viewport/scroll position instead of the full element, cutting
  // off the bottom of tall posters.
  await new Promise((resolve) => requestAnimationFrame(resolve));

  const rect = el.getBoundingClientRect();
  const fullWidth = Math.ceil(Math.max(el.scrollWidth, rect.width));
  const fullHeight = Math.ceil(Math.max(el.scrollHeight, rect.height));

  const canvas = await html2canvas(el, {
    backgroundColor: "#FFFDF8",
    scale: 2,
    useCORS: true,
    // Explicit dimensions + zeroed scroll offsets prevent PWA/mobile
    // viewport-relative cropping.
    width: fullWidth,
    height: fullHeight,
    windowWidth: fullWidth,
    windowHeight: fullHeight,
    scrollX: 0,
    scrollY: 0,
    x: 0,
    y: 0,
  });

  return new Promise((resolve, reject) => {
    canvas.toBlob((blob) => {
      if (blob) resolve(blob);
      else reject(new Error("poster-blob-failed"));
    }, "image/png");
  });
}

export function downloadBlob(blob: Blob, filename: string) {
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}

/**
 * Renders and captures one shloka at a time (via `renderSloka`) instead of
 * mounting all shlokas simultaneously — keeps memory bounded on long
 * chapters. `renderSloka` is expected to update an offscreen DOM node and
 * resolve with that node once it has painted.
 */
export async function downloadPosterZip(
  filenamePrefix: string,
  renderSloka: (index: number) => Promise<HTMLElement | null>,
  total: number,
  onProgress: (p: PosterProgress) => void,
  isCancelled: () => boolean
): Promise<{ cancelled: boolean }> {
  const JSZip = (await import("jszip")).default;
  const zip = new JSZip();

  for (let i = 0; i < total; i++) {
    if (isCancelled()) return { cancelled: true };

    const el = await renderSloka(i);
    if (!el) continue;

    const blob = await captureElementAsPngBlob(el);
    const num = String(i + 1).padStart(2, "0");
    zip.file(`${num}-Shloka.png`, blob);

    onProgress({ current: i + 1, total });

    // Yield back to the browser between captures so the UI stays responsive.
    await new Promise((resolve) => setTimeout(resolve, 30));
  }

  if (isCancelled()) return { cancelled: true };

  const content = await zip.generateAsync({ type: "blob" });
  downloadBlob(content, `${filenamePrefix}-Posters.zip`);

  return { cancelled: false };
}