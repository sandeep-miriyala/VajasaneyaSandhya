'use client';

// WallpapersSection.tsx
//
// Three additions to the original component:
// 1. IndexedDB caching (wallpaperCache.ts) -- checks the local cache
//    FIRST, only calls /api/wallpapers on a genuine cache miss or
//    after the 6-hour TTL expires. Directly reduces repeat server
//    calls, per the request.
// 2. "Download all as ZIP" -- fetches each image as a blob and bundles
//    them client-side using JSZip (dynamically imported, same pattern
//    as jsPDF/html2canvas earlier in this project -- no reason to
//    include a heavy library in the initial bundle for people who
//    never use this button).
// 3. Slideshow mode -- a simple auto-advancing viewer with manual
//    prev/next, toggled alongside the existing grid view.

import { useEffect, useState, useCallback } from 'react';
import WallpapersClient from './WallpapersClient';
import { getCachedWallpapers, setCachedWallpapers } from './wallpaperCache';

const SLIDESHOW_INTERVAL_MS = 4000;

export default function WallpapersSection() {
  const [images, setImages] = useState<string[]>([]);
  const [loading, setLoading] = useState(true);
  const [fromCache, setFromCache] = useState(false);

  const [downloadingZip, setDownloadingZip] = useState(false);
  const [zipProgress, setZipProgress] = useState(0);

  const [slideshowOpen, setSlideshowOpen] = useState(false);
  const [slideIndex, setSlideIndex] = useState(0);

  useEffect(() => {
    let cancelled = false;

    async function load() {
      const cached = await getCachedWallpapers();
      if (cached && !cancelled) {
        setImages(cached);
        setFromCache(true);
        setLoading(false);
        return;
      }

      try {
        const res = await fetch('/api/wallpapers');
        const data = await res.json();
        const list = Array.isArray(data) ? data : [];
        if (!cancelled) {
          setImages(list);
          setFromCache(false);
        }
        await setCachedWallpapers(list);
      } finally {
        if (!cancelled) setLoading(false);
      }
    }

    load();
    return () => {
      cancelled = true;
    };
  }, []);

  const handleDownloadZip = useCallback(async () => {
    if (images.length === 0) return;
    setDownloadingZip(true);
    setZipProgress(0);

    try {
      const { default: JSZip } = await import('jszip');
      const zip = new JSZip();

      for (let i = 0; i < images.length; i++) {
        const url = images[i];
        try {
          const res = await fetch(url);
          const blob = await res.blob();
          const filename = url.split('/').pop() || `wallpaper-${i + 1}.jpg`;
          zip.file(filename, blob);
        } catch {
          // Skip a single failed image rather than aborting the whole
          // ZIP -- one broken URL shouldn't block downloading the rest.
        }
        setZipProgress(Math.round(((i + 1) / images.length) * 100));
      }

      const content = await zip.generateAsync({ type: 'blob' });
      const url = URL.createObjectURL(content);
      const a = document.createElement('a');
      a.href = url;
      a.download = 'wallpapers.zip';
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
    } finally {
      setDownloadingZip(false);
    }
  }, [images]);

  useEffect(() => {
    if (!slideshowOpen || images.length === 0) return;
    const timer = setInterval(() => {
      setSlideIndex((i) => (i + 1) % images.length);
    }, SLIDESHOW_INTERVAL_MS);
    return () => clearInterval(timer);
  }, [slideshowOpen, images.length]);

  const openSlideshow = (startIndex = 0) => {
    setSlideIndex(startIndex);
    setSlideshowOpen(true);
  };

  if (loading) {
    return <p style={{ textAlign: 'center' }}>వాల్‌పేపర్లు లోడ్ అవుతున్నాయి…</p>;
  }

  return (
    <div>
      <p style={{ textAlign: 'center', fontSize: '.72rem', color: 'var(--text-muted)', margin: '0 0 .5rem' }}>
        {fromCache ? 'స్థానిక కాష్ నుండి లోడ్ అయ్యింది' : 'సర్వర్ నుండి తాజాగా లోడ్ అయ్యింది'}
      </p>

      <div style={{ display: 'flex', gap: '.6rem', justifyContent: 'center', marginBottom: '1rem', flexWrap: 'wrap' }}>
        <button
          type="button"
          onClick={() => openSlideshow(0)}
          disabled={images.length === 0}
          style={{
            padding: '.6rem 1.1rem',
            borderRadius: 999,
            background: 'var(--nav-bg)',
            color: 'var(--text-onNav)',
            border: 'none',
            fontWeight: 700,
            fontSize: '.85rem',
            opacity: images.length === 0 ? 0.5 : 1,
          }}
        >
          స్లైడ్‌షో చూడండి
        </button>

        <button
          type="button"
          onClick={handleDownloadZip}
          disabled={downloadingZip || images.length === 0}
          style={{
            padding: '.6rem 1.1rem',
            borderRadius: 999,
            background: 'var(--nav-active-bg)',
            color: 'var(--nav-active-fg)',
            border: 'none',
            fontWeight: 700,
            fontSize: '.85rem',
            opacity: downloadingZip || images.length === 0 ? 0.6 : 1,
          }}
        >
          {downloadingZip ? `జిప్ తయారవుతోంది... ${zipProgress}%` : 'అన్నీ జిప్‌గా డౌన్‌లోడ్ చేయండి'}
        </button>
      </div>

      <WallpapersClient images={images} onImageClick={openSlideshow} />

      {slideshowOpen && images.length > 0 && (
        <div
          role="dialog"
          aria-modal="true"
          style={{
            position: 'fixed',
            inset: 0,
            background: 'rgba(0,0,0,0.9)',
            zIndex: 2000,
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            justifyContent: 'center',
          }}
        >
          <button
            type="button"
            onClick={() => setSlideshowOpen(false)}
            aria-label="మూసివేయి"
            style={{
              position: 'absolute',
              top: 20,
              right: 20,
              background: 'none',
              border: 'none',
              color: '#fff',
              fontSize: '2rem',
              cursor: 'pointer',
              lineHeight: 1,
            }}
          >
            ×
          </button>

          <img
            src={images[slideIndex]}
            alt={`వాల్‌పేపర్ ${slideIndex + 1}`}
            style={{ maxWidth: '90vw', maxHeight: '75vh', borderRadius: 12, objectFit: 'contain' }}
          />

          <div style={{ display: 'flex', alignItems: 'center', gap: '1.5rem', marginTop: '1.2rem' }}>
            <button
              type="button"
              onClick={() => setSlideIndex((i) => (i - 1 + images.length) % images.length)}
              aria-label="మునుపటి"
              style={{ background: 'none', border: 'none', color: '#fff', fontSize: '1.8rem', cursor: 'pointer' }}
            >
              ‹
            </button>
            <span style={{ color: '#fff', fontSize: '.85rem' }}>
              {slideIndex + 1} / {images.length}
            </span>
            <button
              type="button"
              onClick={() => setSlideIndex((i) => (i + 1) % images.length)}
              aria-label="తరువాతి"
              style={{ background: 'none', border: 'none', color: '#fff', fontSize: '1.8rem', cursor: 'pointer' }}
            >
              ›
            </button>
          </div>
        </div>
      )}
    </div>
  );
}