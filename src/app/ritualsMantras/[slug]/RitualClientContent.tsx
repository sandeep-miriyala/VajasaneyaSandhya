'use client';

import React, { useEffect, useMemo } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import {
  ArrowLeft,
  ArrowRight,
  Music,
  BookOpen,
  CheckCircle,
} from 'lucide-react';
import { FaPrayingHands, FaBookmark } from 'react-icons/fa';
import { RitualData } from '@/data/ritualsMantras';
import MantraRenderer from '@/components/MantraRenderer';

/* 🕰 Sandhya label */
function getSandhyaLabel(date: Date) {
  const hour = date.getHours();
  if (hour >= 4 && hour < 11) return 'ప్రాతః';
  if (hour >= 11 && hour < 16) return 'మాధ్యాహ్నిక';
  if (hour >= 16 && hour < 20) return 'సాయంత్ర';
  return null;
}

/* 🔔 Pure JS Temple Bell (no file, always plays) */
function playBellSound() {
  if (typeof window === 'undefined') return;

  const AudioContext =
    window.AudioContext || (window as any).webkitAudioContext;
  const ctx = new AudioContext();

  if (ctx.state === 'suspended') ctx.resume();

  const oscillator = ctx.createOscillator();
  const gainNode = ctx.createGain();

  oscillator.type = 'sine';
  oscillator.frequency.setValueAtTime(
    840 + Math.random() * 80,
    ctx.currentTime
  );

  gainNode.gain.setValueAtTime(0.0001, ctx.currentTime);
  gainNode.gain.exponentialRampToValueAtTime(0.25, ctx.currentTime + 0.02);
  gainNode.gain.exponentialRampToValueAtTime(
    0.0001,
    ctx.currentTime + 1.2
  );

  oscillator.connect(gainNode);
  gainNode.connect(ctx.destination);

  oscillator.start();
  oscillator.stop(ctx.currentTime + 1.2);
}

/* 🔊 Text-to-Speech (Telugu) */
function speakText(text: string) {
  if (!('speechSynthesis' in window)) return;

  const utterance = new SpeechSynthesisUtterance(text);
  utterance.lang = 'te-IN';
  utterance.rate = 0.9;
  utterance.pitch = 1.0;
  utterance.volume = 0.9;

  window.speechSynthesis.cancel();
  window.speechSynthesis.speak(utterance);
}

/* 🌸 Encouragement messages (10% steps) */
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

/* ✅ Props (matches page.tsx) */
interface RitualClientContentProps {
  ritual: RitualData;
  prevSlug: string | null;
  nextSlug: string | null;
  totalRitualsCount?: number;
  currentIndex?: number;
  nextRitualPreview?: RitualData | null; // accepted (unused for now)
}

export const RitualClientContent = ({
  ritual,
  prevSlug,
  nextSlug,
  totalRitualsCount,
  currentIndex,
  nextRitualPreview,
}: RitualClientContentProps) => {
  const sharedFontStyle: React.CSSProperties = {};

  /* 📊 Progress percentage */
  const progressPercent = useMemo(() => {
    if (!totalRitualsCount || !currentIndex) return 0;
    return Math.round((currentIndex / totalRitualsCount) * 100);
  }, [totalRitualsCount, currentIndex]);

  /* 🧘 Encouragement text */
  const rounded10 = Math.floor(progressPercent / 10) * 10;
  const sandhyaLabel = getSandhyaLabel(new Date());

  const encouragementMessage =
    progressPercent === 100
      ? sandhyaLabel
        ? `${sandhyaLabel}  సంధ్యావందనం సంపూర్ణం.`
        : ' సంధ్యావందనం సంపూర్ణం.'
      : BASE_ENCOURAGEMENT_MAP[rounded10] || '';

  /* 🔔 + 🗣️ Always play at 100% */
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
              aria-label="మునుపటి మంత్రం"
              className="p-2 rounded-full bg-indigo-700 text-white hover:bg-indigo-800"
            >
              <ArrowLeft size={20} />
            </Link>
          ) : <span />}

          <div className="text-center" aria-live="polite">
            <div className="text-sm sm:text-base font-semibold text-indigo-700 dark:text-indigo-300">
              {progressPercent}% పూర్తైంది
            </div>
            {encouragementMessage && (
              <div className="mt-1 text-xs sm:text-sm text-gray-600 dark:text-gray-400">
                {encouragementMessage}
              </div>
            )}
          </div>

          {nextSlug ? (
            <Link
              href={`/ritualsMantras/${nextSlug}`}
              aria-label="తదుపరి మంత్రం"
              className="p-2 rounded-full bg-indigo-700 text-white hover:bg-indigo-800"
            >
              <ArrowRight size={20} />
            </Link>
          ) : <span />}
        </div>
      )}

      {/* 🖼 Image */}
      {ritual.imageUrl && (
        <div className="flex justify-center mb-6">
          <div className="relative w-full max-w-md h-64">
            <Image
              src={ritual.imageUrl}
              alt={ritual.title}
              fill
              className="object-contain rounded-lg shadow-lg"
              priority
            />
          </div>
        </div>
      )}

      {/* 🕉 Title */}
      <div className="flex items-center justify-center gap-3 mb-4">
        <FaPrayingHands className="text-blue-600 w-8 h-8" />
        <h1 className="text-4xl font-extrabold text-center text-blue-900 dark:text-white">
          {ritual.title}
        </h1>
        <FaBookmark className="text-yellow-500 w-6 h-6" />
      </div>

      {ritual.description && (
        <p className="text-center text-gray-600 dark:text-gray-400 mb-8">
          {ritual.description}
        </p>
      )}

      {/* 📖 Preliminary Verses (TS-safe) */}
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
                <div
                  key={i}
                  className="p-3 border rounded bg-white dark:bg-gray-800"
                >
                  <div className="flex gap-2 font-serif text-lg">
                    <Music className="text-green-500 mt-1" />
                    {typeof v.verse === 'string' ? (
                      <span style={sharedFontStyle}>{v.verse}</span>
                    ) : (
                      <MantraRenderer content={v.verse} />
                    )}
                  </div>
                </div>
              ))}
            </div>
          </>
        )}

      {/* 🪔 Instructions (TS-safe) */}
      {Array.isArray(ritual.instructions) &&
        ritual.instructions.length > 0 && (
          <div className="mt-10 space-y-6">
            {ritual.instructions.map((inst, i) => (
              <div
                key={i}
                className="border rounded-lg p-5 bg-white dark:bg-gray-900"
              >
                <div className="flex gap-2 mb-2">
                  <CheckCircle className="text-indigo-600 mt-1" />
                  {typeof inst.mantra === 'string' ? (
                    <p className="font-serif italic">{inst.mantra}</p>
                  ) : (
                    <MantraRenderer content={inst.mantra} />
                  )}
                </div>

                {inst.action && (
                  <p className="font-semibold text-indigo-700">
                    {inst.action}
                  </p>
                )}

                {inst.explanation && (
                  <p className="text-gray-700 dark:text-gray-300">
                    {inst.explanation}
                  </p>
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
            className="p-3 rounded-full bg-indigo-700 text-white"
          >
            <ArrowLeft size={22} />
          </Link>
        ) : <span />}

        {nextSlug ? (
          <Link
            href={`/ritualsMantras/${nextSlug}`}
            className="p-3 rounded-full bg-indigo-700 text-white"
          >
            <ArrowRight size={22} />
          </Link>
        ) : <span />}
      </div>
    </div>
  );
};
