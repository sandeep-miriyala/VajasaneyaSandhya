'use client';

// DigitalLibraryDownloadAll.tsx
import { useState, useCallback } from 'react';
import JSZip from 'jszip';
import { saveAs } from 'file-saver';

interface LibraryResponse {
  books: string[];
  audio: string[];
  wallpapers: string[];
  videos: string[];
  posters: string[];
}

interface QueueItem {
  category: 'పుస్తకాలు' | 'వాల్‌పేపర్లు' | 'వీడియోలు' | 'ఆడియోలు' | 'క్యాలెండర్';
  folderName: 'Books' | 'Wallpapers' | 'Videos' | 'Audio' | 'Calendar';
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
      // Single API fetch for all library assets
      const res = await fetch('/api/library');
      if (!res.ok) throw new Error(`API error: ${res.status}`);

      const data: LibraryResponse = await res.json();

      const queue: QueueItem[] = [
        ...data.books.map((file) => ({
          category: 'పుస్తకాలు' as const,
          folderName: 'Books' as const,
          categoryIcon: '📘',
          url: encodeURI(`/books/${file}`),
          filename: file,
        })),
        ...data.wallpapers.map((file, i) => ({
          category: 'వాల్‌పేపర్లు' as const,
          folderName: 'Wallpapers' as const,
          categoryIcon: '🖼️',
          url: encodeURI(`/wallpapers/${file}`),
          filename: file || `wallpaper-${i + 1}.jpg`,
        })),
        ...data.videos.map((file) => ({
          category: 'వీడియోలు' as const,
          folderName: 'Videos' as const,
          categoryIcon: '🎥',
          url: encodeURI(`/video/${file}`),
          filename: file,
        })),
        ...data.audio.map((file) => ({
          category: 'ఆడియోలు' as const,
          folderName: 'Audio' as const,
          categoryIcon: '🎧',
          url: encodeURI(`/audio/${file}`),
          filename: file,
        })),
        ...data.posters.map((file, i) => ({
          category: 'క్యాలెండర్' as const,
          folderName: 'Calendar' as const,
          categoryIcon: '📅',
          url: encodeURI(`/posters/${file}`),
          filename: file || `poster-${i + 1}.png`,
        })),
      ];

      setTotal(queue.length);

      const zip = new JSZip();
      const rootFolder = zip.folder('Digital_Library');

      for (let i = 0; i < queue.length; i++) {
        const item = queue[i];
        setCurrentLabel(`${item.categoryIcon} ${item.category}: ${item.filename}`);

        try {
          const fileRes = await fetch(item.url);
          const contentType = fileRes.headers.get('content-type');

          if (fileRes.ok && (!contentType || !contentType.includes('text/html'))) {
            const blob = await fileRes.blob();
            rootFolder?.folder(item.folderName)?.file(item.filename, blob);
          } else {
            console.warn(`Skipping missing/invalid asset: ${item.url}`);
          }
        } catch (err) {
          console.error(`Failed to download ${item.filename}`, err);
        }

        setProgress(i + 1);
      }

      setCurrentLabel('జిప్ ఫైల్ సిద్ధం చేస్తోంది...');
      const zipBlob = await zip.generateAsync({ type: 'blob' });
      saveAs(zipBlob, 'Digital_Library.zip');

      setCurrentLabel('పూర్తయింది!');
    } catch (err) {
      console.error('ZIP generation failed:', err);
      setCurrentLabel('డౌన్‌లోడ్ విఫలమైంది!');
    } finally {
      setTimeout(() => setDownloading(false), 1500);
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
        పుస్తకాలు, వాల్‌పేపర్లు, వీడియోలు, ఆడియోలు, క్యాలెండర్లు — అన్నీ ఒకే ZIP ఫైల్‌గా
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