'use client';

import React, { useState, useEffect } from 'react';
import { FiHome, FiDownload } from 'react-icons/fi';
import { FaUserTie } from 'react-icons/fa';

import PlayArrowIcon from '@mui/icons-material/PlayArrow';
import PauseIcon from '@mui/icons-material/Pause';
import CloseIcon from '@mui/icons-material/Close';
import DownloadIcon from '@mui/icons-material/Download';

import JSZip from 'jszip';
import { saveAs } from 'file-saver';

import DownloadFile from './DownloadFile';
import YagnavalkyaInfo from './YagnavalkyaInfo';
import SimpleAudioPlayer from './SimpleAudioPlayer';
import StartSandhyavandanamButton from './StartSandhyavandanamButton';
import WallpapersSection from './WallpapersSection';

/* ================= TYPES ================= */

type TabName = 'home' | 'yagnavalkyaInfo' | 'calendar' | 'library';
type LibraryTab = 'audio' | 'books' | 'wallpapers';

/* ================= DATA ================= */

// Telugu lunar months (Month 1 → 12)
const TELUGU_MONTHS = [
  'చైత్రం',
  'వైశాఖం',
  'జ్యేష్ఠం',
  'ఆషాఢం',
  'శ్రావణం',
  'భాద్రపదం',
  'ఆశ్వయుజం',
  'కార్తీకం',
  'మార్గశిరం',
  'పౌష్యం',
  'మాఘం',
  'ఫాల్గుణం',
];

const CALENDAR_IMAGES = Array.from({ length: 12 }).map((_, i) => ({
  src: `/icons/Calendar/${String(i + 1).padStart(2, '')}.png`,
  label: `${TELUGU_MONTHS[i]} (నెల ${i + 1})`,
}));

const STORY_TEXT = `
చిత్రమూలం : శ్రీ చండ్రుపట్ల బాపిరాజు గారు

శ్రీ చండ్రుపట్ల బాపిరాజు గారు యాజ్ఞవల్క్య మహర్షి భక్తులు.యాజ్ఞవల్క్య మహర్షి వారి పట్ల ఉన్న అపారమైన భక్తితో
ఈ చిత్రమూలాన్ని ఆయన స్వయంగా ఆవిష్కరించారు.వారి స్వస్థలం మేడపాడు.
స్వాతంత్ర్య సమరయోధులు,గ్రామ అధికారిగా సేవలందించిన వారు,
మరియు ఒక నిబద్ధత గల చిత్రకారుడు.ఆయన అసంపూర్తిగా మిగిలిన
12 నెలల తెలుగు క్యాలెండర్ కలకు కొనసాగింపుగా
కళకు గౌరవంతో, సంప్రదాయానికి నిబద్ధతతో,
AI సాధనాల సహాయంతోఈ క్యాలెండర్ రూపొందించబడింది.శ్రీ చండ్రుపట్ల బాపిరాజు గారు
లక్ష్మిపతి గారి మరియు బాల గారి తల్లి గారి నాన్న గారు.
ఈ విశేషాలను నాకు తెలియజేసిన
వారి మనవడు లక్ష్మిపతి గారికి,
మనవరాలు బాల గారికి,
మరియు వారి కుటుంబ సభ్యులందరికీ
నా హృదయపూర్వక నమస్కారములు.
`;

/* ================= COMPONENT ================= */

const TabsSection: React.FC = () => {
  const [activeTab, setActiveTab] = useState<TabName>('home');
  const [libraryTab, setLibraryTab] = useState<LibraryTab>('audio');
  const [isMounted, setIsMounted] = useState(false);

  /* Slideshow state */
  const [showSlideshow, setShowSlideshow] = useState(false);
  const [currentSlide, setCurrentSlide] = useState(0);
  const [isPlaying, setIsPlaying] = useState(true);

  /* Touch swipe (mobile) */
  const [touchStartX, setTouchStartX] = useState<number | null>(null);

  useEffect(() => {
    setIsMounted(true);
  }, []);

  /* Auto slideshow */
  useEffect(() => {
    if (!showSlideshow || !isPlaying) return;
    const id = setInterval(() => {
      setCurrentSlide(i => (i + 1) % CALENDAR_IMAGES.length);
    }, 3000);
    return () => clearInterval(id);
  }, [showSlideshow, isPlaying]);

  /* ZIP download */
  const downloadAllAsZip = async () => {
    const zip = new JSZip();
    const folder = zip.folder('Yajnavalkya-Calendar');
    for (const img of CALENDAR_IMAGES) {
      const res = await fetch(img.src);
      const blob = await res.blob();
      folder?.file(img.src.split('/').pop()!, blob);
    }
    const zipBlob = await zip.generateAsync({ type: 'blob' });
    saveAs(zipBlob, 'Yajnavalkya-Calendar.zip');
  };

  /* Swipe handlers */
  const handleTouchStart = (e: React.TouchEvent) => {
    setTouchStartX(e.touches[0].clientX);
  };

  const handleTouchEnd = (e: React.TouchEvent) => {
    if (touchStartX === null) return;
    const endX = e.changedTouches[0].clientX;
    const diff = touchStartX - endX;
    if (Math.abs(diff) > 50) {
      if (diff > 0) {
        setCurrentSlide(i => (i + 1) % CALENDAR_IMAGES.length);
      } else {
        setCurrentSlide(i =>
          i === 0 ? CALENDAR_IMAGES.length - 1 : i - 1
        );
      }
    }
    setTouchStartX(null);
  };

  if (!isMounted) return null;

  return (
    <section className="mt-8 px-4 max-w-4xl mx-auto">

      {/* ================= TOP TABS ================= */}
      <div className="flex justify-center border-b mb-8">
        {[
          ['home', 'ఆరంభం', <FiHome />],
          ['yagnavalkyaInfo', 'యాజ్ఞవల్క్య', <FaUserTie />],
          ['calendar', 'క్యాలెండర్', <FiDownload />],
          ['library', 'గ్రంథాలయం', <FiDownload />],
        ].map(([key, label, icon]) => (
          <button
            key={key as string}
            onClick={() => setActiveTab(key as TabName)}
            className={`px-4 py-2 font-bold flex gap-2 items-center
              ${activeTab === key ? 'text-indigo-700 border-b-2' : 'text-gray-600'}
            `}
          >
            {icon} {label}
          </button>
        ))}
      </div>

      {/* ================= HOME ================= */}
      {activeTab === 'home' && <StartSandhyavandanamButton showLogo />}

      {activeTab === 'yagnavalkyaInfo' && <YagnavalkyaInfo />}

      {/* ================= CALENDAR ================= */}
      {activeTab === 'calendar' && (
        <>
          <div className="bg-white p-5 rounded-lg mb-6 border-l-4 border-indigo-600">
            <h3 className="font-black text-indigo-700 mb-2">
              🖼️ ఈ చిత్రం వెనుక కథ
            </h3>
            <p className="whitespace-pre-line">{STORY_TEXT}</p>
          </div>

          <div className="flex gap-4 justify-center mb-6">
            <button
              onClick={() => setShowSlideshow(true)}
              className="flex items-center gap-2 px-4 py-2 bg-indigo-600 text-white rounded"
            >
              <PlayArrowIcon /> Slide Show
            </button>

            <button
              onClick={downloadAllAsZip}
              className="flex items-center gap-2 px-4 py-2 bg-green-600 text-white rounded"
            >
              <DownloadIcon /> Download All
            </button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-6">
            {CALENDAR_IMAGES.map(img => (
              <figure key={img.src} className="bg-white rounded shadow">
                <img src={img.src} alt={img.label} />
                <figcaption className="flex justify-between p-2 text-sm">
                  {img.label}
                  <a href={img.src} download>
                    <DownloadIcon fontSize="small" />
                  </a>
                </figcaption>
              </figure>
            ))}
          </div>
        </>
      )}

      {/* ================= LIBRARY ================= */}
      {activeTab === 'library' && (
        <div className="bg-slate-50 p-6 rounded-xl shadow">
          <div className="flex justify-center gap-6 border-b mb-6">
            {['audio', 'books', 'wallpapers'].map(t => (
              <button
                key={t}
                onClick={() => setLibraryTab(t as LibraryTab)}
                className={`font-bold pb-2
                  ${libraryTab === t ? 'text-indigo-700 border-b-2' : 'text-gray-600'}
                `}
              >
                {t.toUpperCase()}
              </button>
            ))}
          </div>

          {libraryTab === 'audio' && <SimpleAudioPlayer />}
          {libraryTab === 'books' && <DownloadFile />}
          {libraryTab === 'wallpapers' && <WallpapersSection />}
        </div>
      )}

      {/* ================= SLIDESHOW MODAL ================= */}
      {showSlideshow && (
        <div className="fixed inset-0 bg-black bg-opacity-90 z-50 flex flex-col items-center justify-center">
          <img
            src={CALENDAR_IMAGES[currentSlide].src}
            alt={CALENDAR_IMAGES[currentSlide].label}
            className="max-h-[80vh] max-w-full mb-4 select-none"
            onTouchStart={handleTouchStart}
            onTouchEnd={handleTouchEnd}
            draggable={false}
          />

          <p className="text-gray-300 text-sm mb-4">
            {CALENDAR_IMAGES[currentSlide].label} • Swipe ⬅️➡️
          </p>

          <div className="flex gap-6">
            <button onClick={() => setIsPlaying(p => !p)} className="text-white">
              {isPlaying ? <PauseIcon /> : <PlayArrowIcon />}
            </button>
            <button onClick={() => setShowSlideshow(false)} className="text-white">
              <CloseIcon />
            </button>
          </div>
        </div>
      )}
    </section>
  );
};

export default TabsSection;
