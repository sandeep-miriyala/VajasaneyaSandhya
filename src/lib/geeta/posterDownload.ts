"use client";

export interface PosterProgress {
  current: number;
  total: number;
}

const CAPTURE_WIDTH = 680;

async function waitForImages(el: HTMLElement): Promise<void> {
  const images = Array.from(el.querySelectorAll("img"));
  if (images.length === 0) return;

  await Promise.all(
    images.map((img) => {
      // Already loaded (from cache, or a 0-byte/no-src image) — nothing to wait for.
      if (img.complete && img.naturalWidth > 0) return Promise.resolve();

      return new Promise<void>((resolve) => {
        const done = () => {
          img.removeEventListener("load", done);
          img.removeEventListener("error", done);
          resolve();
        };
        img.addEventListener("load", done);
        // Resolve on error too — a broken image shouldn't hang the whole
        // poster generation forever; it'll just render as empty space,
        // which is the existing onError-fallback behavior in GeetaPoster.
        img.addEventListener("error", done);

        // Safety timeout — never block poster generation more than 4s
        // waiting on a single slow/stalled image.
        setTimeout(done, 4000);
      });
    })
  );
}

async function waitForRenderReady(el: HTMLElement): Promise<void> {
  if (typeof document !== "undefined" && "fonts" in document) {
    try {
      await document.fonts.ready;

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

  // Wait for images (maharshi/side image, avatars, etc.) BEFORE the frame
  // settle below — this must resolve before we measure height, since an
  // image finishing late can change the element's layout height too.
  await waitForImages(el);

  for (let i = 0; i < 4; i++) {
    await new Promise((resolve) => requestAnimationFrame(resolve));
  }
  await new Promise((resolve) => setTimeout(resolve, 150));

  void el.offsetHeight;
}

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