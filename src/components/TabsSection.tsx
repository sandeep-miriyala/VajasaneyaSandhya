/* ── TabsSection.tsx ── */
'use client';

import React, { useState, useEffect } from 'react';
import { createPortal } from 'react-dom';
import {
  FiHome, FiCalendar, FiBookOpen, FiMusic, FiVideo, FiImage, FiGrid, FiChevronLeft,
} from 'react-icons/fi';
import { FaUserTie } from 'react-icons/fa';

import PlayArrowIcon from '@mui/icons-material/PlayArrow';
import PauseIcon from '@mui/icons-material/Pause';
import CloseIcon from '@mui/icons-material/Close';
import DownloadIcon from '@mui/icons-material/Download';
import ChevronLeftIcon from '@mui/icons-material/ChevronLeft';
import ChevronRightIcon from '@mui/icons-material/ChevronRight';

import JSZip from 'jszip';
import { saveAs } from 'file-saver';

import DownloadFile from './DownloadFile';
import YagnavalkyaInfo from './YagnavalkyaInfo';
import SimpleAudioPlayer from './SimpleAudioPlayer';
import VideoGallery from './VideoGallery';
import StartSandhyavandanamButton from './StartSandhyavandanamButton';
import WallpapersSection from './WallpapersSection';
import ImportantPersonsTab from './ImportantPersonsTab';
import PanchangaCalendar from './PanchangaCard';
import SandhyaBanner from './SandhyaBanner';
import type { AgentResult } from '@/lib/agents/usePanchangaAgent';

/* ================= TYPES ================= */

type TabName = 'home' | 'calendar' | 'library' | 'people';
type CalendarView = 'today' | 'traditional';
type LibraryItem = 'audio' | 'videos' | 'books' | 'wallpapers' | 'posters';
type PeopleView = 'yagnavalkya' | 'important';
type LocationProp = { lat: number; lng: number; city?: string } | null;
type Props = {
  agent: AgentResult;
  location?: LocationProp;
};

export const MOBILE_TAB_BAR_HEIGHT = 64;

// Same tokens as StartSandhyavandanamButton — one accent across the page
// instead of amber here / teal there.
const TEAL_800 = '#0F4C43';
const TEAL_900 = '#0B3A33';

/* ================= TABS CONFIG ================= */

const TABS: { key: TabName; label: string; icon: React.ReactNode }[] = [
  { key: 'home', label: 'ఆరంభం', icon: <FiHome /> },
  { key: 'calendar', label: 'పంచాంగం', icon: <FiCalendar /> },
  { key: 'library', label: 'గ్రంథాలయం', icon: <FiBookOpen /> },
  { key: 'people', label: 'గురువులు', icon: <FaUserTie /> },
];

const LIBRARY_ITEMS: { key: LibraryItem; label: string; desc: string; icon: React.ReactNode }[] = [
  { key: 'audio', label: 'ఆడియో', desc: 'మంత్రాలు, శ్లోకాలు వినండి', icon: <FiMusic size={20} /> },
  { key: 'videos', label: 'వీడియోలు', desc: 'బోధనా వీడియోలు చూడండి', icon: <FiVideo size={20} /> },
  { key: 'books', label: 'పుస్తకాలు', desc: 'డౌన్‌లోడ్ చేసుకోండి', icon: <FiBookOpen size={20} /> },
  { key: 'wallpapers', label: 'వాల్‌పేపర్లు', desc: 'ఫోన్ కోసం చిత్రాలు', icon: <FiImage size={20} /> },
  { key: 'posters', label: 'క్యాలెండర్ పోస్టర్లు', desc: 'నెలవారీ పోస్టర్లు డౌన్‌లోడ్', icon: <FiGrid size={20} /> },
];

const PEOPLE_VIEWS: { key: PeopleView; label: string }[] = [
  { key: 'yagnavalkya', label: 'యాజ్ఞవల్క్య మహర్షి' },
  { key: 'important', label: 'ఇతర మహానుభావులు' },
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
  const [calendarView, setCalendarView] = useState<CalendarView>('today');
  const [libraryItem, setLibraryItem] = useState<LibraryItem | null>(null);
  const [peopleView, setPeopleView] = useState<PeopleView>('yagnavalkya');
  const [isMounted, setIsMounted] = useState(false);

  const [showSlideshow, setShowSlideshow] = useState(false);
  const [currentSlide, setCurrentSlide] = useState(0);
  const [isPlaying, setIsPlaying] = useState(true);
  const [isZipping, setIsZipping] = useState(false);

  useEffect(() => setIsMounted(true), []);

  useEffect(() => {
    if (activeTab !== 'library') setLibraryItem(null);
  }, [activeTab]);

  useEffect(() => {
    if (!showSlideshow || !isPlaying) return;
    const id = setInterval(() => {
      setCurrentSlide((s) => (s + 1) % CALENDAR_IMAGES.length);
    }, 4000);
    return () => clearInterval(id);
  }, [showSlideshow, isPlaying]);

  useEffect(() => {
    if (!showSlideshow) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setShowSlideshow(false);
      if (e.key === 'ArrowRight') setCurrentSlide((s) => (s + 1) % CALENDAR_IMAGES.length);
      if (e.key === 'ArrowLeft') setCurrentSlide((s) => (s - 1 + CALENDAR_IMAGES.length) % CALENDAR_IMAGES.length);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [showSlideshow]);

  if (!isMounted) return null;

  const downloadAllAsZip = async () => {
    setIsZipping(true);
    try {
      const zip = new JSZip();
      const folder = zip.folder('Yajnavalkya-Calendar');
      for (const img of CALENDAR_IMAGES) {
        const res = await fetch(img.src);
        folder?.file(img.src.split('/').pop()!, await res.blob());
      }
      saveAs(await zip.generateAsync({ type: 'blob' }), 'Yajnavalkya-Calendar.zip');
    } finally {
      setIsZipping(false);
    }
  };

  const activeLibraryItem = LIBRARY_ITEMS.find((i) => i.key === libraryItem);

  return (
    <section
      className="mt-8 px-4 max-w-4xl mx-auto pb-40 sm:pb-20"
      style={{ ['--tabbar-h' as string]: `${MOBILE_TAB_BAR_HEIGHT}px` }}
    >

      {/* ================= DESKTOP / TABLET TABS ================= */}
      <div className="hidden sm:flex justify-center border-b mb-8" style={{ borderColor: `${TEAL_800}33` }}>
        {TABS.map((tab) => {
          const active = activeTab === tab.key;
          return (
            <button
              key={tab.key}
              onClick={() => setActiveTab(tab.key)}
              className="px-4 py-2 font-bold flex gap-2 items-center transition-colors border-b-2"
              style={{
                color: active ? TEAL_800 : 'rgba(36,28,21,0.5)',
                borderColor: active ? TEAL_800 : 'transparent',
              }}
            >
              {tab.icon} {tab.label}
            </button>
          );
        })}
      </div>

      {/* ================= HOME ================= */}
      {activeTab === 'home' && <StartSandhyavandanamButton showLogo agent={agent} />}

      {/* ================= CALENDAR ================= */}
      {activeTab === 'calendar' && (
        <div>
          <div
            className="flex justify-center gap-1 mb-6 rounded-full p-1 max-w-md mx-auto"
            style={{ background: `${TEAL_800}12` }}
          >
            {([
              { id: 'today', label: 'ఈరోజు' },
              { id: 'traditional', label: 'పూర్తి పంచాంగం' },
            ] as const).map((t) => {
              const active = calendarView === t.id;
              return (
                <button
                  key={t.id}
                  onClick={() => setCalendarView(t.id)}
                  aria-pressed={active}
                  className="flex-1 rounded-full px-3 py-1.5 text-sm font-semibold transition"
                  style={
                    active
                      ? { background: '#fff', color: TEAL_900, boxShadow: '0 1px 2px rgba(0,0,0,0.08)' }
                      : { color: `${TEAL_800}aa` }
                  }
                >
                  {t.label}
                </button>
              );
            })}
          </div>

          <div className="rounded-2xl border overflow-hidden" style={{ borderColor: `${TEAL_800}22` }}>
            {calendarView === 'traditional'
              ? <PanchangaCalendar location={location} />
              : <SandhyaBanner agent={agent} />
            }
          </div>
        </div>
      )}

      {/* ================= LIBRARY: menu → drill-down ================= */}
      {activeTab === 'library' && (
        <div className="bg-slate-50 p-6 rounded-xl shadow">
          {!activeLibraryItem ? (
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
              {LIBRARY_ITEMS.map((item) => (
                <button
                  key={item.key}
                  onClick={() => setLibraryItem(item.key)}
                  className="flex flex-col items-center gap-2 rounded-xl bg-white border border-slate-200 p-4 text-center transition"
                  style={{ borderColor: 'rgba(36,28,21,0.08)' }}
                  onMouseEnter={(e) => { e.currentTarget.style.borderColor = TEAL_800; e.currentTarget.style.background = `${TEAL_800}08`; }}
                  onMouseLeave={(e) => { e.currentTarget.style.borderColor = 'rgba(36,28,21,0.08)'; e.currentTarget.style.background = '#fff'; }}
                >
                  <span style={{ color: TEAL_800 }}>{item.icon}</span>
                  <span className="font-bold text-sm text-slate-800">{item.label}</span>
                  <span className="text-xs text-slate-500">{item.desc}</span>
                </button>
              ))}
            </div>
          ) : (
            <>
              <button
                onClick={() => setLibraryItem(null)}
                className="mb-4 flex items-center gap-1 text-sm font-semibold"
                style={{ color: TEAL_800 }}
              >
                <FiChevronLeft /> గ్రంథాలయం
              </button>

              {libraryItem === 'audio' && <SimpleAudioPlayer />}
              {libraryItem === 'videos' && <VideoGallery />}
              {libraryItem === 'books' && <DownloadFile />}
              {libraryItem === 'wallpapers' && <WallpapersSection />}

              {libraryItem === 'posters' && (
                <>
                  <div className="flex gap-4 justify-center mb-6">
                    <button
                      onClick={() => setShowSlideshow(true)}
                      className="flex items-center gap-2 px-4 py-2 text-white rounded"
                      style={{ background: TEAL_800 }}
                    >
                      <PlayArrowIcon /> Slide Show
                    </button>
                    <button
                      onClick={downloadAllAsZip}
                      disabled={isZipping}
                      className="flex items-center gap-2 px-4 py-2 bg-green-600 text-white rounded disabled:opacity-60"
                    >
                      <DownloadIcon /> {isZipping ? 'తయారవుతోంది...' : 'Download All'}
                    </button>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-6">
                    {CALENDAR_IMAGES.map((img) => (
                      <figure key={img.src} className="bg-white rounded shadow">
                        <img src={img.src} alt={img.label} />
                        <figcaption className="flex justify-between p-2 text-sm">
                          {img.label}
                          <a href={img.src} download aria-label={`${img.label} డౌన్‌లోడ్`}>
                            <DownloadIcon fontSize="small" />
                          </a>
                        </figcaption>
                      </figure>
                    ))}
                  </div>
                </>
              )}
            </>
          )}
        </div>
      )}

      {/* ================= PEOPLE ================= */}
      {activeTab === 'people' && (
        <div>
          <div
            className="flex justify-center gap-1 mb-6 rounded-full p-1 max-w-md mx-auto"
            style={{ background: `${TEAL_800}12` }}
          >
            {PEOPLE_VIEWS.map((v) => {
              const active = peopleView === v.key;
              return (
                <button
                  key={v.key}
                  onClick={() => setPeopleView(v.key)}
                  aria-pressed={active}
                  className="flex-1 rounded-full px-3 py-1.5 text-sm font-semibold transition"
                  style={
                    active
                      ? { background: '#fff', color: TEAL_900, boxShadow: '0 1px 2px rgba(0,0,0,0.08)' }
                      : { color: `${TEAL_800}aa` }
                  }
                >
                  {v.label}
                </button>
              );
            })}
          </div>

          {peopleView === 'yagnavalkya' ? <YagnavalkyaInfo /> : <ImportantPersonsTab />}
        </div>
      )}

      {/* ================= MOBILE BOTTOM TABS =================
          Portaled to document.body so no ancestor's overflow/transform can
          ever demote this from `fixed` to `absolute` (a common mobile-Safari
          gotcha) — this is what was causing the bar to shift between tabs.
          Rendered once, unconditionally, outside the tab-content blocks,
          so it never unmounts/remounts on tab switch either. ================= */}
      {createPortal(
        <div
          className="fixed bottom-0 left-0 right-0 bg-white border-t shadow sm:hidden z-50 flex items-center"
          style={{
            height: MOBILE_TAB_BAR_HEIGHT,
            borderColor: `${TEAL_800}22`,
            paddingBottom: 'env(safe-area-inset-bottom)',
          }}
        >
          <div className="flex justify-around w-full">
            {TABS.map((tab) => {
              const active = activeTab === tab.key;
              return (
                <button
                  key={tab.key}
                  onClick={() => setActiveTab(tab.key)}
                  className="flex flex-col items-center text-xs gap-0.5"
                  style={{ color: active ? TEAL_800 : 'rgba(36,28,21,0.45)', fontWeight: active ? 700 : 500 }}
                  aria-label={tab.label}
                  aria-current={active ? 'page' : undefined}
                >
                  <div className="text-lg">{tab.icon}</div>
                  {tab.label}
                </button>
              );
            })}
          </div>
        </div>,
        document.body
      )}

      {/* ================= SLIDESHOW (posters) ================= */}
      {showSlideshow && (
        <div
          className="fixed inset-0 bg-black bg-opacity-90 z-[60] flex flex-col items-center justify-center"
          role="dialog"
          aria-modal="true"
          aria-label="పంచాంగం స్లైడ్ షో"
        >
          <button
            onClick={() => setCurrentSlide((s) => (s - 1 + CALENDAR_IMAGES.length) % CALENDAR_IMAGES.length)}
            className="absolute left-4 text-white"
            aria-label="మునుపటి"
          >
            <ChevronLeftIcon fontSize="large" />
          </button>

          <img
            src={CALENDAR_IMAGES[currentSlide].src}
            alt={CALENDAR_IMAGES[currentSlide].label}
            className="max-h-[80vh] max-w-full mb-4"
          />
          <p className="text-white text-sm mb-2">{CALENDAR_IMAGES[currentSlide].label}</p>

          <div className="flex gap-6 text-white">
            <button onClick={() => setIsPlaying((p) => !p)} aria-label={isPlaying ? 'పాజ్' : 'ప్లే'}>
              {isPlaying ? <PauseIcon /> : <PlayArrowIcon />}
            </button>
            <button onClick={() => setShowSlideshow(false)} aria-label="మూసివేయండి">
              <CloseIcon />
            </button>
          </div>

          <button
            onClick={() => setCurrentSlide((s) => (s + 1) % CALENDAR_IMAGES.length)}
            className="absolute right-4 text-white"
            aria-label="తరువాతి"
          >
            <ChevronRightIcon fontSize="large" />
          </button>
        </div>
      )}
    </section>
  );
};

export default TabsSection;