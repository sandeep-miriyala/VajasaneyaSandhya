'use client';

import { useState, useCallback } from 'react';
import JSZip from 'jszip';
import { saveAs } from 'file-saver';

interface QueueItem {
  folderName: string;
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
      // API Route ద్వారా ఫైళ్ల మానిఫెస్ట్ డేటాను పొందుతుంది
      const manifestRes = await fetch('/api/manifest');
      if (!manifestRes.ok) throw new Error('ఫైళ్ల జాబితా పొందడంలో విఫలమైంది');

      const manifestData: Record<string, string[]> = await manifestRes.json();
      const queue: QueueItem[] = [];

      Object.entries(manifestData).forEach(([folder, files]) => {
        if (Array.isArray(files)) {
          files.forEach((file) => {
            queue.push({
              folderName: folder,
              // FIXED — was encodeURIComponent(folder), which escapes
              // the '/' in a nested key like "icons/Calendar" into
              // "%2F", producing a broken URL that 404s. Folder path
              // segments are safe to use directly (slashes are
              // meaningful URL separators, not something to escape
              // away) — only the filename itself needs encoding.
              url: `/${folder}/${encodeURIComponent(file)}`,
              filename: file,
            });
          });
        }
      });

      if (queue.length === 0) {
        setCurrentLabel('లైబ్రరీలో ఫైళ్లు ఏవీ కనుగొనబడలేదు!');
        setTimeout(() => setDownloading(false), 2500);
        return;
      }

      setTotal(queue.length);

      const zip = new JSZip();
      const rootFolder = zip.folder('Vajasaneya_Digital_Library');

      const BATCH_SIZE = 3;
      let completedCount = 0;

      for (let i = 0; i < queue.length; i += BATCH_SIZE) {
        const batch = queue.slice(i, i + BATCH_SIZE);

        await Promise.all(
          batch.map(async (item) => {
            setCurrentLabel(`📁 ${item.folderName}: ${item.filename}`);
            try {
              const fileRes = await fetch(item.url);
              const contentType = fileRes.headers.get('content-type');

              if (fileRes.ok && (!contentType || !contentType.includes('text/html'))) {
                const blob = await fileRes.blob();
                rootFolder?.folder(item.folderName)?.file(item.filename, blob);
              }
            } catch (err) {
              console.error(`డౌన్‌లోడ్ విఫలమైంది: ${item.filename}`, err);
            } finally {
              completedCount++;
              setProgress(completedCount);
            }
          })
        );
      }

      setCurrentLabel('ZIP ఫైల్ సిద్ధం చేస్తోంది...');
      const zipBlob = await zip.generateAsync({ type: 'blob' });
      saveAs(zipBlob, 'Vajasaneya_Digital_Library.zip');

      setCurrentLabel('డౌన్‌లోడ్ పూర్తయింది!');
    } catch (err) {
      console.error('ZIP ప్రాసెస్ విఫలమైంది:', err);
      setCurrentLabel('డౌన్‌లోడ్ విఫలమైంది!');
    } finally {
      setTimeout(() => setDownloading(false), 2500);
    }
  }, []);

  const percent = total > 0 ? Math.round((progress / total) * 100) : 0;

  return (
    <div
      style={{
        maxWidth: 480,
        margin: '0 auto',
        padding: '1.25rem',
        borderRadius: 20,
        background: 'var(--card-bg, #ffffff)',
        border: '1px solid var(--border-color, #e2e8f0)',
        boxShadow: '0 4px 16px rgba(0,0,0,0.08)',
        textAlign: 'center',
      }}
    >
      <h2 style={{ color: 'var(--nav-bg, #20204f)', fontWeight: 800, fontSize: '1.1rem', margin: '0 0 .4rem' }}>
        📚 మొత్తం డిజిటల్ లైబ్రరీ డౌన్‌లోడ్ (ZIP)
      </h2>
      <p style={{ color: 'var(--text-muted, #64748b)', fontSize: '.85rem', margin: '0 0 1.2rem' }}>
        పుస్తకాలు, ఆడియోలు, వీడియోలు — అన్నీ ఒకే ZIP ఫైల్‌గా
      </p>

      <button
        type="button"
        onClick={handleDownloadAllZip}
        disabled={downloading}
        style={{
          width: '100%',
          padding: '.8rem 1.2rem',
          borderRadius: 999,
          background: 'var(--nav-bg, #20204f)',
          color: '#ffffff',
          border: 'none',
          fontWeight: 700,
          fontSize: '.95rem',
          opacity: downloading ? 0.7 : 1,
          cursor: downloading ? 'not-allowed' : 'pointer',
          transition: 'all 0.2s ease',
        }}
      >
        {downloading ? 'జిప్ ఫైల్ తయారవుతోంది...' : 'మొత్తం లైబ్రరీ ZIP గా డౌన్‌లోడ్ చేయండి'}
      </button>

      {downloading && (
        <div style={{ marginTop: '1.2rem' }}>
          <div style={{ height: 8, borderRadius: 999, background: '#e2e8f0', overflow: 'hidden' }}>
            <div
              style={{
                height: '100%',
                width: `${percent}%`,
                background: 'var(--nav-active-bg, #d4a017)',
                transition: 'width 0.2s linear',
              }}
            />
          </div>
          <p style={{ fontSize: '.8rem', color: 'var(--text-muted, #475569)', margin: '.6rem 0 0', fontWeight: 600 }}>
            {total > 0 ? `${progress} / ${total} — ${percent}%` : ''}
          </p>
          <p style={{ fontSize: '.75rem', color: 'var(--text-muted, #64748b)', margin: '.3rem 0 0', textOverflow: 'ellipsis', overflow: 'hidden', whiteSpace: 'nowrap' }}>
            {currentLabel}
          </p>
        </div>
      )}
    </div>
  );
}