'use client';

import React, { useEffect, useState } from 'react';
import { FiPlay, FiDownload, FiX, FiVideo, FiLoader } from 'react-icons/fi';

type VideoItem = {
  file: string;
  label: string;
};

export default function VideoGallery() {
  const [videos, setVideos] = useState<VideoItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [active, setActive] = useState<VideoItem | null>(null);
  const [downloadingFile, setDownloadingFile] = useState<string | null>(null);

  useEffect(() => {
    fetch('/api/videos')
      .then((res) => res.json())
      .then((data: VideoItem[]) => setVideos(data))
      .finally(() => setLoading(false));
  }, []);

  // Close modal on Escape
  useEffect(() => {
    if (!active) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setActive(null);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [active]);

  const downloadOne = async (item: VideoItem, e?: React.MouseEvent) => {
    e?.stopPropagation();
    setDownloadingFile(item.file);
    try {
      const res = await fetch(`/videos/${item.file}`);
      const blob = await res.blob();
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = item.file;
      document.body.appendChild(a);
      a.click();
      a.remove();
      URL.revokeObjectURL(url);
    } finally {
      setDownloadingFile(null);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center py-16 text-gray-500 gap-2">
        <FiLoader className="animate-spin" />
        లోడ్ అవుతోంది…
      </div>
    );
  }

  if (videos.length === 0) {
    return (
      <div className="text-center py-16 text-gray-500">
        వీడియోలు ఏవీ కనుగొనబడలేదు.
      </div>
    );
  }

  return (
    <section className="max-w-6xl mx-auto p-4">

      {/* GRID */}
      <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-4">
        {videos.map((item) => (
          <div
            key={item.file}
            onClick={() => setActive(item)}
            className="
              group relative rounded-lg overflow-hidden border border-gray-200
              bg-black cursor-pointer aspect-video
              hover:border-indigo-500 transition
            "
          >
            {/* Thumbnail via video element (first frame) */}
            <video
              src={`/videos/${item.file}#t=0.5`}
              preload="metadata"
              muted
              className="w-full h-full object-cover opacity-90 group-hover:opacity-70 transition"
            />

            {/* Play overlay */}
            <div className="absolute inset-0 flex items-center justify-center">
              <div className="w-12 h-12 rounded-full bg-white/90 flex items-center justify-center shadow-lg group-hover:scale-110 transition">
                <FiPlay className="text-indigo-700 ml-0.5" size={20} />
              </div>
            </div>

            {/* Download button */}
            <button
              onClick={(e) => downloadOne(item, e)}
              disabled={downloadingFile === item.file}
              aria-label={`Download ${item.label}`}
              className="
                absolute top-2 right-2 w-8 h-8 rounded-full
                bg-black/60 hover:bg-black/80 text-white
                flex items-center justify-center
                disabled:opacity-50
              "
            >
              {downloadingFile === item.file ? (
                <FiLoader className="animate-spin" size={14} />
              ) : (
                <FiDownload size={14} />
              )}
            </button>

            {/* Label */}
            <div className="absolute bottom-0 inset-x-0 bg-gradient-to-t from-black/80 to-transparent px-2 py-2">
              <span className="flex items-center gap-1 text-white text-xs font-medium truncate">
                <FiVideo className="shrink-0" size={12} />
                {item.label}
              </span>
            </div>
          </div>
        ))}
      </div>

      {/* FULLSCREEN MODAL PLAYER */}
      {active && (
        <div
          className="fixed inset-0 z-50 bg-black/95 flex items-center justify-center p-4"
          onClick={() => setActive(null)}
        >
          <button
            onClick={() => setActive(null)}
            aria-label="Close"
            className="absolute top-4 right-4 w-10 h-10 rounded-full bg-white/10 hover:bg-white/20 text-white flex items-center justify-center"
          >
            <FiX size={20} />
          </button>

          <div
            className="w-full max-w-5xl"
            onClick={(e) => e.stopPropagation()}
          >
            <video
              src={`/videos/${active.file}`}
              controls
              autoPlay
              className="w-full max-h-[85vh] rounded-lg bg-black"
            />
            <div className="flex items-center justify-between mt-3 text-white">
              <span className="font-medium">{active.label}</span>
              <button
                onClick={(e) => downloadOne(active, e)}
                disabled={downloadingFile === active.file}
                className="inline-flex items-center gap-2 text-sm font-semibold text-indigo-300 hover:text-indigo-200 disabled:opacity-50"
              >
                {downloadingFile === active.file ? (
                  <FiLoader className="animate-spin" />
                ) : (
                  <FiDownload />
                )}
                డౌన్‌లోడ్
              </button>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}