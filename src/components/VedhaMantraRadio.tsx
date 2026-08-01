'use client';

/**
 * VedhaMantraRadio
 * ------------------------------------------------------------------
 * A "radio" style player for the Sandhyavandanam mantra recordings.
 *
 * Design intent (age range: ~10 to ~90, first-language Telugu):
 *  - One big, obvious play/pause button. No gestures, no swiping required.
 *  - Every control has a visible Telugu label — never icon-only — so
 *    nobody has to guess what a symbol means.
 *  - It behaves like a radio: once started it keeps going to the next
 *    mantra on its own, so someone can keep it playing in the
 *    background while they do their morning chores, cooking, etc.
 *  - It stays pinned to the bottom of the screen while people scroll
 *    and read the rest of the page, so listening never blocks
 *    anything else on the page.
 *  - The circular ring around the play button doubles as a sundial —
 *    it fills like a sun's arc across the sky as the mantra plays,
 *    echoing the "sandhya" (dawn / noon / dusk) theme of the page.
 * ------------------------------------------------------------------
 */

import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  Play,
  Pause,
  SkipBack,
  SkipForward,
  ListMusic,
  X,
  Download,
  Volume2,
  VolumeX,
  ChevronUp,
  Repeat,
  Loader2,
} from 'lucide-react';

type Category = 'morning' | 'noon' | 'evening' | 'common';

type AudioItem = {
  file: string;
  label: string;
  category: Category;
};

const audioFiles: AudioItem[] = [
   { file: 'శ్రీ యాజ్ఞవల్క్యు సుప్రభాత స్తోత్రం.mp3', label: 'శ్రీ యాజ్ఞవల్క్యు సుప్రభాత స్తోత్రం', category: 'common' },
  { file: 'శుక్ల యజుర్వేద పురుష సూక్తం.mp3', label: 'శుక్ల యజుర్వేద పురుష సూక్తం', category: 'common' },
  { file: '1-tejosi-eka-1.mp3', label: 'తేజోసి ఏక', category: 'morning' },
  { file: '1a-udityam-eka.mp3', label: 'ఉదిత్యం ఏక', category: 'morning' },
  { file: '1b-chitrandevanam-eka-1.mp3', label: 'చిత్రందేవానాం ఏక', category: 'morning' },
  { file: 'morning-suryascha-ma-manyusya-eka.mp3', label: 'సూర్యశ్చ మా మన్యుష ఏక', category: 'morning' },
  { file: 'morning-a-mitrasya-charsanidhritah-eka.mp3', label: 'మిత్రస్య చర్షణీధృతః ఏక', category: 'morning' },
  { file: 'morning-b-devastva-savita-eka.mp3', label: 'దేవస్త్వా సవితా ఏక', category: 'morning' },
  { file: 'morning-c-utthaya-brhati-eka.mp3', label: 'ఉత్థాయ బృహతీ ఏక', category: 'morning' },
  { file: 'morning-c-vasavastva-eka.mp3', label: 'వాసవస్త్వా ఏక', category: 'morning' },
  { file: 'morning-usastac-chitram-eka.mp3', label: 'ఉషస్తాచ్చిత్రం ఏక', category: 'morning' },

  { file: 'noon-apah-punantu-eka.mp3', label: 'ఆపః పునంతు ఏక', category: 'noon' },
  { file: 'noon-a-udayantamasah-eka.mp3', label: 'ఉదయంతమసః ఏక', category: 'noon' },
  { file: 'noon-b-taccaksur-devahitam-eka.mp3', label: 'తచ్చక్షుర్దేవహితం ఏక', category: 'noon' },
  { file: 'noon-akrsnena-eka.mp3', label: 'అకృష్ణేన ఏక', category: 'noon' },

  { file: 'evening-agnischa-ma-manyusya-eka.mp3', label: 'అగ్నిశ్చ మా మన్యుష ఏక', category: 'evening' },
  { file: 'evening-a-imamme-varuna-eka.mp3', label: 'ఇమం మే వరుణ ఏక', category: 'evening' },
  { file: 'evening-b-tattvayami-brahmana-eka.mp3', label: 'తత్త్వాయామి బ్రహ్మణా ఏక', category: 'evening' },
  { file: 'evening-aaratri-parthivam-eka.mp3', label: 'ఆరాత్రి పార్థివం ఏక', category: 'evening' },

  { file: 'asavadityah-eka.mp3', label: 'అసావాదిత్యః ఏక', category: 'common' },
  { file: 'apohisthaiti-tisrunam-1.mp3', label: 'ఆపోహిష్ఠా తిస్రుణాం - 1', category: 'common' },
  { file: 'apohisthaiti-tisrunam.mp3', label: 'ఆపోహిష్ఠా తిస్రుణాం', category: 'common' },
  { file: 'idam-apah-eka-1.mp3', label: 'ఇదమాపః ఏక', category: 'common' },
  { file: 'uttame-sikhara-eka.mp3', label: 'ఉత్తమే శిఖరే ఏక', category: 'common' },
  { file: 'om-bhurbhuvah-svah-eka.mp3', label: 'ఓం భూర్భువస్సువః ఏక', category: 'common' },
  { file: 'gayatryasya-ekapadi-eka.mp3', label: 'గాయత్ర్యస్య ఏకపదీ ఏక', category: 'common' },
  { file: 'deva-gatuvidah-eka.mp3', label: 'దేవ గాతువిదః ఏక', category: 'common' },
  { file: 'drupadadiva-eka-1.mp3', label: 'ద్రుపదాదివ ఏక', category: 'common' },
  { file: 'sumitriyana-eka-1.mp3', label: 'సుమిత్రియా న ఏక', category: 'common' },
  
];

const CATEGORY_META: Record<Category, { label: string; accent: string; soft: string; ring: string }> = {
  morning: { label: 'ఉదయం', accent: '#e8823a', soft: 'bg-orange-50 border-orange-200 text-orange-900', ring: '#e8823a' },
  noon: { label: 'మధ్యాహ్నం', accent: '#d99a1f', soft: 'bg-amber-50 border-amber-200 text-amber-900', ring: '#d99a1f' },
  evening: { label: 'సాయంత్రం', accent: '#b6501f', soft: 'bg-orange-100 border-orange-300 text-orange-950', ring: '#b6501f' },
  common: { label: 'మంత్రాలు', accent: '#4e342e', soft: 'bg-[#f5ede7] border-[#d9c6ba] text-[#4e342e]', ring: '#4e342e' },
};

const CATEGORY_ORDER: Category[] = ['morning', 'noon', 'evening', 'common'];

const STATE_KEY = 'vsv_radio_state_v1';

const ls = {
  get: (k: string, fb: unknown = null) => {
    try {
      const v = localStorage.getItem(k);
      return v ? JSON.parse(v) : fb;
    } catch {
      return fb;
    }
  },
  set: (k: string, v: unknown) => {
    try {
      localStorage.setItem(k, JSON.stringify(v));
    } catch {}
  },
};

function formatTime(seconds: number): string {
  if (!Number.isFinite(seconds) || seconds < 0) return '0:00';
  const m = Math.floor(seconds / 60);
  const s = Math.floor(seconds % 60);
  return `${m}:${s.toString().padStart(2, '0')}`;
}

export default function VedhaMantraRadio() {
  const audioRef = useRef<HTMLAudioElement>(null);

  const [currentIndex, setCurrentIndex] = useState<number | null>(null);
  const [playing, setPlaying] = useState(false);
  const [loadingTrack, setLoadingTrack] = useState(false);
  const [progress, setProgress] = useState(0); // 0..1
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);
  const [muted, setMuted] = useState(false);
  const [repeatAll, setRepeatAll] = useState(true);
  const [expanded, setExpanded] = useState(false);
  const [downloading, setDownloading] = useState(false);
  const [hasStarted, setHasStarted] = useState(false);

  // Restore last-played track (but don't autoplay on load — that would
  // be surprising/rude on a page load, especially for a shared device).
  useEffect(() => {
    const saved = ls.get(STATE_KEY) as { index: number; repeatAll: boolean } | null;
    if (saved && typeof saved.index === 'number' && audioFiles[saved.index]) {
      setCurrentIndex(saved.index);
      setRepeatAll(saved.repeatAll ?? true);
    }
  }, []);

  const current = currentIndex !== null ? audioFiles[currentIndex] : null;
  const currentMeta = current ? CATEGORY_META[current.category] : null;

  const grouped = useMemo(() => {
    const map: Record<Category, { item: AudioItem; index: number }[]> = {
      morning: [],
      noon: [],
      evening: [],
      common: [],
    };
    audioFiles.forEach((item, index) => map[item.category].push({ item, index }));
    return map;
  }, []);

  const loadAndPlay = useCallback((index: number) => {
    const el = audioRef.current;
    if (!el) return;
    setCurrentIndex(index);
    setHasStarted(true);
    setLoadingTrack(true);
    setProgress(0);
    setCurrentTime(0);
    el.src = `/audio/${audioFiles[index].file}`;
    el
      .play()
      .then(() => setPlaying(true))
      .catch(() => setPlaying(false))
      .finally(() => setLoadingTrack(false));
    ls.set(STATE_KEY, { index, repeatAll });
  }, [repeatAll]);

  const togglePlayPause = useCallback(() => {
    const el = audioRef.current;
    if (!el) return;

    if (currentIndex === null) {
      // Nothing chosen yet — start the radio from the first mantra.
      loadAndPlay(0);
      return;
    }
    if (!el.src) {
      loadAndPlay(currentIndex);
      return;
    }
    if (el.paused) {
      el.play().then(() => setPlaying(true)).catch(() => setPlaying(false));
    } else {
      el.pause();
      setPlaying(false);
    }
  }, [currentIndex, loadAndPlay]);

  const goTo = useCallback(
    (direction: 1 | -1, autoAdvance = false) => {
      if (currentIndex === null) {
        loadAndPlay(0);
        return;
      }
      let next = currentIndex + direction;
      if (next < 0) {
        next = repeatAll ? audioFiles.length - 1 : 0;
      }
      if (next >= audioFiles.length) {
        if (!repeatAll && autoAdvance) {
          // Reached the end of the radio and repeat is off — just stop.
          setPlaying(false);
          return;
        }
        next = 0;
      }
      loadAndPlay(next);
    },
    [currentIndex, loadAndPlay, repeatAll]
  );

  const handleEnded = useCallback(() => {
    // Radio behaviour: automatically continue to the next mantra.
    goTo(1, true);
  }, [goTo]);

  const handleTimeUpdate = useCallback(() => {
    const el = audioRef.current;
    if (!el || !el.duration) return;
    setCurrentTime(el.currentTime);
    setDuration(el.duration);
    setProgress(el.currentTime / el.duration);
  }, []);

  const toggleMute = useCallback(() => {
    const el = audioRef.current;
    if (!el) return;
    el.muted = !el.muted;
    setMuted(el.muted);
  }, []);

  const toggleRepeat = useCallback(() => {
    setRepeatAll((prev) => {
      const next = !prev;
      ls.set(STATE_KEY, { index: currentIndex ?? 0, repeatAll: next });
      return next;
    });
  }, [currentIndex]);

  const downloadAll = useCallback(async () => {
    setDownloading(true);
    try {
      const [{ default: JSZip }, { saveAs }] = await Promise.all([
        import('jszip'),
        import('file-saver'),
      ]);
      const zip = new JSZip();
      const folder = zip.folder('sandhya-mantras')!;
      for (const item of audioFiles) {
        const res = await fetch(`/audio/${item.file}`);
        const blob = await res.blob();
        folder.file(item.file, blob);
      }
      const content = await zip.generateAsync({ type: 'blob' });
      saveAs(content, 'sandhya-mantras-audio.zip');
    } finally {
      setDownloading(false);
    }
  }, []);

  // Circular sundial progress ring geometry.
  const RADIUS = 26;
  const CIRC = 2 * Math.PI * RADIUS;
  const dashOffset = CIRC * (1 - (Number.isFinite(progress) ? progress : 0));

  return (
    <>
      {/* Hidden persistent audio element */}
      <audio
        ref={audioRef}
        onEnded={handleEnded}
        onTimeUpdate={handleTimeUpdate}
        onLoadedMetadata={handleTimeUpdate}
        onWaiting={() => setLoadingTrack(true)}
        onPlaying={() => setLoadingTrack(false)}
        preload="metadata"
        className="hidden"
      />

      {/* Expanded playlist sheet */}
      {expanded && (
        <div
          className="fixed inset-0 z-[60] bg-black/40 backdrop-blur-sm"
          onClick={() => setExpanded(false)}
          aria-hidden="true"
        >
          <div
            role="dialog"
            aria-label="మంత్రాల జాబితా"
            onClick={(e) => e.stopPropagation()}
            className="absolute bottom-0 left-0 right-0 max-h-[75vh] rounded-t-3xl bg-[#fffaf3] border-t border-amber-200 shadow-2xl flex flex-col"
          >
            {/* Sheet header */}
            <div className="flex items-center justify-between px-5 pt-4 pb-3 border-b border-amber-100">
              <div className="flex items-center gap-2">
                <ListMusic size={20} className="text-[#4e342e]" aria-hidden="true" />
                <h2 className="text-lg font-bold text-[#4e342e]">మంత్రాలు ఎంచుకోండి</h2>
              </div>
              <button
                onClick={() => setExpanded(false)}
                aria-label="మూసివేయి"
                className="h-11 w-11 flex items-center justify-center rounded-full hover:bg-amber-100 text-amber-800"
              >
                <X size={22} />
              </button>
            </div>

            {/* Utility row */}
            <div className="flex items-center gap-2 px-5 py-3 border-b border-amber-100 flex-wrap">
              <button
                onClick={toggleRepeat}
                aria-pressed={repeatAll}
                className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-2 text-sm font-semibold transition ${
                  repeatAll
                    ? 'bg-[#4e342e] text-amber-100 border-[#4e342e]'
                    : 'bg-white text-amber-800 border-amber-300'
                }`}
              >
                <Repeat size={16} />
                రేడియో నిరంతరం
              </button>
              <button
                onClick={downloadAll}
                disabled={downloading}
                className="inline-flex items-center gap-1.5 rounded-full border border-amber-300 bg-white px-3 py-2 text-sm font-semibold text-amber-800 hover:bg-amber-50 disabled:opacity-50"
              >
                {downloading ? <Loader2 size={16} className="animate-spin" /> : <Download size={16} />}
                అన్నీ డౌన్‌లోడ్
              </button>
            </div>

            {/* Track list, grouped by time of day */}
            <div className="overflow-y-auto px-3 pb-6 pt-2">
              {CATEGORY_ORDER.map((cat) => (
                <div key={cat} className="mb-4">
                  <div className="flex items-center gap-2 px-2 py-2 sticky top-0 bg-[#fffaf3]">
                    <span
                      className="h-2.5 w-2.5 rounded-full"
                      style={{ backgroundColor: CATEGORY_META[cat].accent }}
                      aria-hidden="true"
                    />
                    <span className="text-sm font-bold text-[#4e342e]">{CATEGORY_META[cat].label}</span>
                  </div>
                  <div className="space-y-2">
                    {grouped[cat].map(({ item, index }) => {
                      const active = index === currentIndex;
                      return (
                        <button
                          key={item.file}
                          onClick={() => loadAndPlay(index)}
                          aria-pressed={active}
                          className={`w-full flex items-center justify-between gap-3 rounded-2xl border px-4 py-3.5 text-left transition ${
                            active
                              ? 'bg-amber-100 border-amber-400 text-[#4e342e]'
                              : 'bg-white border-amber-100 text-gray-800 hover:bg-amber-50'
                          }`}
                        >
                          <span className="text-base font-medium">{item.label}</span>
                          {active && playing ? (
                            <Pause size={18} className="shrink-0 text-[#4e342e]" />
                          ) : active ? (
                            <Play size={18} className="shrink-0 text-[#4e342e]" />
                          ) : (
                            <Play size={18} className="shrink-0 text-amber-400" />
                          )}
                        </button>
                      );
                    })}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/*
        Sticky mini radio bar — always reachable while reading the rest of the page.
        TabsSection renders its own fixed bottom tab bar on mobile (h-16, sm:hidden,
        z-40). We sit directly ABOVE that bar on mobile (bottom-16) so the two never
        overlap, and drop to the true bottom edge (bottom-0) once that tab bar is
        hidden at the sm breakpoint and up.
      */}
      <div
        className="fixed bottom-16 left-0 right-0 z-40 sm:bottom-0 border-t border-amber-200 bg-[#fffaf3]/95 backdrop-blur supports-[backdrop-filter]:bg-[#fffaf3]/80 shadow-[0_-4px_16px_rgba(78,52,46,0.08)] sm:pb-[env(safe-area-inset-bottom)]"
      >
        <div className="max-w-3xl mx-auto px-3 py-2.5">
          {!hasStarted ? (
            <button
              onClick={() => loadAndPlay(0)}
              className="w-full flex items-center justify-center gap-2 rounded-2xl bg-[#4e342e] text-amber-100 py-3.5 text-base font-bold hover:bg-[#3e2924] transition"
            >
              <Play size={20} />
              వేద మంత్ర రేడియో ప్రారంభించండి
            </button>
          ) : (
            <div className="flex items-center gap-3">
              {/* Play/Pause with sundial progress ring */}
              <button
                onClick={togglePlayPause}
                aria-label={playing ? 'పాజ్ చేయి' : 'ప్లే చేయి'}
                className="relative shrink-0 h-16 w-16 flex items-center justify-center"
              >
                <svg viewBox="0 0 64 64" className="absolute inset-0 h-16 w-16 -rotate-90">
                  <circle cx="32" cy="32" r={RADIUS} fill="none" stroke="#f1e4d6" strokeWidth="4" />
                  <circle
                    cx="32"
                    cy="32"
                    r={RADIUS}
                    fill="none"
                    stroke={currentMeta?.ring ?? '#4e342e'}
                    strokeWidth="4"
                    strokeLinecap="round"
                    strokeDasharray={CIRC}
                    strokeDashoffset={dashOffset}
                    style={{ transition: 'stroke-dashoffset 0.2s linear' }}
                  />
                </svg>
                <span className="relative flex h-11 w-11 items-center justify-center rounded-full bg-[#4e342e] text-amber-100">
                  {loadingTrack ? (
                    <Loader2 size={22} className="animate-spin" />
                  ) : playing ? (
                    <Pause size={22} />
                  ) : (
                    <Play size={22} className="ml-0.5" />
                  )}
                </span>
              </button>

              {/* Prev / Next */}
              <button
                onClick={() => goTo(-1)}
                aria-label="మునుపటి మంత్రం"
                className="shrink-0 h-12 w-12 flex items-center justify-center rounded-full text-amber-800 hover:bg-amber-100"
              >
                <SkipBack size={22} />
              </button>
              <button
                onClick={() => goTo(1)}
                aria-label="తర్వాతి మంత్రం"
                className="shrink-0 h-12 w-12 flex items-center justify-center rounded-full text-amber-800 hover:bg-amber-100"
              >
                <SkipForward size={22} />
              </button>

              {/* Track info + progress (tap to open full list) */}
              <button
                onClick={() => setExpanded(true)}
                className="flex-1 min-w-0 text-left"
                aria-label="మంత్రాల జాబితా చూడండి"
              >
                <div className="flex items-center gap-1.5">
                  {currentMeta && (
                    <span
                      className="h-2 w-2 rounded-full shrink-0"
                      style={{ backgroundColor: currentMeta.accent }}
                      aria-hidden="true"
                    />
                  )}
                  <span className="text-xs font-semibold text-amber-700 truncate">
                    {currentMeta?.label}
                  </span>
                </div>
                <div className="text-[15px] font-bold text-[#4e342e] truncate leading-tight">
                  {current?.label ?? 'మంత్రం ఎంచుకోండి'}
                </div>
                <div className="text-xs text-gray-500">
                  {formatTime(currentTime)} / {formatTime(duration)}
                </div>
              </button>

              {/* Mute */}
              <button
                onClick={toggleMute}
                aria-label={muted ? 'శబ్దం ఆన్ చేయి' : 'మ్యూట్ చేయి'}
                className="shrink-0 h-11 w-11 hidden sm:flex items-center justify-center rounded-full text-amber-800 hover:bg-amber-100"
              >
                {muted ? <VolumeX size={20} /> : <Volume2 size={20} />}
              </button>

              {/* Expand / playlist */}
              <button
                onClick={() => setExpanded(true)}
                aria-label="జాబితా తెరవండి"
                className="shrink-0 h-11 w-11 flex items-center justify-center rounded-full bg-amber-100 text-[#4e342e] hover:bg-amber-200"
              >
                <ChevronUp size={20} />
              </button>
            </div>
          )}
        </div>
      </div>

      {/* Spacer so page content never sits underneath the fixed bar(s) */}
      <div className="h-40 sm:h-24" aria-hidden="true" />
    </>
  );
}