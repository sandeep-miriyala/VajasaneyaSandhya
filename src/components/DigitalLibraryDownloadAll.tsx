'use client';

// DigitalLibraryDownloadAll.tsx
import { useState, useCallback } from 'react';
import JSZip from 'jszip';
import { saveAs } from 'file-saver';
import { 
  getCachedBooks, 
  setCachedBooks, 
  getCachedVideos, 
  setCachedVideos, 
  getCachedWallpapers, 
  setCachedWallpapers, 
  type VideoItem 
} from './libraryCache';

interface AudioItem {
  file: string;
  title?: string;
}

interface QueueItem {
  category: 'పుస్తకాలు' | 'వాల్‌పేపర్లు' | 'వీడియోలు' | 'ఆడియోలు';
  folderName: 'Books' | 'Wallpapers' | 'Videos' | 'Audio';
  categoryIcon: string;
  url: string;
  filename: string;
}

async function loadBooks(): Promise<string[]> {
  const cached = await getCachedBooks();
  if (cached) return cached;
  const res = await fetch('/api/books');
  const data = await res.json();
  await setCachedBooks(data);
  return data;
}

async function loadVideos(): Promise<VideoItem[]> {
  const cached = await getCachedVideos();
  if (cached) return cached;
  const res = await fetch('/api/videos');
  const data: VideoItem[] = await res.json();
  await setCachedVideos(data);
  return data;
}

async function loadWallpapers(): Promise<string[]> {
  const cached = await getCachedWallpapers();
  if (cached) return cached;
  const res = await fetch('/api/wallpapers');
  const data = await res.json();
  const list = Array.isArray(data) ? data : [];
  await setCachedWallpapers(list);
  return list;
}

async function loadAudios(): Promise<AudioItem[]> {
  // Update with your audio caching or endpoint if available
  const res = await fetch('/api/audios'); 
  const data = await res.json();
  return data;
}

export default function DigitalLibraryDownloadAll() {
  const [downloading, setDownloading] = useState(false);
  const [currentLabel, setCurrentLabel] = useState('');
  const [progress, setProgress] = useState(0);
  const [total, setTotal] = useState(0);

  const handleDownloadAllZip = useCallback(async () => {
    setDownloading(true);
    setProgress(0);
    setCurrentLabel('జాబితా తయారు చేస్తోంది...');

    try {
      const [books, videos, wallpapers, audios] = await Promise.all([
        loadBooks(),
        loadVideos(),
        loadWallpapers(),
        loadAudios(),
      ]);

      const queue: QueueItem[] = [
        ...books.map((name) => ({
          category: 'పుస్తకాలు' as const,
          folderName: 'Books' as const,
          categoryIcon: '📘',
          url: encodeURI(`/books/${name}`),
          filename: name,
        })),
        ...wallpapers.map((url, i) => ({
          category: 'వాల్‌పేపర్లు' as const,
          folderName: 'Wallpapers' as const,
          categoryIcon: '🖼️',
          url,
          filename: url.split('/').pop() || `wallpaper-${i + 1}.jpg`,
        })),
        ...videos.map((v) => ({
          category: 'వీడియోలు' as const,
          folderName: 'Videos' as const,
          categoryIcon: '🎥',
          url: `/video/${v.file}`,
          filename: v.file,
        })),
        ...audios.map((a) => ({
          category: 'ఆడియోలు' as const,
          folderName: 'Audio' as const,
          categoryIcon: '🎧',
          url: `/audio/${a.file}`,
          filename: a.file,
        })),
      ];

      setTotal(queue.length);

      const zip = new JSZip();
      const rootFolder = zip.folder('Digital_Library');

      for (let i = 0; i < queue.length; i++) {
        const item = queue[i];
        setCurrentLabel(`${item.categoryIcon} ${item.category}: ${item.filename}`);

        try {
          const res = await fetch(item.url);
          if (res.ok) {
            const blob = await res.blob();
            rootFolder?.folder(item.folderName)?.file(item.filename, blob);
          }
        } catch (err) {
          console.error(`Failed to fetch file: ${item.filename}`, err);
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