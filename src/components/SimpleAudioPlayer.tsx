'use client';

import React, { useRef, useState } from 'react';
import { PlayIcon as FiPlay, PauseIcon as FiPause, MusicIcon as FiMusic, DownloadIcon as FiDownload } from "@yuktishaalaa/yuktai/icons";
import JSZip from 'jszip';
import { saveAs } from 'file-saver';

type AudioItem = {
  file: string;
  label: string;
};

const audioFiles: AudioItem[] = [
  { file: '1-tejosi-eka-1.mp3', label: '1-tejosi-eka-1' },
  { file: '1a-udityam-eka.mp3', label: '1a-udityam-eka' },
  { file: '1b-chitrandevanam-eka-1.mp3', label: '1b-chitrandevanam-eka-1' },
  { file: 'evening-agnischa-ma-manyusya-eka.mp3', label: 'Evening-agnischa-ma-manyusya-eka' },
  { file: 'evening-a-imamme-varuna-eka.mp3', label: 'Evening-a-imamme-varuna-eka' },
  { file: 'evening-b-tattvayami-brahmana-eka.mp3', label: 'Evening-b-tattvayami-brahmana-eka' },
  { file: 'evening-aaratri-parthivam-eka.mp3', label: 'Evening-aaratri-parthivam-eka' },
  { file: 'morning-suryascha-ma-manyusya-eka.mp3', label: 'Morning-suryascha-ma-manyusya-eka' },
  { file: 'morning-a-mitrasya-charsanidhritah-eka.mp3', label: 'Morning-a-mitrasya-charsanidhritah-eka' },
  { file: 'morning-b-devastva-savita-eka.mp3', label: 'Morning-b-devastva-savita-eka' },
  { file: 'morning-c-utthaya-brhati-eka.mp3', label: 'Morning-c-utthaya-brhati-eka' },
  { file: 'morning-c-vasavastva-eka.mp3', label: 'Morning-c-vasavastva-eka' },
  { file: 'morning-usastac-chitram-eka.mp3', label: 'Morning-usastac-chitram-eka' },
  { file: 'noon-apah-punantu-eka.mp3', label: 'Noon-apah-punantu-eka' },
  { file: 'noon-a-udayantamasah-eka.mp3', label: 'Noon-a-udayantamasah-eka' },
  { file: 'noon-b-taccaksur-devahitam-eka.mp3', label: 'Noon-b-taccaksur-devahitam-eka' },
  { file: 'noon-akrsnena-eka.mp3', label: 'Noon-akrsnena-eka' },
  { file: 'asavadityah-eka.mp3', label: 'Asavadityah-eka' },
  { file: 'apohisthaiti-tisrunam-1.mp3', label: 'Apohisthaiti-tisrunam-1' },
  { file: 'apohisthaiti-tisrunam.mp3', label: 'Apohisthaiti-tisrunam' },
  { file: 'idam-apah-eka-1.mp3', label: 'Idam-apah-eka-1' },
  { file: 'uttame-sikhara-eka.mp3', label: 'Uttame-sikhara-eka' },
  { file: 'om-bhurbhuvah-svah-eka.mp3', label: 'Om-bhurbhuvah-svah-eka' },
  { file: 'gayatryasya-ekapadi-eka.mp3', label: 'Gayatryasya-ekapadi-eka' },
  { file: 'deva-gatuvidah-eka.mp3', label: 'Deva-gatuvidah-eka' },
  { file: 'drupadadiva-eka-1.mp3', label: 'Drupadadiva-eka-1' },
  { file: 'sumitriyana-eka-1.mp3', label: 'Sumitriyana-eka-1' },
];

export default function SimpleAudioPlayer() {
  const audioRef = useRef<HTMLAudioElement>(null);
  const [currentIndex, setCurrentIndex] = useState<number | null>(null);
  const [playing, setPlaying] = useState(false);
  const [downloading, setDownloading] = useState(false);

  const onPlayClick = (index: number) => {
    if (!audioRef.current) return;

    if (currentIndex === index) {
      audioRef.current.paused ? audioRef.current.play() : audioRef.current.pause();
      setPlaying(!audioRef.current.paused);
      return;
    }

    setCurrentIndex(index);
    setPlaying(true);
    audioRef.current.pause();
    audioRef.current.src = `/audio/${audioFiles[index].file}?v=${Date.now()}`;
    audioRef.current.play().catch(() => setPlaying(false));
  };

  const downloadAll = async () => {
    setDownloading(true);
    const zip = new JSZip();
    const folder = zip.folder('sandhya-mantras')!;

    for (const item of audioFiles) {
      const res = await fetch(`/audio/${item.file}`);
      const blob = await res.blob();
      folder.file(item.file, blob);
    }

    const content = await zip.generateAsync({ type: 'blob' });
    saveAs(content, 'sandhya-mantras-audio.zip');
    setDownloading(false);
  };

  return (
    <section className="max-w-xl mx-auto">

      {/* DOWNLOAD BUTTON — FIXED: had zero padding classes at all,
          meaning its real touch target was just the raw text/icon
          height, well under the 44px minimum this project maintains
          everywhere else for its 60+ audience. Also swapped generic
          Tailwind indigo-700 for the actual design-system token. */}
      <button
        onClick={downloadAll}
        disabled={downloading}
        aria-busy={downloading}
        style={{
          minHeight: 44,
          padding: '.6rem 1rem',
          borderRadius: 999,
          background: 'var(--nav-bg, #20204f)',
          color: '#fff',
        }}
        className="
          mb-4 inline-flex items-center gap-2
          font-semibold
          hover:opacity-90
          disabled:opacity-50 disabled:cursor-not-allowed
          focus-visible:outline-none
          focus-visible:ring-2 focus-visible:ring-offset-2
        "
      >
        <FiDownload />
        {downloading ? 'డౌన్‌లోడ్ అవుతోంది…' : 'అన్ని మంత్రాలు డౌన్‌లోడ్ చేయండి'}
      </button>

      {/* AUDIO ELEMENT */}
      <audio
        ref={audioRef}
        controls
        preload="metadata"
        onEnded={() => {
          setCurrentIndex(null);
          setPlaying(false);
        }}
        className="w-full mb-6"
      />

      {/* AUDIO LIST */}
      <div className="space-y-3">
        {audioFiles.map((item, index) => {
          const active = index === currentIndex;

          return (
            <button
              key={item.file}
              onClick={() => onPlayClick(index)}
              aria-pressed={active}
              className={`
                w-full flex items-center justify-between px-4 py-3 rounded-lg border
                transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-600
                ${active
                  ? 'bg-indigo-50 border-indigo-600 text-indigo-900'
                  : 'bg-white border-gray-300 text-gray-900 hover:bg-gray-50'}
              `}
            >
              <span className="flex items-center gap-2">
                <FiMusic />
                {item.label}
              </span>

              {active && playing ? <FiPause /> : <FiPlay />}
            </button>
          );
        })}
      </div>
    </section>
  );
}