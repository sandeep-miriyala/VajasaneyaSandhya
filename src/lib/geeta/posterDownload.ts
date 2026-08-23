"use client";

export interface PosterProgress {
  current: number;
  total: number;
}

const CAPTURE_WIDTH = 680; // fixed capture width — same value used for offscreen bulk/PDF posters, so on-screen "single poster" downloads now match them regardless of the phone's actual viewport width

/**
 * Waits for the render to actually be safe to capture:
 *  1. Custom @font-face fonts fully loaded (not just "some font" ready —
 *     force-loads Dhurgathi specifically at the weights/sizes used in the
 *     poster, since document.fonts.ready alone does not guarantee complex
 *     Telugu conjuncts like జ్ఞ, ష్ఠ, త్త్వ have finished glyph-shaping).
 *  2. Several animation frames + a short explicit delay, so text reflow
 *     from that shaping (which can change line-wrap width) has settled
 *     BEFORE we measure the element's height. Measuring too early was the
 *     root cause of posters being captured with the bottom cut off.
 *  3. A forced synchronous layout read on `el`, so the browser can't defer
 *     the reflow past this point.
 */
async function waitForRenderReady(el: HTMLElement): Promise<void> {
  if (typeof document !== "undefined" && "fonts" in document) {
    try {
      await document.fonts.ready;

      // Force-load the actual font at the actual sizes/weights the poster
      // uses, with real conjunct-heavy sample text, so shaping completes
      // before we ever ask html2canvas to rasterize.
      const sampleText =
        "శ్రేష్ఠం సర్వజ్ఞం తత్త్వజ్ఞం ధ్యాననిష్ఠుడైనవాడును జ్ఞానముచేత";
      await Promise.all([
        document.fonts.load("800 22px Dhurgathi", sampleText),
        document.fonts.load("700 19px Dhurgathi", sampleText),
        document.fonts.load("500 17px Dhurgathi", sampleText),
        document.fonts.load("400 15px Dhurgathi", sampleText),
      ]);
    } catch {
      // non-fatal — proceed with capture regardless
    }
  }

  // 4 frames instead of 2 — complex-script reflow can take longer than a
  // couple of frames to fully settle.
  for (let i = 0; i < 4; i++) {
    await new Promise((resolve) => requestAnimationFrame(resolve));
  }
  await new Promise((resolve) => setTimeout(resolve, 150));

  // Force a synchronous layout flush on the actual element we're about to
  // measure/capture, so getBoundingClientRect()/scrollHeight below reflect
  // the fully-settled layout, not a stale pre-reflow snapshot.
  void el.offsetHeight;
}

/**
 * Clones `el` into an off-screen container forced to a fixed pixel width
 * (independent of the current device/viewport width), lets it lay out and
 * paint, then returns the clone + a cleanup function.
 *
 * Why: capturing the on-screen element directly means capture quality and
 * layout depend on whatever width the phone happened to render it at —
 * on small screens this produced cramped, low-resolution, sometimes
 * mis-wrapped posters. Cloning at a fixed width makes every capture
 * (phone or desktop) produce an identical, correctly-laid-out poster.
 */
function cloneAtFixedWidth(
  el: HTMLElement,
  width: number
): { clone: HTMLElement; cleanup: () => void } {
  const clone = el.cloneNode(true) as HTMLElement;

  const host = document.createElement("div");
  host.setAttribute("aria-hidden", "true");
  host.style.position = "fixed";
  host.style.top = "0";
  host.style.left = "0";
  // Kept WITHIN the viewport (opacity:0, not pushed far off-screen) —
  // pushing elements thousands of pixels off-screen can get paint-culled
  // by mobile browsers (especially PWAs), which silently produces a
  // blank/partial capture. See earlier PWA crop fix for the same reasoning.
  host.style.opacity = "0";
  host.style.pointerEvents = "none";
  host.style.zIndex = "-1";
  host.style.width = `${width}px`;
  host.style.overflow = "visible";

  clone.style.width = `${width}px`;
  clone.style.maxWidth = `${width}px`;
  clone.style.boxSizing = "border-box";

  host.appendChild(clone);
  document.body.appendChild(host);

  return {
    clone,
    cleanup: () => {
      if (host.parentNode) host.parentNode.removeChild(host);
    },
  };
}

export async function captureElementAsPngBlob(
  el: HTMLElement,
  options?: { fixedWidth?: number }
): Promise<Blob> {
  const html2canvas = (await import("html2canvas")).default;
  const width = options?.fixedWidth ?? CAPTURE_WIDTH;

  const { clone, cleanup } = cloneAtFixedWidth(el, width);

  try {
    // Wait AND re-measure on the clone itself — this is what fixes the
    // "content cut off at the bottom" bug. Previously the wait happened
    // but the element being measured/passed to html2canvas wasn't
    // guaranteed to have finished reflowing when scrollHeight was read.
    await waitForRenderReady(clone);

    const rect = clone.getBoundingClientRect();
    const fullWidth = Math.ceil(Math.max(clone.scrollWidth, rect.width, width));
    const fullHeight = Math.ceil(Math.max(clone.scrollHeight, rect.height));

    if (fullWidth === 0 || fullHeight === 0) {
      throw new Error("poster-zero-size");
    }

    const canvas = await html2canvas(clone, {
      backgroundColor: "#FFFDF8",
      scale: 2,
      useCORS: true,
      logging: false,
      width: fullWidth,
      height: fullHeight,
      windowWidth: fullWidth,
      windowHeight: fullHeight,
      scrollX: 0,
      scrollY: 0,
      x: 0,
      y: 0,
    });

    return await new Promise((resolve, reject) => {
      canvas.toBlob((blob) => {
        if (blob) resolve(blob);
        else reject(new Error("poster-blob-failed"));
      }, "image/png");
    });
  } finally {
    cleanup();
  }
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

    await new Promise((resolve) => setTimeout(resolve, 30));
  }

  if (isCancelled()) return { cancelled: true };

  const content = await zip.generateAsync({ type: "blob" });
  downloadBlob(content, `${filenamePrefix}-Posters.zip`);

  return { cancelled: false };
}