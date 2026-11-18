'use client';

import React, { useState, useEffect, useRef, useCallback } from 'react';
import { createPortal } from 'react-dom';
import { HomeIcon as FiHome, BookIcon as FiBookOpen, MusicIcon as FiMusic, ImageIcon as FiImage, GridIcon as FiGrid, ChevronLeftIcon as FiChevronLeft } from "@yuktishaalaa/yuktai/icons";
import { MovieIcon as FiVideo } from "@yuktishaalaa/yuktai/icons";
import { PersonIcon as FaUserTie } from "@yuktishaalaa/yuktai/icons";

import { PlayArrow as PlayArrowIcon } from "../lib/yuktai-icons";
import { Pause as PauseIcon } from "../lib/yuktai-icons";
import { Close as CloseIcon } from "../lib/yuktai-icons";
import { Download as DownloadIcon } from "../lib/yuktai-icons";
import { ChevronLeft as ChevronLeftIcon } from "../lib/yuktai-icons";
import { ChevronRight as ChevronRightIcon } from "../lib/yuktai-icons";
import { Fullscreen as FullscreenIcon } from "../lib/yuktai-icons";
import { FullscreenExit as FullscreenExitIcon } from "../lib/yuktai-icons";
import { Speed as SpeedIcon } from "../lib/yuktai-icons";

import JSZip from 'jszip';
import { saveAs } from 'file-saver';

import DownloadFile from './DownloadFile';
import YagnavalkyaInfo from './YagnavalkyaInfo';
import SimpleAudioPlayer from './SimpleAudioPlayer';
import VideoGallery from './VideoGallery';
import StartSandhyavandanamButton from './StartSandhyavandanamButton';
import WallpapersSection from './WallpapersSection';
import ImportantPersonsTab from './ImportantPersonsTab';
import type { AgentResult } from '@/lib/agents/usePanchangaAgent';
import DigitalLibraryDownloadAll from '@/components/DigitalLibraryDownloadAll';

/* ================= TYPES ================= */

type TabName = 'home' | 'library' | 'people';
type LibraryItem = 'audio' | 'videos' | 'books' | 'wallpapers' | 'posters';
type PeopleView = 'yagnavalkya' | 'important';
type LocationProp = { lat: number; lng: number; city?: string } | null;

type Props = {
  agent: AgentResult;
  location?: LocationProp;
};

export const MOBILE_TAB_BAR_HEIGHT = 64;

const TEAL_800 = 'var(--nav-bg)';
const TEAL_900 = 'var(--link-hover)';

/* ================= CONFIG ================= */

const TABS: { key: TabName; label: string; icon: React.ReactNode }[] = [
  { key: 'home', label: 'ఆరంభం', icon: <FiHome /> },
  { key: 'library', label: 'గ్రంథాలయం', icon: <FiBookOpen /> },
  { key: 'people', label: 'గురువులు', icon: <FaUserTie /> },
];

const LIBRARY_ITEMS: { key: LibraryItem; label: string; desc: string; icon: React.ReactNode }[] = [
  { key: 'audio', label: 'ఆడియో', desc: 'మంత్రాలు, శ్లోకాలు వినండి', icon: <FiMusic size={20} /> },
  { key: 'videos', label: 'వీడియోలు', desc: 'వీడియోలు చూడండి', icon: <FiVideo size={20} /> },
  { key: 'books', label: 'పుస్తకాలు', desc: 'డౌన్‌లోడ్ చేసుకోండి', icon: <FiBookOpen size={20} /> },
  { key: 'wallpapers', label: 'వాల్‌పేపర్లు', desc: 'ఫోన్ కోసం చిత్రాలు', icon: <FiImage size={20} /> },
  { key: 'posters', label: 'క్యాలెండర్ పోస్టర్లు', desc: 'నెలవారీ పోస్టర్లు డౌన్‌లోడ్', icon: <FiGrid size={20} /> },
];

const PEOPLE_VIEWS: { key: PeopleView; label: string }[] = [
  { key: 'yagnavalkya', label: 'యాజ్ఞవల్క్య మహర్షి' },
  { key: 'important', label: 'ఇతర మహానుభావులు' },
];

const TELUGU_MONTHS = [
  'చైత్రం','వైశాఖం','జ్యేష్ఠం','ఆషాఢం','శ్రావణం','భాద్రపదం',
  'ఆశ్వయుజం','కార్తీకం','మార్గశిరం','పౌష్యం','మాఘం','ఫాల్గుణం',
];

const CALENDAR_IMAGES = Array.from({ length: 12 }).map((_, i) => ({
  src: `/icons/Calendar/${String(i + 1).padStart(2, '0')}.png`,
  label: `${TELUGU_MONTHS[i]} (నెల ${i + 1})`,
}));

const SLIDE_DURATIONS = [3000, 4000, 6000, 8000];
const SLIDE_DURATION_LABELS = ['1x', '0.75x', '0.5x', '0.35x'];

/* ================= COMPONENT ================= */

const TabsSection: React.FC<Props> = ({ agent }) => {
  const [activeTab, setActiveTab] = useState<TabName>('home');
  const [libraryItem, setLibraryItem] = useState<LibraryItem | null>(null);
  const [peopleView, setPeopleView] = useState<PeopleView>('yagnavalkya');
  const [isMounted, setIsMounted] = useState(false);

  const [showSlideshow, setShowSlideshow] = useState(false);
  const [currentSlide, setCurrentSlide] = useState(0);
  const [direction, setDirection] = useState<'next' | 'prev'>('next');
  const [isPlaying, setIsPlaying] = useState(true);
  const [isZipping, setIsZipping] = useState(false);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [speedIndex, setSpeedIndex] = useState(1);
  const [showSpeedMenu, setShowSpeedMenu] = useState(false);
  const [progress, setProgress] = useState(0);

  const touchStartX = useRef<number | null>(null);
  const thumbRefs = useRef<(HTMLButtonElement | null)[]>([]);
  const modalRef = useRef<HTMLDivElement | null>(null);
  const progressRafRef = useRef<number | null>(null);
  const progressStartRef = useRef<number>(0);

  useEffect(() => setIsMounted(true), []);

  useEffect(() => {
    if (activeTab !== 'library') setLibraryItem(null);
  }, [activeTab]);

  const goTo = useCallback((index: number, dir: 'next' | 'prev') => {
    setDirection(dir);
    setCurrentSlide(((index % CALENDAR_IMAGES.length) + CALENDAR_IMAGES.length) % CALENDAR_IMAGES.length);
  }, []);

  const nextSlide = useCallback(() => {
    goTo(currentSlide + 1, 'next');
  }, [currentSlide, goTo]);

  const prevSlide = useCallback(() => {
    goTo(currentSlide - 1, 'prev');
  }, [currentSlide, goTo]);

  // Autoplay driver
  useEffect(() => {
    if (!showSlideshow || !isPlaying) return;
    const duration = SLIDE_DURATIONS[speedIndex];
    const id = setTimeout(() => nextSlide(), duration);
    return () => clearTimeout(id);
  }, [showSlideshow, isPlaying, currentSlide, speedIndex, nextSlide]);

  // Smooth progress bar animation
  useEffect(() => {
    if (!showSlideshow || !isPlaying) {
      if (progressRafRef.current) cancelAnimationFrame(progressRafRef.current);
      return;
    }
    const duration = SLIDE_DURATIONS[speedIndex];
    progressStartRef.current = performance.now();
    setProgress(0);

    const tick = (now: number) => {
      const elapsed = now - progressStartRef.current;
      const pct = Math.min(100, (elapsed / duration) * 100);
      setProgress(pct);
      if (pct < 100) {
        progressRafRef.current = requestAnimationFrame(tick);
      }
    };
    progressRafRef.current = requestAnimationFrame(tick);
    return () => {
      if (progressRafRef.current) cancelAnimationFrame(progressRafRef.current);
    };
  }, [showSlideshow, isPlaying, currentSlide, speedIndex]);

  const toggleFullscreen = () => {
    if (!modalRef.current) return;
    if (!document.fullscreenElement) {
      modalRef.current.requestFullscreen?.().then(() => setIsFullscreen(true)).catch(() => {});
    } else {
      document.exitFullscreen?.().then(() => setIsFullscreen(false)).catch(() => {});
    }
  };

  useEffect(() => {
    const onFsChange = () => setIsFullscreen(!!document.fullscreenElement);
    document.addEventListener('fullscreenchange', onFsChange);
    return () => document.removeEventListener('fullscreenchange', onFsChange);
  }, []);

  // Keyboard controls
  useEffect(() => {
    if (!showSlideshow) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setShowSlideshow(false);
      if (e.key === 'ArrowRight') nextSlide();
      if (e.key === 'ArrowLeft') prevSlide();
      if (e.key === ' ') { e.preventDefault(); setIsPlaying((p) => !p); }
      if (e.key === 'f' || e.key === 'F') toggleFullscreen();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [showSlideshow, nextSlide, prevSlide]);

  useEffect(() => {
    thumbRefs.current[currentSlide]?.scrollIntoView({
      behavior: 'smooth',
      inline: 'center',
      block: 'nearest',
    });
  }, [currentSlide]);

  useEffect(() => {
    if (!showSlideshow) return;
    const preload = (idx: number) => {
      const img = new Image();
      img.src = CALENDAR_IMAGES[(idx + CALENDAR_IMAGES.length) % CALENDAR_IMAGES.length].src;
    };
    preload(currentSlide + 1);
    preload(currentSlide - 1);
  }, [showSlideshow, currentSlide]);

  const onTouchStart = (e: React.TouchEvent) => {
    touchStartX.current = e.touches[0].clientX;
  };
  const onTouchEnd = (e: React.TouchEvent) => {
    if (touchStartX.current === null) return;
    const delta = e.changedTouches[0].clientX - touchStartX.current;
    if (Math.abs(delta) > 50) {
      if (delta < 0) nextSlide(); else prevSlide();
    }
    touchStartX.current = null;
  };

  const openSlideshow = (index = 0) => {
    setDirection('next');
    setCurrentSlide(index);
    setIsPlaying(true);
    setShowSlideshow(true);
  };

  const downloadAllPostersAsZip = async () => {
    setIsZipping(true);
    try {
      const zip = new JSZip();
      const folder = zip.folder('Yajnavalkya-Calendar-Posters');
      for (const img of CALENDAR_IMAGES) {
        const res = await fetch(img.src);
        folder?.file(img.src.split('/').pop()!, await res.blob());
      }
      saveAs(await zip.generateAsync({ type: 'blob' }), 'Yajnavalkya-Calendar-Posters.zip');
    } catch (error) {
      console.error('Failed to create zip archive', error);
    } finally {
      setIsZipping(false);
    }
  };

  if (!isMounted) return null;

  const activeLibraryItem = LIBRARY_ITEMS.find((i) => i.key === libraryItem);

  return (
    <section
      className="mt-4 sm:mt-8 px-3 sm:px-4 max-w-4xl mx-auto pb-20 sm:pb-12"
      style={{ ['--tabbar-h' as string]: `${MOBILE_TAB_BAR_HEIGHT}px` }}
    >
      {/* DESKTOP TABS */}
      <div className="hidden sm:flex justify-center border-b mb-8" style={{ borderColor: 'var(--border-color)' }}>
        {TABS.map((tab) => {
          const active = activeTab === tab.key;
          return (
            <button
              key={tab.key}
              onClick={() => setActiveTab(tab.key)}
              className="px-4 py-2 font-bold flex gap-2 items-center transition-colors border-b-2"
              style={{
                color: active ? TEAL_800 : 'var(--text-muted)',
                borderColor: active ? TEAL_800 : 'transparent',
              }}
            >
              {tab.icon} {tab.label}
            </button>
          );
        })}
      </div>

      {/* HOME TAB */}
      {activeTab === 'home' && <StartSandhyavandanamButton showLogo agent={agent} />}

      {/* LIBRARY TAB */}
      {activeTab === 'library' && (
        <div className="bg-slate-50 p-4 sm:p-6 rounded-xl shadow">
          {!activeLibraryItem ? (
            <div className="space-y-4">
              {/* Main Digital Library Download Bar */}
              <div className="mb-4">
                <DigitalLibraryDownloadAll />
              </div>

              {/* Grid of Sub-categories */}
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5 sm:gap-3">
                {LIBRARY_ITEMS.map((item) => (
                  <button
                    key={item.key}
                    onClick={() => setLibraryItem(item.key)}
                    className="flex flex-col items-center gap-1.5 sm:gap-2 rounded-xl bg-white border p-3 sm:p-4 text-center transition hover:shadow-md"
                    style={{ borderColor: 'var(--border-subtle)' }}
                  >
                    <span style={{ color: TEAL_800 }}>{item.icon}</span>
                    <span className="font-bold text-xs sm:text-sm text-slate-800">{item.label}</span>
                    <span className="text-[11px] sm:text-xs text-slate-500">{item.desc}</span>
                  </button>
                ))}
              </div>
            </div>
          ) : (
            <>
              <div className="flex items-center justify-between mb-4 border-b pb-3">
                <button
                  onClick={() => setLibraryItem(null)}
                  className="flex items-center gap-1 text-sm font-semibold hover:opacity-80 transition"
                  style={{ color: TEAL_800 }}
                >
                  <FiChevronLeft /> గ్రంథాలయం
                </button>
                <DigitalLibraryDownloadAll compact />
              </div>

              {libraryItem === 'audio' && <SimpleAudioPlayer />}
              {libraryItem === 'videos' && <VideoGallery />}
              {libraryItem === 'books' && <DownloadFile />}
              {libraryItem === 'wallpapers' && <WallpapersSection />}

              {libraryItem === 'posters' && (
                <>
                  <div className="flex gap-3 justify-center mb-5">
                    <button
                      onClick={() => openSlideshow(0)}
                      className="flex items-center gap-2 px-3.5 py-2 text-sm text-white rounded font-medium shadow hover:opacity-90 transition"
                      style={{ background: TEAL_800 }}
                    >
                      <PlayArrowIcon fontSize="small" /> Slide Show
                    </button>
                    <button
                      onClick={downloadAllPostersAsZip}
                      disabled={isZipping}
                      className="flex items-center gap-2 px-3.5 py-2 text-sm bg-green-600 text-white rounded font-medium shadow hover:bg-green-700 transition disabled:opacity-60"
                    >
                      <DownloadIcon fontSize="small" /> {isZipping ? 'తయారవుతోంది...' : 'Download All Posters'}
                    </button>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4 sm:gap-6">
                    {CALENDAR_IMAGES.map((img, idx) => (
                      <figure
                        key={img.src}
                        className="bg-white rounded shadow overflow-hidden cursor-pointer group hover:shadow-md transition"
                        onClick={() => openSlideshow(idx)}
                      >
                        <div className="overflow-hidden">
                          <img
                            src={img.src}
                            alt={img.label}
                            className="w-full h-auto transition-transform duration-500 group-hover:scale-105"
                          />
                        </div>
                        <figcaption className="flex justify-between items-center p-2.5 text-xs sm:text-sm">
                          <span>{img.label}</span>
                          <a
                            href={img.src}
                            download
                            aria-label={`${img.label} డౌన్‌లోడ్`}
                            onClick={(e) => e.stopPropagation()}
                            className="p-1 text-slate-600 hover:text-slate-900 transition"
                          >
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

      {/* PEOPLE TAB */}
      {activeTab === 'people' && (
        <div>
          <div
            className="flex justify-center gap-1 mb-5 rounded-full p-1 max-w-md mx-auto"
            style={{ background: 'color-mix(in srgb, var(--nav-bg) 7%, transparent)' }}
          >
            {PEOPLE_VIEWS.map((v) => {
              const active = peopleView === v.key;
              return (
                <button
                  key={v.key}
                  onClick={() => setPeopleView(v.key)}
                  aria-pressed={active}
                  className="flex-1 rounded-full px-3 py-1.5 text-xs sm:text-sm font-semibold transition"
                  style={
                    active
                      ? { background: 'var(--card-bg)', color: TEAL_900, boxShadow: '0 1px 2px var(--shadow)' }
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

      {/* MOBILE FIXED BOTTOM NAVIGATION BAR */}
      {createPortal(
        <div
          className="mobile-tab-bar fixed bottom-0 left-0 right-0 border-t shadow-md sm:hidden z-50 flex items-center"
          style={{
            height: MOBILE_TAB_BAR_HEIGHT,
            borderColor: `${TEAL_800}22`,
            paddingBottom: 'env(safe-area-inset-bottom, 0px)',
          }}
        >
          <div className="flex justify-around w-full">
            {TABS.map((tab) => {
              const active = activeTab === tab.key;
              return (
                <button
                  key={tab.key}
                  onClick={() => setActiveTab(tab.key)}
                  className="flex flex-col items-center text-[11px] gap-0.5 py-1 px-3"
                  style={{ color: active ? TEAL_800 : 'var(--text-muted)', fontWeight: active ? 700 : 500 }}
                  aria-label={tab.label}
                  aria-current={active ? 'page' : undefined}
                >
                  <div className="text-base">{tab.icon}</div>
                  {tab.label}
                </button>
              );
            })}
          </div>
        </div>,
        document.body
      )}

      {/* SLIDESHOW MODAL */}
      {showSlideshow && createPortal(
        <div
          ref={modalRef}
          className="fixed inset-0 bg-black z-[60] flex flex-col select-none"
          role="dialog"
          aria-modal="true"
          aria-label="పంచాంగం స్లైడ్ షో"
          onTouchStart={onTouchStart}
          onTouchEnd={onTouchEnd}
        >
          <style>{`
            @keyframes slideInNext {
              from { opacity: 0; transform: scale(1.03) translateX(24px); }
              to   { opacity: 1; transform: scale(1) translateX(0); }
            }
            @keyframes slideInPrev {
              from { opacity: 0; transform: scale(1.03) translateX(-24px); }
              to   { opacity: 1; transform: scale(1) translateX(0); }
            }
            .slide-anim-next { animation: slideInNext 420ms cubic-bezier(0.22, 1, 0.36, 1); }
            .slide-anim-prev { animation: slideInPrev 420ms cubic-bezier(0.22, 1, 0.36, 1); }
            .thumb-scrollbar::-webkit-scrollbar { height: 4px; }
            .thumb-scrollbar::-webkit-scrollbar-thumb { background: rgba(255,255,255,0.3); border-radius: 4px; }
          `}</style>

          {/* Top bar */}
          <div className="relative z-10 px-3 sm:px-5 pt-3 sm:pt-4">
            <div className="flex gap-1 mb-3">
              {CALENDAR_IMAGES.map((_, idx) => (
                <div key={idx} className="flex-1 h-[3px] rounded-full bg-white/25 overflow-hidden">
                  <div
                    className="h-full bg-white rounded-full"
                    style={{
                      width:
                        idx < currentSlide ? '100%'
                        : idx === currentSlide ? `${progress}%`
                        : '0%',
                      transition: idx === currentSlide ? 'none' : 'width 200ms linear',
                    }}
                  />
                </div>
              ))}
            </div>

            <div className="flex items-center justify-between text-white/90 text-xs sm:text-sm mb-1">
              <span className="font-medium">
                {CALENDAR_IMAGES[currentSlide].label} · {currentSlide + 1}/{CALENDAR_IMAGES.length}
              </span>

              <div className="flex items-center gap-1 sm:gap-2 relative">
                <div className="relative">
                  <button
                    onClick={() => setShowSpeedMenu((s) => !s)}
                    className="flex items-center gap-1 p-1.5 sm:p-2 rounded-full hover:bg-white/10"
                    aria-label="వేగం"
                  >
                    <SpeedIcon fontSize="small" />
                    <span className="hidden sm:inline text-xs">{SLIDE_DURATION_LABELS[speedIndex]}</span>
                  </button>
                  {showSpeedMenu && (
                    <div className="absolute right-0 mt-1 bg-black/90 border border-white/10 rounded-lg overflow-hidden text-xs w-24">
                      {SLIDE_DURATION_LABELS.map((label, idx) => (
                        <button
                          key={label}
                          onClick={() => { setSpeedIndex(idx); setShowSpeedMenu(false); }}
                          className="block w-full text-left px-3 py-2 hover:bg-white/10"
                          style={{ color: idx === speedIndex ? '#fff' : 'rgba(255,255,255,0.6)' }}
                        >
                          {label} speed
                        </button>
                      ))}
                    </div>
                  )}
                </div>

                <button
                  onClick={toggleFullscreen}
                  className="p-1.5 sm:p-2 rounded-full hover:bg-white/10"
                  aria-label={isFullscreen ? 'ఫుల్‌స్క్రీన్ నుండి నిష్క్రమించండి' : 'ఫుల్‌స్క్రీన్'}
                >
                  {isFullscreen ? <FullscreenExitIcon fontSize="small" /> : <FullscreenIcon fontSize="small" />}
                </button>

                <a
                  href={CALENDAR_IMAGES[currentSlide].src}
                  download
                  className="p-1.5 sm:p-2 rounded-full hover:bg-white/10 text-white"
                  aria-label="డౌన్‌లోడ్"
                >
                  <DownloadIcon fontSize="small" />
                </a>

                <button
                  onClick={() => setShowSlideshow(false)}
                  className="p-1.5 sm:p-2 rounded-full hover:bg-white/10"
                  aria-label="మూసివేయండి"
                >
                  <CloseIcon fontSize="small" />
                </button>
              </div>
            </div>
          </div>

          {/* Main slide display */}
          <div className="relative flex-1 flex items-center justify-center px-2 overflow-hidden">
            <button
              onClick={prevSlide}
              className="absolute left-1 sm:left-4 z-10 text-white/80 hover:text-white p-2 rounded-full hover:bg-white/10 transition"
              aria-label="మునుపటి"
            >
              <ChevronLeftIcon fontSize="large" />
            </button>

            <img
              key={currentSlide}
              src={CALENDAR_IMAGES[currentSlide].src}
              alt={CALENDAR_IMAGES[currentSlide].label}
              className={`max-h-[68vh] sm:max-h-[74vh] max-w-full object-contain rounded shadow-2xl ${
                direction === 'next' ? 'slide-anim-next' : 'slide-anim-prev'
              }`}
            />

            <button
              onClick={nextSlide}
              className="absolute right-1 sm:right-4 z-10 text-white/80 hover:text-white p-2 rounded-full hover:bg-white/10 transition"
              aria-label="తరువాతి"
            >
              <ChevronRightIcon fontSize="large" />
            </button>
          </div>

          {/* Play/Pause control */}
          <div className="flex justify-center pb-2">
            <button
              onClick={() => setIsPlaying((p) => !p)}
              className="flex items-center gap-2 px-4 py-1.5 rounded-full bg-white/10 text-white hover:bg-white/20 transition text-sm"
              aria-label={isPlaying ? 'పాజ్' : 'ప్లే'}
            >
              {isPlaying ? <PauseIcon fontSize="small" /> : <PlayArrowIcon fontSize="small" />}
              {isPlaying ? 'పాజ్' : 'ప్లే'}
            </button>
          </div>

          {/* Filmstrip Thumbnails */}
          <div className="relative z-10 pb-3 sm:pb-4 px-2">
            <div className="flex gap-2 overflow-x-auto thumb-scrollbar pb-1 px-1">
              {CALENDAR_IMAGES.map((img, idx) => (
                <button
                  key={img.src}
                  ref={(el) => { thumbRefs.current[idx] = el; }}
                  onClick={() => goTo(idx, idx > currentSlide ? 'next' : 'prev')}
                  className="flex-shrink-0 rounded overflow-hidden border-2 transition"
                  style={{
                    borderColor: idx === currentSlide ? '#fff' : 'transparent',
                    opacity: idx === currentSlide ? 1 : 0.55,
                    width: 56,
                    height: 56,
                  }}
                  aria-label={img.label}
                  aria-current={idx === currentSlide ? 'true' : undefined}
                >
                  <img src={img.src} alt={img.label} className="w-full h-full object-cover" />
                </button>
              ))}
            </div>
          </div>
        </div>,
        document.body
      )}
    </section>
  );
};

export default TabsSection;