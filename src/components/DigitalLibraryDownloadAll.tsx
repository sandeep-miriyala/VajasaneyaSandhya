'use client';

// DigitalLibraryDownloadAll.tsx
import { useState, useCallback } from 'react';
import JSZip from 'jszip';
import { saveAs } from 'file-saver';

interface LibraryResponse {
  books?: string[];
  audio?: string[];
  videos?: string[];
  wallpapers?: string[];
  posters?: string[];
}

interface QueueItem {
  category: string;
  folderName: string;
  categoryIcon: string;
  url: string;
  filename: string;
}

export default function DigitalLibraryDownloadAll() {
  const [downloading, setDownloading] = useState(false);
  const [currentLabel, setCurrentLabel] = useState('');
  const [progress, setProgress] = useState(0);
  const [total, setTotal] = useState(0);

  const handleDownloadAllZip = useCallback(async () => {
    setDownloading(true);
    setProgress(0);
    setCurrentLabel('జాబితా సేకరిస్తోంది...');

    try {
      const res = await fetch('/api/library');
      if (!res.ok) throw new Error(`API returned HTTP ${res.status}`);

      const data: LibraryResponse = await res.json();

      const queue: QueueItem[] = [];

      // 1. Books (/public/books)
      if (Array.isArray(data.books)) {
        data.books.forEach((file) => {
          queue.push({
            category: 'పుస్తకాలు',
            folderName: 'Books',
            categoryIcon: '📘',
            url: encodeURI(`/books/${file}`),
            filename: file,
          });
        });
      }

      // 2. Audio (/public/audio)
      if (Array.isArray(data.audio)) {
        data.audio.forEach((file) => {
          queue.push({
            category: 'ఆడియోలు',
            folderName: 'Audio',
            categoryIcon: '🎧',
            url: encodeURI(`/audio/${file}`),
            filename: file,
          });
        });
      }

      // 3. Video (/public/video)
      if (Array.isArray(data.videos)) {
        data.videos.forEach((file) => {
          queue.push({
            category: 'వీడియోలు',
            folderName: 'Videos',
            categoryIcon: '🎥',
            url: encodeURI(`/video/${file}`),
            filename: file,
          });
        });
      }

      // 4. Wallpapers (Optional)
      if (Array.isArray(data.wallpapers) && data.wallpapers.length > 0) {
        data.wallpapers.forEach((file, i) => {
          queue.push({
            category: 'వాల్‌పేపర్లు',
            folderName: 'Wallpapers',
            categoryIcon: '🖼️',
            url: encodeURI(`/wallpapers/${file}`),
            filename: file || `wallpaper-${i + 1}.jpg`,
          });
        });
      }

      // 5. Posters / Calendar (Optional)
      if (Array.isArray(data.posters) && data.posters.length > 0) {
        data.posters.forEach((file, i) => {
          queue.push({
            category: 'క్యాలెండర్',
            folderName: 'Calendar',
            categoryIcon: '📅',
            url: encodeURI(`/posters/${file}`),
            filename: file || `poster-${i + 1}.png`,
          });
        });
      }

      if (queue.length === 0) {
        setCurrentLabel('లైబ్రరీలో ఫైళ్లు ఏవీ లేవు!');
        setTimeout(() => setDownloading(false), 2000);
        return;
      }

      setTotal(queue.length);

      const zip = new JSZip();
      const rootFolder = zip.folder('Digital_Library');

      // Process downloads in parallel batches of 4
      const BATCH_SIZE = 4;
      let completedCount = 0;

      for (let i = 0; i < queue.length; i += BATCH_SIZE) {
        const batch = queue.slice(i, i + BATCH_SIZE);

        await Promise.all(
          batch.map(async (item) => {
            setCurrentLabel(`${item.categoryIcon} ${item.category}: ${item.filename}`);
            try {
              const fileRes = await fetch(item.url);
              const contentType = fileRes.headers.get('content-type');

              // Reject 404 HTML fallback responses
              if (fileRes.ok && (!contentType || !contentType.includes('text/html'))) {
                const blob = await fileRes.blob();
                rootFolder?.folder(item.folderName)?.file(item.filename, blob);
              } else {
                console.warn(`Skipping missing/invalid file (${fileRes.status}): ${item.url}`);
              }
            } catch (err) {
              console.error(`Download failed: ${item.filename}`, err);
            } finally {
              completedCount++;
              setProgress(completedCount);
            }
          })
        );
      }

      setCurrentLabel('జిప్ ఫైల్ సిద్ధం చేస్తోంది...');
      const zipBlob = await zip.generateAsync({ type: 'blob' });
      saveAs(zipBlob, 'Digital_Library.zip');

      setCurrentLabel('పూర్తయింది!');
    } catch (err) {
      console.error('ZIP process failed:', err);
      setCurrentLabel('డౌన్‌లోడ్ విఫలమైంది!');
    } finally {
      setTimeout(() => setDownloading(false), 2000);
    }
  }, []);

  const percent = total > 0 ? Math.round((progress / total) * 100) : 0;

  return (
    <div
      style={{
        maxWidth: 480,
        margin: '0 auto',
        padding: '1.1rem 1.25rem',
        borderRadius: 20,
        background: 'var(--card-bg, #fff)',
        border: '1px solid var(--border-color, #ddd)',
        boxShadow: '0 4px 16px rgba(0,0,0,0.08)',
        textAlign: 'center',
      }}
    >
      <h2 style={{ color: 'var(--nav-bg, #20204f)', fontWeight: 800, fontSize: '1.05rem', margin: '0 0 .3rem' }}>
        📚 మొత్తం డిజిటల్ లైబ్రరీ డౌన్‌లోడ్ (ZIP)
      </h2>
      <p style={{ color: 'var(--text-muted, #666)', fontSize: '.8rem', margin: '0 0 1rem' }}>
        పుస్తకాలు, వాల్‌పేపర్లు, వీడియోలు, ఆడియోలు — అన్నీ ఒకే ZIP ఫైల్‌గా
      </p>

      <button
        type="button"
        onClick={handleDownloadAllZip}
        disabled={downloading}
        style={{
          width: '100%',
          padding: '.75rem 1rem',
          borderRadius: 999,
          background: 'var(--nav-bg, #20204f)',
          color: '#fff',
          border: 'none',
          fontWeight: 700,
          fontSize: '.9rem',
          opacity: downloading ? 0.7 : 1,
          cursor: downloading ? 'not-allowed' : 'pointer',
        }}
      >
        {downloading ? 'జిప్ ఫైల్ తయారవుతోంది...' : 'మొత్తం లైబ్రరీ ZIP గా డౌన్‌లోడ్ చేయండి'}
      </button>

      {downloading && (
        <div style={{ marginTop: '1rem' }}>
          <div style={{ height: 8, borderRadius: 999, background: '#eee', overflow: 'hidden' }}>
            <div
              style={{
                height: '100%',
                width: `${percent}%`,
                background: 'var(--nav-active-bg, #d4a017)',
                transition: 'width 0.2s linear',
              }}
            />
          </div>
          <p style={{ fontSize: '.75rem', color: 'var(--text-muted, #666)', margin: '.5rem 0 0' }}>
            {total > 0 ? `${progress} / ${total} — ${percent}%` : ''}
          </p>
          <p style={{ fontSize: '.72rem', color: 'var(--text-muted, #888)', margin: '.3rem 0 0' }}>
            {currentLabel}
          </p>
        </div>
      )}
    </div>
  );
}