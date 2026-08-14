'use client';

import React, { useState, useEffect } from 'react';
import { FiHome, FiCalendar, FiBookOpen, FiVideo } from 'react-icons/fi';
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
import VideoGallery from './VideoGallery';
import StartSandhyavandanamButton from './StartSandhyavandanamButton';
import WallpapersSection from './WallpapersSection';
import ImportantPersonsTab from "./ImportantPersonsTab";
import type { AgentResult } from '@/lib/agents/usePanchangaAgent';

/* ================= TYPES ================= */

type TabName = 'home' | 'calendar' | 'library' | 'yagnavalkyaInfo' | 'importantPersons';
type LibraryTab = 'audio' | 'videos' | 'books' | 'wallpapers';
type LocationProp = { lat: number; lng: number; city?: string } | null;
type Props = {
  agent?: AgentResult;
  location?: LocationProp;
};

/* ================= TABS CONFIG =================
   Ordered to follow how someone actually moves through the app:
   1. ఆరంభం          — start today's sandhyavandanam
   2. క్యాలెండర్       — today's/monthly panchangam, the thing they check daily
   3. గ్రంథాలయం        — audio/books/wallpapers reference material
   4. యాజ్ఞవల్క్య       — background on the guru the practice is centered on
   5. మహానుభావులు      — wider context: other important figures
   Each tab now has a distinct icon (calendar vs library previously both
   used FiDownload, which made them hard to tell apart in the tab bar). */

const TABS: { key: TabName; label: string; icon: React.ReactNode }[] = [
  { key: 'home', label: 'ఆరంభం', icon: <FiHome /> },
  { key: 'calendar', label: 'క్యాలెండర్', icon: <FiCalendar /> },
  { key: 'library', label: 'గ్రంథాలయం', icon: <FiBookOpen /> },
  { key: 'yagnavalkyaInfo', label: 'యాజ్ఞవల్క్య', icon: <FaUserTie /> },
  { key: 'importantPersons', label: 'మహానుభావులు', icon: <FaUserTie /> },
];

/* ================= DATA ================= */

const TELUGU_MONTHS = [
  'చైత్రం','వైశాఖం','జ్యేష్ఠం','ఆషాఢం','శ్రావణం','భాద్రపదం',
  'ఆశ్వయుజం','కార్తీకం','మార్గశిరం','పౌష్యం','మాఘం','ఫాల్గుణం',
];

const CALENDAR_IMAGES = Array.from({ length: 12 }).map((_, i) => ({
  src: `/icons/Calendar/${String(i + 1).padStart(2, '0')}.png`,
  label: `${TELUGU_MONTHS[i]} (నెల ${i + 1})`,
}));

/* ================= COMPONENT ================= */

const TabsSection: React.FC<Props> = ({ agent, location }) => {
  const [activeTab, setActiveTab] = useState<TabName>('home');
  const [libraryTab, setLibraryTab] = useState<LibraryTab>('audio');
  const [isMounted, setIsMounted] = useState(false);

  const [showSlideshow, setShowSlideshow] = useState(false);
  const [currentSlide, setCurrentSlide] = useState(0);
  const [isPlaying, setIsPlaying] = useState(true);

  useEffect(() => setIsMounted(true), []);
  if (!isMounted) return null;

  const downloadAllAsZip = async () => {
    const zip = new JSZip();
    const folder = zip.folder('Yajnavalkya-Calendar');
    for (const img of CALENDAR_IMAGES) {
      const res = await fetch(img.src);
      folder?.file(img.src.split('/').pop()!, await res.blob());
    }
    saveAs(await zip.generateAsync({ type: 'blob' }), 'Yajnavalkya-Calendar.zip');
  };

  return (
    // pb-40 on mobile reserves room for BOTH fixed bars stacked at the bottom
    // (this tab bar + the VedhaMantraRadio player above it). sm:pb-20 keeps the
    // original spacing once the mobile tab bar disappears at the sm breakpoint.
    <section className="mt-8 px-4 max-w-4xl mx-auto pb-40 sm:pb-20">

      {/* ================= DESKTOP / TABLET TABS ================= */}
      <div className="hidden sm:flex justify-center border-b mb-8">
        {TABS.map(tab => (
          <button
            key={tab.key}
            onClick={() => setActiveTab(tab.key)}
            className={`px-4 py-2 font-bold flex gap-2 items-center
              ${activeTab === tab.key
                ? 'text-indigo-700 border-b-2'
                : 'text-gray-600'}
            `}
          >
            {tab.icon} {tab.label}
          </button>
        ))}
      </div>

      {/* ================= TAB CONTENT ================= */}
      {activeTab === 'home' && <StartSandhyavandanamButton showLogo />}

      {activeTab === 'calendar' && (
        <>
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

      {activeTab === 'library' && (
        <div className="bg-slate-50 p-6 rounded-xl shadow">
          <div className="flex justify-center gap-6 border-b mb-6">
            {(['audio','videos','books','wallpapers'] as LibraryTab[]).map(t => (
              <button
                key={t}
                onClick={() => setLibraryTab(t)}
                className={`font-bold pb-2
                  ${libraryTab === t
                    ? 'text-indigo-700 border-b-2'
                    : 'text-gray-600'}
                `}
              >
                {t.toUpperCase()}
              </button>
            ))}
          </div>

          {libraryTab === 'audio' && <SimpleAudioPlayer />}
          {libraryTab === 'videos' && <VideoGallery />}
          {libraryTab === 'books' && <DownloadFile />}
          {libraryTab === 'wallpapers' && <WallpapersSection />}
        </div>
      )}

      {activeTab === 'yagnavalkyaInfo' && <YagnavalkyaInfo />}
      {activeTab === 'importantPersons' && <ImportantPersonsTab />}

      {/* ================= MOBILE BOTTOM TABS =================
          Fixed h-16 (64px) height — VedhaMantraRadio's mini player is
          positioned at "bottom-16" specifically to sit flush above this
          bar. If this height ever changes, update VedhaMantraRadio's
          "bottom-16" class to match. */}
      <div className="fixed bottom-0 left-0 right-0 h-16 bg-white border-t shadow sm:hidden z-40 flex items-center">
        <div className="flex justify-around w-full">
          {TABS.map(tab => (
            <button
              key={tab.key}
              onClick={() => setActiveTab(tab.key)}
              className={`flex flex-col items-center text-xs
                ${activeTab === tab.key
                  ? 'text-indigo-700 font-bold'
                  : 'text-gray-500'}
              `}
              aria-label={tab.label}
            >
              <div className="text-lg">{tab.icon}</div>
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      {/* ================= SLIDESHOW ================= */}
      {showSlideshow && (
        <div className="fixed inset-0 bg-black bg-opacity-90 z-[60] flex flex-col items-center justify-center">
          <img
            src={CALENDAR_IMAGES[currentSlide].src}
            alt={CALENDAR_IMAGES[currentSlide].label}
            className="max-h-[80vh] max-w-full mb-4"
          />
          <div className="flex gap-6 text-white">
            <button onClick={() => setIsPlaying(p => !p)}>
              {isPlaying ? <PauseIcon /> : <PlayArrowIcon />}
            </button>
            <button onClick={() => setShowSlideshow(false)}>
              <CloseIcon />
            </button>
          </div>
        </div>
      )}
    </section>
  );
};

export default TabsSection;