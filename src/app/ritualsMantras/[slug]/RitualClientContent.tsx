'use client';

import React, { useEffect, useMemo } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { MusicIcon as Music, BookIcon as BookOpen } from "@yuktishaalaa/yuktai/icons";
import { ChevronLeftIcon, ChevronRightIcon } from '@yuktishaalaa/yuktai';
import { BookmarkIcon as FaBookmark } from "@yuktishaalaa/yuktai/icons";
import { NamaskarIcon as FaPrayingHands } from "@yuktishaalaa/yuktai/icons";
import { RitualData } from '@/data/ritualsMantras';
import MantraRenderer from '@/components/MantraRenderer';

import { Typography } from '@yuktishaalaa/yuktai/ui';
import ShowHideSection from '@/components/ShowHideSection';


/* 🕰 Sandhya label */
function getSandhyaLabel(date: Date) {
  const hour = date.getHours();
  if (hour >= 4 && hour < 11) return 'ప్రాతః';
  if (hour >= 11 && hour < 16) return 'మాధ్యాహ్నిక';
  if (hour >= 16 && hour < 20) return 'సాయంత్ర';
  return null;
}

/* 🔔 Pure JS Temple Bell */
function playBellSound() {
  if (typeof window === 'undefined') return;

  const AudioContext =
    window.AudioContext || (window as any).webkitAudioContext;
  const ctx = new AudioContext();
  if (ctx.state === 'suspended') ctx.resume();

  const osc = ctx.createOscillator();
  const gain = ctx.createGain();

  osc.type = 'sine';
  osc.frequency.setValueAtTime(840 + Math.random() * 80, ctx.currentTime);

  gain.gain.setValueAtTime(0.0001, ctx.currentTime);
  gain.gain.exponentialRampToValueAtTime(0.25, ctx.currentTime + 0.02);
  gain.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + 1.2);

  osc.connect(gain);
  gain.connect(ctx.destination);

  osc.start();
  osc.stop(ctx.currentTime + 1.2);
}

/* 🔊 Telugu TTS */
function speakText(text: string) {
  if (!('speechSynthesis' in window)) return;
  const u = new SpeechSynthesisUtterance(text);
  u.lang = 'te-IN';
  u.rate = 0.9;
  window.speechSynthesis.cancel();
  window.speechSynthesis.speak(u);
}

/* 🌸 Encouragement */
const BASE_ENCOURAGEMENT_MAP: Record<number, string> = {
  10: 'శుభారంభం 🙏 కొనసాగించండి',
  20: 'మంచి ఆరంభం 🌱',
  30: 'చక్కగా కొనసాగిస్తున్నారు',
  40: 'ధ్యానం నిలకడగా ఉంది',
  50: 'సగం పూర్తైంది ✨',
  60: 'మనసు స్థిరంగా ఉంది',
  70: 'చాలా బాగా చేస్తున్నారు',
  80: 'సంకల్పం బలంగా ఉంది',
  90: 'చివరి దశలో ఉన్నారు',
};

interface RitualClientContentProps {
  ritual: RitualData;
  prevSlug: string | null;
  nextSlug: string | null;
  totalRitualsCount?: number;
  currentIndex?: number;
  nextRitualPreview?: RitualData | null;
}

export const RitualClientContent = ({
  ritual,
  prevSlug,
  nextSlug,
  totalRitualsCount,
  currentIndex,
}: RitualClientContentProps) => {
  const sharedFontStyle: React.CSSProperties = {};

  /* 📊 Progress % */
  const progressPercent = useMemo(() => {
    if (!totalRitualsCount || !currentIndex) return 0;
    return Math.round((currentIndex / totalRitualsCount) * 100);
  }, [totalRitualsCount, currentIndex]);

  const rounded10 = Math.floor(progressPercent / 10) * 10;
  const sandhyaLabel = getSandhyaLabel(new Date());


const GLOBAL_TEST_IMAGE = "/icons/logo.jpg";
  const encouragementMessage =
    progressPercent === 100
      ? sandhyaLabel
        ? `${sandhyaLabel} సంధ్యావందనం సంపూర్ణం.`
        : 'సంధ్యావందనం సంపూర్ణం.'
      : BASE_ENCOURAGEMENT_MAP[rounded10] || '';

  /* 🔔 + 🗣️ on completion */
  useEffect(() => {
    if (progressPercent !== 100) return;
    playBellSound();
    speakText(encouragementMessage);
  }, [progressPercent, encouragementMessage]);

  return (
    <div className="max-w-4xl mx-auto p-4">

      {/* 🔝 TOP NAV + STATUS */}
      {totalRitualsCount && currentIndex && (
        <div className="mb-6 flex items-center justify-between">

          {prevSlug ? (
            <Link
              href={`/ritualsMantras/${prevSlug}`}
              className="p-2 rounded-full"
              style={{ background: 'var(--nav-bg)', color: 'var(--text-onNav)' }}
              aria-label="మునుపటి మంత్రం"
            >
              <ChevronLeftIcon size={20} />
            </Link>
          ) : <span />}

          {/* ✅ PAGE NUMBERS ADDED HERE */}
          <div className="text-center" aria-live="polite">
            <div className="text-sm font-semibold text-indigo-700">
              {progressPercent}% పూర్తైంది
            </div>

            <div className="text-xs text-gray-600">
              మంత్రం {currentIndex} / {totalRitualsCount}
            </div>

            {encouragementMessage && (
              <div className="mt-1 text-xs text-gray-500">
                {encouragementMessage}
              </div>
            )}
          </div>

          {nextSlug ? (
            <Link
              href={`/ritualsMantras/${nextSlug}`}
              className="p-2 rounded-full"
              style={{ background: 'var(--nav-bg)', color: 'var(--text-onNav)' }}
              aria-label="తరువాతి మంత్రం"
            >
              <ChevronRightIcon size={20} />
            </Link>
          ) : <span />}
        </div>
      )}

                  <ShowHideSection
        id="ritual-image"
        closedLabel="🖼️ చిత్రం చూపించు"
        openLabel="🖼️ చిత్రం దాచు"
        defaultOpen={false}
        align="center"
      >
        <div className="flex justify-center mb-6">
          <div className="relative w-full max-w-md h-64">
            <Image
              src={ritual.imageUrl || GLOBAL_TEST_IMAGE}
              alt={ritual.title}
              fill
              className="object-contain rounded-lg shadow-lg"
              priority
            />
          </div>
        </div>
      </ShowHideSection>

  
      <div className="flex items-center justify-center gap-3 mb-4">
        <FaPrayingHands className="text-blue-600 w-8 h-8" />
        <h1 className="text-4xl font-extrabold text-center text-blue-900">
          {ritual.title}
        </h1>
        <FaBookmark className="text-yellow-500 w-6 h-6" />
      </div>

      {ritual.description && (
        <p className="text-center text-gray-600 mb-8">
          {ritual.description}
        </p>
      )}

      {/* 📖 Preliminary Verses */}
      {Array.isArray(ritual.preliminaryVerses) &&
        ritual.preliminaryVerses.length > 0 && (
          <>
            <div className="flex justify-center gap-2 mb-4">
              <BookOpen className="text-blue-700" />
              <h2 className="text-2xl font-semibold text-blue-800">
                ప్రాథమిక మంత్రాలు
              </h2>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {ritual.preliminaryVerses.map((v, i) => (
                <div key={i} className="p-3 border rounded">
                  <div className="flex gap-2 font-serif text-lg">
                    <Music className="text-green-500 mt-1" />
                    {typeof v.verse === 'string'
                      ? <span style={sharedFontStyle}>{v.verse}</span>
                      : <MantraRenderer content={v.verse} />}
                  </div>
                </div>
              ))}
            </div>
          </>
        )}

      {/* 🪔 Instructions */}
      {Array.isArray(ritual.instructions) &&
        ritual.instructions.length > 0 && (
          <div className="mt-10 space-y-6">
            {ritual.instructions.map((inst, i) => (
              <div key={i} className="border rounded-lg p-5">
                <div className="flex flex-col gap-2 mb-2">

  {inst.audioUrl ? (
    <Typography
      variant="body2"
      sx={{
        color: '#2E7D32',
        fontWeight: 500,
      }}
    >
     శుద్ధ ఉచ్చారణ కోసం ఆడియో వినండి.
    </Typography>
  ) : (
    // TESTING PHASE PLACEHOLDER — audioUrl isn't populated for most
    // mantras yet (Gayatri and others planned for later). Kept in
    // plain English on purpose, per request — this reads as a
    // temporary build-status note, not permanent user-facing content,
    // so it's intentionally NOT styled/translated like the real
    // Telugu UI text above.
   <Typography
  align="center"
  sx={{
    display: 'block',
    textAlign: 'center',
    color: 'text.secondary',
    fontWeight: 600,
    fontSize: '0.9rem',
    lineHeight: 1.6,
    letterSpacing: '0.2px',
    py: 1,
    px: 2,
    fontFamily: '"Noto Sans Telugu", "Mukta Telugu", sans-serif',
  }}
>
  ఆడియో మరియు వీడియోలు త్వరలో రానున్నాయి.
</Typography>
  )}

  {typeof inst.mantra === 'string' ? (
    <p className="font-serif italic">{inst.mantra}</p>
  ) : (
    <MantraRenderer
      content={inst.mantra}
      audioUrl={inst.audioUrl}
      videoUrl={ritual.videoUrl}
    />
  )}
</div>

                {inst.action && (
                  <p className="font-semibold text-indigo-700">{inst.action}</p>
                )}
                {inst.explanation && (
                  <p className="text-gray-700">{inst.explanation}</p>
                )}
              </div>
            ))}
          </div>
        )}

      {/* 🔽 BOTTOM NAV */}
      <div className="mt-12 flex justify-between">
        {prevSlug ? (
          <Link
            href={`/ritualsMantras/${prevSlug}`}
            className="p-3 rounded-full"
            style={{ background: 'var(--nav-bg)', color: 'var(--text-onNav)' }}
            aria-label="మునుపటి మంత్రం"
          >
            <ChevronLeftIcon size={22} />
          </Link>
        ) : <span />}

        {nextSlug ? (
          <Link
            href={`/ritualsMantras/${nextSlug}`}
            className="p-3 rounded-full"
            style={{ background: 'var(--nav-bg)', color: 'var(--text-onNav)' }}
            aria-label="తరువాతి మంత్రం"
          >
            <ChevronRightIcon size={22} />
          </Link>
        ) : <span />}
      </div>
    </div>
  );
};