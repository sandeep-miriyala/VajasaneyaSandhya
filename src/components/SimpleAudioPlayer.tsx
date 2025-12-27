'use client';

import React, { useRef, useState } from 'react';
import { FiPlay, FiPause, FiMusic, FiDownload } from 'react-icons/fi';

type AudioItem = {
  file: string;
  label: string;
};

const AUDIO_ZIP_URL = '/zip/sandhya-mantras-audio.zip';

const audioFiles: AudioItem[] = [
  { file: '1-tejosi-eka-1.mp3', label: '1-tejosi-eka-1' },
  { file: '1a-udityam-eka.mp3', label: '1a-udityam-eka' },
  { file: '1b-chitrandevanam-eka-1.mp3', label: '1b-chitrandevanam-eka-1' },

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

  { file: 'evening-agnischa-ma-manyusya-eka.mp3', label: 'Evening-agnischa-ma-manyusya-eka' },
  { file: 'evening-a-imamme-varuna-eka.mp3', label: 'Evening-a-imamme-varuna-eka' },
  { file: 'evening-b-tattvayami-brahmana-eka.mp3', label: 'Evening-b-tattvayami-brahmana-eka' },
  { file: 'evening-aaratri-parthivam-eka.mp3', label: 'Evening-aaratri-parthivam-eka' },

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
  { file: 'SriYājñavalkyaSuprabhātaStotram.mp3', label: 'SriYājñavalkyaSuprabhātaStotram' },
];

export default function SimpleAudioPlayer() {
  const audioRef = useRef<HTMLAudioElement>(null);
  const [currentIndex, setCurrentIndex] = useState<number | null>(null);
  const [playing, setPlaying] = useState(false);

  const onPlayClick = (index: number) => {
    if (!audioRef.current) return;

    if (currentIndex === index) {
      audioRef.current.paused
        ? audioRef.current.play()
        : audioRef.current.pause();
      setPlaying(!audioRef.current.paused);
      return;
    }

    setCurrentIndex(index);
    setPlaying(true);
    audioRef.current.pause();
    audioRef.current.src = `/audio/${audioFiles[index].file}`;
    audioRef.current.play().catch(() => setPlaying(false));
  };

  const renderGroup = (title: string, files: AudioItem[]) => (
    <>
      <h2 className="mt-6 mb-2 font-bold text-gray-800">
        {title} (మంత్రాలు: {files.length})
      </h2>

      <div className="space-y-3">
        {files.map(item => {
          const index = audioFiles.indexOf(item);
          const active = index === currentIndex;

          return (
            <button
              key={item.file}
              onClick={() => onPlayClick(index)}
              className={`
                w-full flex items-center justify-between px-4 py-3 rounded-lg border
                focus-visible:ring-2 focus-visible:ring-indigo-600
                ${active
                  ? 'bg-indigo-50 border-indigo-600 text-indigo-800'
                  : 'bg-white border-gray-200 text-gray-800 hover:bg-gray-50'}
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
    </>
  );

  return (
    <section className="max-w-xl mx-auto">

      {/* STATIC ZIP DOWNLOAD */}
      <a
        href={AUDIO_ZIP_URL}
        download="sandhya-mantras-audio.zip"
        className="
          mb-4 inline-flex items-center gap-2 font-semibold
          text-indigo-700 hover:text-indigo-800
          focus-visible:ring-2 focus-visible:ring-indigo-600
        "
      >
        <FiDownload />
        అన్ని మంత్రాలు డౌన్‌లోడ్ చేయండి (ZIP)
      </a>

      {/* AUDIO PLAYER */}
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

      {renderGroup('🌅 ఉదయం', audioFiles.filter(a => a.file.startsWith('morning')))}
      {renderGroup('☀️ మధ్యాహ్నం', audioFiles.filter(a => a.file.startsWith('noon')))}
      {renderGroup('🌇 సాయంత్రం', audioFiles.filter(a => a.file.startsWith('evening')))}
      {renderGroup(
        '🌙 ఇతరాలు',
        audioFiles.filter(a =>
          !a.file.startsWith('morning') &&
          !a.file.startsWith('noon') &&
          !a.file.startsWith('evening')
        )
      )}

      <div className="mt-8 font-semibold text-center text-gray-700">
        మొత్తం మంత్రాలు: {audioFiles.length}
      </div>
    </section>
  );
}
