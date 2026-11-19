'use client';


import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { PlayIcon as Play, PauseIcon as Pause, FirstIcon as SkipBack, LastIcon as SkipForward, CloseIcon as X, DownloadIcon as Download, SpeakerIcon as Volume2, SortUpIcon as ChevronUp } from "@yuktishaalaa/yuktai/icons";
import { MusicIcon as ListMusic } from "@yuktishaalaa/yuktai/icons";
import { VolumeOffIcon as VolumeX } from "@yuktishaalaa/yuktai/icons";
import { RepeatIcon as Repeat, LoaderIcon as Loader2 } from "@yuktishaalaa/yuktai/icons";

type Category = 'morning' | 'noon' | 'evening' | 'common';

type AudioItem = {
  file: string;
  label: string;
  category: Category;
};

const audioFiles: AudioItem[] = [
   { file: 'శ్రీ యాజ్ఞవల్క్యు సుప్రభాత స్తోత్రం.mp3', label: 'శ్రీ యాజ్ఞవల్క్యు సుప్రభాత స్తోత్రం', category: 'common' },
  { file: 'పురుష సూక్తం.mp4', label: 'పురుష సూక్తం', category: 'common' },   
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
  // FIXED — was three near-identical shades of orange (#e8823a,
  // #d99a1f, #b6501f) plus a separate brown, all part of the OLD
  // amber/brown palette this app moved away from. Now four genuinely
  // distinct hues from the actual design system (gold/indigo/crimson/
  // green), which also fixes the earlier "these colors all look the
  // same" readability issue, not just the palette mismatch.
  morning: { label: 'ఉదయం', accent: 'var(--nav-active-bg)', soft: 'bg-[color-mix(in_srgb,var(--nav-active-bg)_12%,transparent)] border-[var(--nav-active-bg)] text-[var(--text-main)]', ring: 'var(--nav-active-bg)' },
  noon: { label: 'మధ్యాహ్నం', accent: 'var(--nav-bg)', soft: 'bg-[color-mix(in_srgb,var(--nav-bg)_10%,transparent)] border-[var(--nav-bg)] text-[var(--text-main)]', ring: 'var(--nav-bg)' },
  evening: { label: 'సాయంత్రం', accent: 'var(--highlight)', soft: 'bg-[color-mix(in_srgb,var(--highlight)_12%,transparent)] border-[var(--highlight)] text-[var(--text-main)]', ring: 'var(--highlight)' },
  common: { label: 'మంత్రాలు', accent: 'var(--success)', soft: 'bg-[color-mix(in_srgb,var(--success)_12%,transparent)] border-[var(--success)] text-[var(--text-main)]', ring: 'var(--success)' },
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
            className="absolute bottom-0 left-0 right-0 max-h-[75vh] rounded-t-3xl bg-[var(--card-bg)] border-t border-[var(--border-color)] shadow-2xl flex flex-col"
          >
            {/* Sheet header */}
            <div className="flex items-center justify-between px-5 pt-4 pb-3 border-b border-[var(--border-subtle)]">
              <div className="flex items-center gap-2">
                <ListMusic size={20} className="text-[var(--nav-bg)]" aria-hidden="true" />
                <h2 className="text-lg font-bold text-[var(--nav-bg)]">మంత్రాలు ఎంచుకోండి</h2>
              </div>
              <button
                onClick={() => setExpanded(false)}
                aria-label="మూసివేయి"
                className="h-11 w-11 flex items-center justify-center rounded-full hover:bg-[color-mix(in_srgb,var(--nav-active-bg)_15%,transparent)] text-[var(--nav-bg)]"
              >
                <X size={22} />
              </button>
            </div>

            {/* Utility row */}
            <div className="flex items-center gap-2 px-5 py-3 border-b border-[var(--border-subtle)] flex-wrap">
              <button
                onClick={toggleRepeat}
                aria-pressed={repeatAll}
                className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-2 text-sm font-semibold transition ${
                  repeatAll
                    ? 'bg-[var(--nav-bg)] text-[var(--text-onNav)] border-[var(--nav-bg)]'
                    : 'bg-white text-[var(--nav-bg)] border-[var(--border-color)]'
                }`}
              >
                <Repeat size={16} />
                రేడియో నిరంతరం
              </button>
              <button
                onClick={downloadAll}
                disabled={downloading}
                className="inline-flex items-center gap-1.5 rounded-full border border-[var(--border-color)] bg-white px-3 py-2 text-sm font-semibold text-[var(--nav-bg)] hover:bg-[var(--bg-subtle)] disabled:opacity-50"
              >
                {downloading ? <Loader2 size={16} className="animate-spin" /> : <Download size={16} />}
                అన్నీ డౌన్‌లోడ్
              </button>
            </div>

            {/* Track list, grouped by time of day */}
            <div className="overflow-y-auto px-3 pb-6 pt-2">
              {CATEGORY_ORDER.map((cat) => (
                <div key={cat} className="mb-4">
                  <div className="flex items-center gap-2 px-2 py-2 sticky top-0 bg-[var(--card-bg)]">
                    <span
                      className="h-2.5 w-2.5 rounded-full"
                      style={{ backgroundColor: CATEGORY_META[cat].accent }}
                      aria-hidden="true"
                    />
                    <span className="text-sm font-bold text-[var(--nav-bg)]">{CATEGORY_META[cat].label}</span>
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
                              ? 'bg-[color-mix(in_srgb,var(--nav-active-bg)_15%,transparent)] border-[var(--nav-active-bg)] text-[var(--nav-bg)]'
                              : 'bg-white border-[var(--border-subtle)] text-gray-800 hover:bg-[var(--bg-subtle)]'
                          }`}
                        >
                          <span className="text-base font-medium">{item.label}</span>
                          {active && playing ? (
                            <Pause size={18} className="shrink-0 text-[var(--nav-bg)]" />
                          ) : active ? (
                            <Play size={18} className="shrink-0 text-[var(--nav-bg)]" />
                          ) : (
                            <Play size={18} className="shrink-0 text-[var(--border-color)]" />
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
        FIXED — the sticky bottom bar used to be unconditionally
        rendered from the moment this component mounted, before anyone
        had touched anything. That meant every page showing this
        component reserved bottom screen space and displayed a
        persistent "start the radio" bar on first load, whether or not
        the person cared about the radio at all — the exact "why is
        this always here" confusion reported.

        Real music/radio apps (Spotify, YouTube Music, etc.) don't
        show a persistent mini-player until playback has actually
        started. Matching that convention: before hasStarted, this is
        just an ordinary button in the page's normal flow — not fixed,
        not floating, no reserved space. Only once someone actually
        taps play does it "graduate" into the sticky mini-player,
        since only then is there a real reason to keep controls
        reachable while scrolling elsewhere.
      */}
      {!hasStarted ? (
        <div className="max-w-3xl mx-auto px-3 py-2.5">
          <button
            onClick={() => loadAndPlay(0)}
            className="w-full flex items-center justify-center gap-2 rounded-2xl bg-[var(--nav-bg)] text-[var(--text-onNav)] py-3.5 text-base font-bold hover:bg-[color-mix(in srgb, var(--nav-bg) 85%, black)] transition"
          >
            <Play size={20} />
            వేద మంత్ర రేడియో ప్రారంభించండి
          </button>
        </div>
      ) : (
        <div
          className="fixed bottom-0 left-0 right-0 z-40 pb-[env(safe-area-inset-bottom)] border-t border-[var(--border-color)] bg-[var(--card-bg)]/95 backdrop-blur supports-[backdrop-filter]:bg-[var(--card-bg)]/80 shadow-[0_-4px_16px_rgba(78,52,46,0.08)] sm:pb-[env(safe-area-inset-bottom)]"
        >
          <div className="max-w-3xl mx-auto px-3 py-2.5">

            <div className="flex items-center gap-3">
              {/* Play/Pause with sundial progress ring */}
              <button
                onClick={togglePlayPause}
                aria-label={playing ? 'పాజ్ చేయి' : 'ప్లే చేయి'}
                className="relative shrink-0 h-16 w-16 flex items-center justify-center"
              >
                <svg viewBox="0 0 64 64" className="absolute inset-0 h-16 w-16 -rotate-90">
                  <circle cx="32" cy="32" r={RADIUS} fill="none" stroke="var(--border-subtle)" strokeWidth="4" />
                  <circle
                    cx="32"
                    cy="32"
                    r={RADIUS}
                    fill="none"
                    stroke={currentMeta?.ring ?? 'var(--nav-bg)'}
                    strokeWidth="4"
                    strokeLinecap="round"
                    strokeDasharray={CIRC}
                    strokeDashoffset={dashOffset}
                    style={{ transition: 'stroke-dashoffset 0.2s linear' }}
                  />
                </svg>
                <span className="relative flex h-11 w-11 items-center justify-center rounded-full bg-[var(--nav-bg)] text-[var(--text-onNav)]">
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
                className="shrink-0 h-12 w-12 flex items-center justify-center rounded-full text-[var(--nav-bg)] hover:bg-[color-mix(in_srgb,var(--nav-active-bg)_15%,transparent)]"
              >
                <SkipBack size={22} />
              </button>
              <button
                onClick={() => goTo(1)}
                aria-label="తర్వాతి మంత్రం"
                className="shrink-0 h-12 w-12 flex items-center justify-center rounded-full text-[var(--nav-bg)] hover:bg-[color-mix(in_srgb,var(--nav-active-bg)_15%,transparent)]"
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
                  <span className="text-xs font-semibold text-[var(--text-muted)] truncate">
                    {currentMeta?.label}
                  </span>
                </div>
                <div className="text-[15px] font-bold text-[var(--nav-bg)] truncate leading-tight">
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
                className="shrink-0 h-11 w-11 hidden sm:flex items-center justify-center rounded-full text-[var(--nav-bg)] hover:bg-[color-mix(in_srgb,var(--nav-active-bg)_15%,transparent)]"
              >
                {muted ? <VolumeX size={20} /> : <Volume2 size={20} />}
              </button>

              {/* Expand / playlist */}
              <button
                onClick={() => setExpanded(true)}
                aria-label="జాబితా తెరవండి"
                className="shrink-0 h-11 w-11 flex items-center justify-center rounded-full bg-[color-mix(in_srgb,var(--nav-active-bg)_15%,transparent)] text-[var(--nav-bg)] hover:bg-[color-mix(in_srgb,var(--nav-active-bg)_25%,transparent)]"
              >
                <ChevronUp size={20} />
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Spacer so page content never sits underneath the fixed bar —
          only needed once hasStarted is true, since that's the only
          time the bar is actually fixed/floating now. */}
      {hasStarted && <div className="h-40 sm:h-24" aria-hidden="true" />}
    </>
  );
}