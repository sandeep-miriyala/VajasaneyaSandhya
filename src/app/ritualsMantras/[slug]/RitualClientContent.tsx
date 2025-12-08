'use client';

import React, { useState } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { ArrowLeft, ArrowRight, Music, BookOpen, CheckCircle } from 'lucide-react';
import { FaPrayingHands, FaBookmark } from 'react-icons/fa';
import { RitualData } from '@/data/ritualsMantras';
import MantraRenderer from '@/components/MantraRenderer';
import FontControlsTelugu from "@/components/FontSelection";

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
  nextRitualPreview,
}: RitualClientContentProps) => {

  // ⭐ GLOBAL FONT STATE
  const [fontFamily, setFontFamily] = useState("'Mandali', sans-serif");
  const [fontSize, setFontSize] = useState(2);

  const sharedFontStyle = {
    fontFamily,
    fontSize: `${fontSize}rem`,
  };

  return (
    <div className="max-w-4xl mx-auto p-4">

      {/* ⭐ TELUGU FONT CONTROLS AT TOP */}
      <div className="mb-6 bg-white dark:bg-gray-900 p-3 rounded-lg shadow">
        <FontControlsTelugu
          fontFamily={fontFamily}
          setFontFamily={setFontFamily}
          fontSize={fontSize}
          setFontSize={setFontSize}
        />
      </div>

      {/* Ritual image */}
      {ritual.imageUrl && (
        <div className="flex justify-center mb-6">
          <div className="relative w-full max-w-md h-64">
            <Image
              src={ritual.imageUrl}
              alt={ritual.title}
              fill
              className="object-contain rounded-lg shadow-lg transition-transform hover:scale-105"
              sizes="(max-width: 768px) 100vw, 50vw"
              priority
            />
          </div>
        </div>
      )}

      {/* Title */}
      <div className="flex items-center justify-center gap-3 mb-4">
        <FaPrayingHands className="text-blue-600 w-8 h-8" />
        <h1 className="text-4xl font-extrabold text-center text-blue-900 dark:text-white">
          {ritual.title}
        </h1>
        <FaBookmark className="text-yellow-500 w-6 h-6" />
      </div>

      {ritual.description && (
        <p className="text-center text-gray-600 dark:text-gray-400 max-w-3xl mx-auto mb-8">
          {ritual.description}
        </p>
      )}

      {/* Progress indicator */}
      {totalRitualsCount && currentIndex && (
        <p className="text-center text-sm text-gray-500 mb-6 dark:text-gray-400">
          అభ్యాసం {currentIndex} / {totalRitualsCount}
        </p>
      )}

      {/* ⭐ Preliminary Verses */}
      {Array.isArray(ritual.preliminaryVerses) && ritual.preliminaryVerses.length > 0 && (
        <>
          <div className="flex items-center justify-center gap-2 mb-4">
            <BookOpen className="text-blue-700" size={28} />
            <h2 className="text-2xl font-semibold text-blue-800 dark:text-blue-300 border-b pb-2">
              Preliminary Verses
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 px-4">
            {ritual.preliminaryVerses.map((verse, i) => (
              <div key={i} className="p-3 border rounded-md shadow-sm bg-white dark:bg-gray-800">
                
                {/* Apply global Telugu font */}
                {verse.verse && (
                  <div className="mb-2 flex items-center gap-2 text-lg font-serif">
                    <Music className="text-green-500" />

                    {typeof verse.verse === "string" ? (
                      <span style={sharedFontStyle}>{verse.verse}</span>
                    ) : (
                      <MantraRenderer
                        content={verse.verse}
                        styleOverride={sharedFontStyle}
                      />
                    )}
                  </div>
                )}

                {verse.recitation && (
                  <p className="italic text-gray-600 dark:text-gray-400 text-sm">
                    {verse.recitation}
                  </p>
                )}
              </div>
            ))}
          </div>
        </>
      )}

      {/* ⭐ Instructions */}
      {Array.isArray(ritual.instructions) && ritual.instructions.length > 0 && (
        <div className="mt-10 space-y-6">
          {ritual.instructions.map((inst, i) => (
            <div key={i} className="border rounded-lg p-5 bg-white dark:bg-gray-900 shadow-md">

              <div className="flex items-center gap-2 mb-3">
                <CheckCircle className="text-indigo-600 dark:text-indigo-400" />

                {inst.mantra ? (
                  typeof inst.mantra === "string" ? (
                    <p style={sharedFontStyle} className="text-xl font-serif italic">
                      {inst.mantra}
                    </p>
                  ) : (
                    <MantraRenderer
                      content={inst.mantra}
                      styleOverride={sharedFontStyle}
                    />
                  )
                ) : (
                  <p className="italic text-gray-500 dark:text-gray-400">
                    Mantra unavailable
                  </p>
                )}
              </div>

              {inst.action && (
                <p className="text-lg font-semibold text-indigo-700 dark:text-indigo-300">
                  {inst.action}
                </p>
              )}

              {inst.explanation && (
                <p className="mt-2 text-gray-700 dark:text-gray-300">
                  {inst.explanation}
                </p>
              )}
            </div>
          ))}
        </div>
      )}

      {/* Next Ritual Suggestion */}
      {nextRitualPreview && (
        <div className="mt-12 p-5 shadow-lg border rounded-lg hover:shadow-xl transition cursor-pointer">
          <Link href={`/ritualsMantras/${nextSlug}`}>
            <div className="flex items-center gap-4">
              {nextRitualPreview.imageUrl ? (
                <Image
                  src={nextRitualPreview.imageUrl}
                  alt={nextRitualPreview.title}
                  width={120}
                  height={80}
                  className="rounded-md object-cover"
                />
              ) : (
                <div className="w-32 h-20 bg-gray-200 dark:bg-gray-700 rounded-md" />
              )}

              <div>
                <h3 className="text-xl font-bold text-indigo-700 dark:text-indigo-300 mb-1">
                  Next: {nextRitualPreview.title}
                </h3>

                {nextRitualPreview.description && (
                  <p className="text-gray-600 dark:text-gray-400 line-clamp-3">
                    {nextRitualPreview.description}
                  </p>
                )}
              </div>

              <ArrowRight className="ml-auto text-indigo-600 dark:text-indigo-400" size={32} />

            </div>
          </Link>
        </div>
      )}

      {/* Navigation Buttons */}
      <div className="mt-10 flex justify-between">

        {prevSlug ? (
          <Link
            href={`/ritualsMantras/${prevSlug}`}
            className="inline-flex items-center gap-2 px-5 py-3 text-white bg-indigo-700 rounded-lg hover:bg-indigo-800"
          >
            <ArrowLeft />
          </Link>
        ) : <span />}

        {nextSlug ? (
          <Link
            href={`/ritualsMantras/${nextSlug}`}
            className="inline-flex items-center gap-2 px-5 py-3 text-white bg-indigo-700 rounded-lg hover:bg-indigo-800"
          >
            <ArrowRight />
          </Link>
        ) : <span />}

      </div>
    </div>
  );
};
