'use client';
import { useQueryClient } from "@tanstack/react-query";
import { libraryManifestQuery } from "@/lib/query/queries";

import { useState, useCallback } from 'react';
import JSZip from 'jszip';
import { DownloadIcon } from '@yuktishaalaa/yuktai/icons';
import { saveAs } from 'file-saver';

interface QueueItem {
  folderName: string;
  url: string;
  filename: string;
}

interface FailedFile {
  folderName: string;
  filename: string;
  reason: string;
}

export default function DigitalLibraryDownloadAll({ compact = false }: { compact?: boolean } = {}) {
  const queryClient = useQueryClient();
  const [downloading, setDownloading] = useState(false);
  const [currentLabel, setCurrentLabel] = useState('');
  const [progress, setProgress] = useState(0);
  const [total, setTotal] = useState(0);
  // FIXED — failures used to be silently swallowed (console.error only,
  // invisible unless someone opened dev tools). Now tracked and shown
  // directly in the UI, with the SPECIFIC reason each one failed —
  // this is what actually lets you see "audio/video/books are being
  // skipped" instead of just noticing the ZIP looks incomplete.
  const [failedFiles, setFailedFiles] = useState<FailedFile[]>([]);

  const handleDownloadAllZip = useCallback(async () => {
    setDownloading(true);
    setProgress(0);
    setFailedFiles([]);
    setCurrentLabel('జాబితా సేకరిస్తోంది...');

    try {
      // FIXED — was fetch('/api/manifest'), a serverless FUNCTION that
      // calls fs.readdirSync() at runtime. outputFileTracingExcludes
      // (needed to keep this function under Vercel's 250MB size limit)
      // means books/audio/video are never bundled into that function's
      // filesystem, so it always found them empty. Now fetches the
      // STATIC manifest generated once at build time — a plain JSON
      // file served by Vercel's CDN, no function involved at all, so
      // the exclusion setting can never conflict with this again.
      // TanStack Query cache: videos, books తో ఒకే manifest, ఒక్కసారే తెస్తుంది
      const manifestData = (await queryClient
        .fetchQuery(libraryManifestQuery())
        .catch(() => {
          throw new Error('ఫైళ్ల జాబితా పొందడంలో విఫలమైంది');
        })) as Record<string, string[]>;
      const queue: QueueItem[] = [];

      Object.entries(manifestData).forEach(([folder, files]) => {
        if (Array.isArray(files)) {
          files.forEach((file) => {
            queue.push({
              folderName: folder,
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
      const failures: FailedFile[] = [];

      for (let i = 0; i < queue.length; i += BATCH_SIZE) {
        const batch = queue.slice(i, i + BATCH_SIZE);

        await Promise.all(
          batch.map(async (item) => {
            setCurrentLabel(`📁 ${item.folderName}: ${item.filename}`);
            try {
              const fileRes = await fetch(item.url);
              const contentType = fileRes.headers.get('content-type');

              if (!fileRes.ok) {
                // Specific, visible reason instead of a silent skip —
                // this is exactly what tells you WHY a file is missing
                // (404 = file genuinely isn't at that URL on the
                // server, which is the "outputFileTracingExcludes"
                // theory; other statuses point elsewhere).
                failures.push({
                  folderName: item.folderName,
                  filename: item.filename,
                  reason: `HTTP ${fileRes.status} — ఫైల్ సర్వర్‌లో దొరకలేదు`,
                });
                return;
              }

              if (contentType && contentType.includes('text/html')) {
                // The server responded 200 OK but with an HTML page
                // instead of the actual file — usually a custom 404/
                // fallback page being served instead of a real 404
                // status, which the check above wouldn't catch alone.
                failures.push({
                  folderName: item.folderName,
                  filename: item.filename,
                  reason: 'సర్వర్ HTML పేజీ పంపింది, అసలు ఫైల్ కాదు',
                });
                return;
              }

              const blob = await fileRes.blob();
              rootFolder?.folder(item.folderName)?.file(item.filename, blob);
            } catch (err) {
              failures.push({
                folderName: item.folderName,
                filename: item.filename,
                reason: err instanceof Error ? err.message : 'నెట్‌వర్క్ లోపం',
              });
            } finally {
              completedCount++;
              setProgress(completedCount);
            }
          })
        );
      }

      setFailedFiles(failures);

      setCurrentLabel('ZIP ఫైల్ సిద్ధం చేస్తోంది...');
      const zipBlob = await zip.generateAsync({ type: 'blob' });
      saveAs(zipBlob, 'Vajasaneya_Digital_Library.zip');

      setCurrentLabel(
        failures.length > 0
          ? `పూర్తయింది — ${failures.length} ఫైళ్లు విఫలమయ్యాయి (కింద చూడండి)`
          : 'డౌన్‌లోడ్ పూర్తయింది!'
      );
    } catch (err) {
      console.error('ZIP ప్రాసెస్ విఫలమైంది:', err);
      setCurrentLabel('డౌన్‌లోడ్ విఫలమైంది!');
    } finally {
      setTimeout(() => setDownloading(false), 2500);
    }
  }, []);

  const percent = total > 0 ? Math.round((progress / total) * 100) : 0;

  // COMPACT MODE — added specifically for TabsSection's header-row
  // usage (back button + this, side by side). The full card (480px,
  // its own padding/shadow/border) was designed as a standalone hero
  // block for the library home grid — cramming that same card inline
  // next to a small text button is exactly why it looked disconnected
  // and stacked oddly on mobile. This is a small button matching the
  // back-link's visual weight instead, with the same click behavior,
  // progress, and failure list — just without the heavy card chrome.
  if (compact) {
    return (
      <div style={{ display: 'inline-flex', flexDirection: 'column', alignItems: 'flex-end', gap: 4 }}>
        <button
          type="button"
          onClick={handleDownloadAllZip}
          disabled={downloading}
          style={{
            padding: '.5rem .9rem',
            borderRadius: 999,
            background: 'var(--nav-bg, #20204f)',
            color: '#ffffff',
            border: 'none',
            fontWeight: 700,
            fontSize: '.78rem',
            opacity: downloading ? 0.7 : 1,
            cursor: downloading ? 'not-allowed' : 'pointer',
            whiteSpace: 'nowrap',
          }}
        >
          {downloading ? `${percent}%...` : 'ZIP డౌన్‌లోడ్'}
        </button>
        {downloading && (
          <p style={{ fontSize: '.68rem', color: 'var(--text-muted, #64748b)', margin: 0, maxWidth: 160, textAlign: 'right', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
            {currentLabel}
          </p>
        )}
        {!downloading && failedFiles.length > 0 && (
          <p style={{ fontSize: '.68rem', color: 'var(--error, #8f1d3a)', margin: 0 }}>
            ⚠ {failedFiles.length} విఫలం
          </p>
        )}
      </div>
    );
  }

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
        <DownloadIcon size={20} style={{ verticalAlign: '-4px', marginRight: 6 }} />
        మొత్తం డిజిటల్ లైబ్రరీ డౌన్‌లోడ్ (ZIP)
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

      {/* Visible failure list — this is what actually surfaces
          "audio/video/books are being skipped" instead of a silently
          incomplete ZIP with no explanation at all. */}
      {!downloading && failedFiles.length > 0 && (
        <div
          style={{
            marginTop: '1.2rem',
            padding: '.9rem 1rem',
            borderRadius: 14,
            background: 'var(--error-bg, #fdf0f3)',
            border: '1px solid var(--error, #8f1d3a)',
            textAlign: 'left',
          }}
        >
          <p style={{ color: 'var(--error, #8f1d3a)', fontWeight: 700, fontSize: '.85rem', margin: '0 0 .5rem' }}>
            ⚠ {failedFiles.length} ఫైళ్లు డౌన్‌లోడ్ కాలేదు:
          </p>
          <div style={{ maxHeight: 180, overflowY: 'auto' }}>
            {failedFiles.map((f, i) => (
              <p key={i} style={{ fontSize: '.75rem', color: 'var(--text-main, #333)', margin: '0 0 .3rem', lineHeight: 1.4 }}>
                📁 <strong>{f.folderName}</strong>/{f.filename} — {f.reason}
              </p>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}