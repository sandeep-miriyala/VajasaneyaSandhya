'use client';

import { RitualData } from '@/data/rituals';
import Image from 'next/image';
import Link from 'next/link';
import { ArrowLeftIcon as ArrowLeft, ArrowRightIcon as ArrowRight } from "@yuktishaalaa/yuktai/icons";

interface RitualClientContentProps {
  ritual: RitualData;
  prevSlug: string | null;
  nextSlug: string | null;
}

export const RitualClientContent = ({ ritual, prevSlug, nextSlug }: RitualClientContentProps) => {
  return (
    <div className="max-w-4xl mx-auto p-4">
      {/* ✅ Optimized Image */}
      {ritual.imageUrl && (
        <div className="flex justify-center mb-6">
          <div className="relative w-full max-w-md h-64">
            <Image
              src={ritual.imageUrl}
              alt={ritual.title}
              fill
              className="object-contain rounded-lg shadow-lg"
              sizes="(max-width: 768px) 100vw, 50vw"
            />
          </div>
        </div>
      )}

      {/* Title & Description */}
      <h1 className="text-4xl font-bold text-center text-blue-900 dark:text-white mb-4">
        {ritual.title}
      </h1>
      <p className="text-center text-gray-600 dark:text-gray-400 mb-8">
        {ritual.description}
      </p>

      {/* ✅ Preliminary Verses */}
      {Array.isArray(ritual.preliminaryVerses) && ritual.preliminaryVerses.length > 0 && (
        <>
          <h2 className="text-2xl font-bold text-blue-800 dark:text-blue-300 text-center border-b pb-2 mb-4">
            {ritual.title}
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-gray-800 dark:text-gray-200">
            {ritual.preliminaryVerses.map((verse, index) => (
              <div key={index} className="p-2">
                {verse.verse && (
                  <p
                    dangerouslySetInnerHTML={{ __html: verse.verse }}
                    className="mb-1"
                  />
                )}
                {verse.recitation && (
                  <p className="italic text-gray-600 dark:text-gray-400">
                    {verse.recitation}
                  </p>
                )}
              </div>
            ))}
          </div>
        </>
      )}

      {/* Instructions */}
      <div className="space-y-4 mt-10">
        {ritual.instructions.map((instruction, index) => (
          <div
            key={index}
            className="border rounded-lg p-4 shadow-sm bg-white dark:bg-gray-900"
          >
            <div className="flex items-center justify-between flex-wrap md:flex-nowrap gap-2 mb-1">
              {instruction.mantra && (
                <p className="text-lg italic text-gray-800 dark:text-gray-200 flex-1">
                  {instruction.mantra}
                </p>
              )}
              {/* {instruction.audioUrl ? (
                <audio
                  controls
                  src={instruction.audioUrl}
                  className="h-6 w-32 min-w-[8rem]"
                />
              ) : (
                <p className="text-sm text-gray-500 dark:text-gray-400">
                  No audio
                </p>
              )} */}
            </div>
            {instruction.action && (
              <p className="text-base font-semibold text-blue-800 dark:text-blue-300 mt-1">
                {instruction.action}
              </p>
            )}
          </div>
        ))}
      </div>

      {/* Next/Previous Buttons */}
      <div className="flex justify-between mt-8 mb-4">
        {prevSlug ? (
          <Link href={`/rituals/${prevSlug}`} className="flex items-center gap-1 bg-blue-500 text-white px-4 py-2 rounded-lg font-medium hover:bg-blue-600 transition">
            <ArrowLeft className="w-4 h-4" />
          {/*   <span>వెనుక</span> */}
          </Link>
        ) : (
          <div></div>
        )}
        {nextSlug ? (
          <Link href={`/rituals/${nextSlug}`} className="flex items-center gap-1 bg-blue-500 text-white px-4 py-2 rounded-lg font-medium hover:bg-blue-600 transition">
          {/*   <span>తరువాత</span> */}
            <ArrowRight className="w-4 h-4" />
          </Link>
        ) : (
          <div></div>
        )}
      </div>
    </div>
  );
};