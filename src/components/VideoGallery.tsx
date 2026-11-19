'use client';
import { useQueryClient } from "@tanstack/react-query";
import { libraryManifestQuery } from "@/lib/query/queries";

// VideoGallery.tsx
//
// Two additions to the original component:
//
// 1. IndexedDB caching (videoCache.ts) -- same pattern as the
//    wallpaper gallery, reduces repeat /api/videos calls.
//
// 2. "Download all" -- DELIBERATELY sequential individual downloads,
//    NOT a single ZIP file, unlike the wallpaper gallery. Videos are
//    typically tens to hundreds of MB each; bundling several into one
//    ZIP means holding all of them in browser memory simultaneously
//    while the archive is built -- a real crash risk on the
//    older/budget phones this app is built around. Sequential
//    downloads (staggered by 800ms, same pattern already used for
//    festival posters) write each file straight to disk one at a
//    time, never holding more than one video in memory at once, while
//    still being "click once, get everything" from the user's side.

import React, { useEffect, useState, useCallback } from 'react';
import { getCachedVideos, setCachedVideos, type VideoItem } from './libraryCache';

const DOWNLOAD_STAGGER_MS = 800;

export default function VideoGallery() {
  const queryClient = useQueryClient();
  const [videos, setVideos] = useState<VideoItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [fromCache, setFromCache] = useState(false);

  const [downloadingAll, setDownloadingAll] = useState(false);
  const [downloadProgress, setDownloadProgress] = useState(0);

  useEffect(() => {
    let cancelled = false;

    async function load() {
      const cached = await getCachedVideos();
      if (cached && !cancelled) {
        setVideos(cached);
        setFromCache(true);
        setLoading(false);
        return;
      }

      try {
        // FIXED — was fetch('/api/videos'), broken by the same
        // outputFileTracingExcludes issue as /api/manifest: that
        // serverless function's fs.readdirSync() always found the
        // video folder empty, since those files are deliberately kept
        // out of function bundles. Now reads the static build-time
        // manifest instead — no function involved, so it always has
        // the real file list. Derives the {file, label} shape this
        // component expects from the plain filename (manifest only
        // has filenames, not pre-made labels).
        // TanStack Query cache (ఒకే manifest అన్ని components కి)
        const manifestData = (await queryClient.fetchQuery(libraryManifestQuery())) as Record<string, string[]>;
        const videoFiles = manifestData.video || [];
        const data: VideoItem[] = videoFiles.map((file) => ({
          file,
          label: file.replace(/\.[^/.]+$/, ''), // strip extension for the label
        }));
        if (!cancelled) {
          setVideos(data);
          setFromCache(false);
        }
        await setCachedVideos(data);
      } finally {
        if (!cancelled) setLoading(false);
      }
    }

    load();
    return () => {
      cancelled = true;
    };
  }, []);

  const handleDownloadAll = useCallback(async () => {
    if (videos.length === 0) return;
    setDownloadingAll(true);
    setDownloadProgress(0);

    for (let i = 0; i < videos.length; i++) {
      const video = videos[i];
      const a = document.createElement('a');
      a.href = `/video/${video.file}`;
      a.download = video.file;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);

      setDownloadProgress(Math.round(((i + 1) / videos.length) * 100));
      await new Promise((resolve) => setTimeout(resolve, DOWNLOAD_STAGGER_MS));
    }

    setDownloadingAll(false);
  }, [videos]);

  if (loading) {
    return <p className="text-center py-8 text-gray-500">లోడ్ అవుతోంది…</p>;
  }

  if (videos.length === 0) {
    return <p className="text-center py-8 text-gray-500">వీడియోలు ఏవీ కనుగొనబడలేదు.</p>;
  }

  return (
    <section className="max-w-2xl mx-auto space-y-8">
      <p style={{ textAlign: 'center', fontSize: '.72rem', color: 'var(--text-muted)', margin: 0 }}>
        {fromCache ? 'స్థానిక కాష్ నుండి లోడ్ అయ్యింది' : 'సర్వర్ నుండి తాజాగా లోడ్ అయ్యింది'}
      </p>

      <div className="flex flex-col items-center gap-2">
        <button
          type="button"
          onClick={handleDownloadAll}
          disabled={downloadingAll}
          style={{
            padding: '.65rem 1.2rem',
            borderRadius: 999,
            background: 'var(--nav-bg)',
            color: 'var(--text-onNav)',
            border: 'none',
            fontWeight: 700,
            fontSize: '.88rem',
            opacity: downloadingAll ? 0.6 : 1,
          }}
        >
          {downloadingAll
            ? `డౌన్‌లోడ్ అవుతున్నాయి... ${downloadProgress}% (${videos.length} వీడియోలు)`
            : `అన్ని వీడియోలు డౌన్‌లోడ్ చేయండి (${videos.length})`}
        </button>
        {downloadingAll && (
          <p style={{ fontSize: '.72rem', color: 'var(--text-muted)', textAlign: 'center', maxWidth: 320 }}>
            ప్రతి వీడియో విడిగా డౌన్‌లోడ్ అవుతుంది — పెద్ద ఫైల్స్ కాబట్టి కొంత సమయం పట్టవచ్చు.
          </p>
        )}
      </div>

      {videos.map((item) => (
        <div key={item.file}>
          <h4 className="font-bold mb-2">{item.label}</h4>
          <video controls width="100%">
            <source src={`/video/${item.file}`} type="video/mp4" />
            Your browser does not support the video tag.
          </video>
        </div>
      ))}
    </section>
  );
}