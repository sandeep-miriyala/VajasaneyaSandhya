'use client';

import React from 'react';
import { RitualData } from '@/data/ritualsMantras';
import Image from 'next/image';
import Link from 'next/link';
import { ArrowLeft, ArrowRight, Music, BookOpen, CheckCircle } from 'lucide-react';
import { FaPrayingHands, FaBookmark } from 'react-icons/fa';
import MantraRenderer from '@/components/MantraRenderer';

interface RitualClientContentProps {
  ritual: RitualData;
  prevSlug: string | null;
  nextSlug: string | null;
}

export const RitualClientContent = ({ ritual, prevSlug, nextSlug }: RitualClientContentProps) => {
  return (
    <div className="max-w-4xl mx-auto p-4">
      {/* Ritual Image */}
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

      {/* Title and Description */}
      <div className="flex items-center justify-center gap-3 mb-4">
        <FaPrayingHands className="text-blue-600 w-8 h-8" />
        <h1 className="text-4xl font-bold text-center text-blue-900 dark:text-white">{ritual.title}</h1>
        <FaBookmark className="text-yellow-500 w-6 h-6" />
      </div>
      {ritual.description && (
        <p className="text-center text-gray-600 dark:text-gray-400 mb-8">{ritual.description}</p>
      )}

      {/* Preliminary Verses */}
      {Array.isArray(ritual.preliminaryVerses) && ritual.preliminaryVerses.length > 0 && (
        <>
          <div className="flex items-center justify-center gap-2 mb-2">
            <BookOpen className="text-blue-700 w-7 h-7" />
            <h2 className="text-2xl font-bold text-blue-800 dark:text-blue-300 text-center border-b pb-2">
              Preliminary Verses
            </h2>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-gray-800 dark:text-gray-200">
            {ritual.preliminaryVerses.map((verse, index) => (
              <div key={index} className="p-2">
                {verse.verse && (
                  <p className="mb-1 flex items-center gap-2">
                    <Music className="text-green-500 w-5 h-5" />
                    {typeof verse.verse === 'string' ? (
                      verse.verse
                    ) : (
                      <MantraRenderer content={verse.verse} />
                    )}
                  </p>
                )}
                {verse.recitation && (
                  <p className="italic text-gray-600 dark:text-gray-400">{verse.recitation}</p>
                )}
              </div>
            ))}
          </div>
        </>
      )}

      {/* Instructions */}
      {Array.isArray(ritual.instructions) && ritual.instructions.length > 0 && (
        <div className="space-y-4 mt-10">
          {ritual.instructions.map((instruction, index) => (
            <div key={index} className="border rounded-lg p-4 shadow-sm bg-white dark:bg-gray-900">
              <div className="flex items-center justify-between flex-wrap md:flex-nowrap gap-2 mb-1">
                <CheckCircle className="text-indigo-700 w-5 h-5" />
                {instruction.mantra ? (
                  typeof instruction.mantra === 'string' ? (
                    <p className="text-lg italic text-gray-800 dark:text-gray-200 flex-1">
                      {instruction.mantra}
                    </p>
                  ) : (
                    <MantraRenderer content={instruction.mantra} />
                  )
                ) : (
                  <p className="text-sm italic text-gray-500 dark:text-gray-400">Mantra unavailable</p>
                )}
              </div>
              {instruction.action && (
                <p className="text-base font-semibold text-blue-800 dark:text-blue-300 mt-1">
                  {instruction.action}
                </p>
              )}
              {instruction.explanation && (
                <p className="text-sm text-gray-600 dark:text-gray-400 mt-1">{instruction.explanation}</p>
              )}
            </div>
          ))}
        </div>
      )}

      {/* Navigation Buttons */}
      <div className="flex justify-between mt-8 mb-4">
        {prevSlug ? (
          <Link
            href={`/ritualsMantras/${prevSlug}`}
            className="flex items-center gap-1 bg-blue-500 text-white px-4 py-2 rounded-lg font-medium hover:bg-blue-600 transition"
          >
            <ArrowLeft className="w-4 h-4" />
            
          </Link>
        ) : (
          <div />
        )}
        {nextSlug ? (
          <Link
            href={`/ritualsMantras/${nextSlug}`}
            className="flex items-center gap-1 bg-blue-500 text-white px-4 py-2 rounded-lg font-medium hover:bg-blue-600 transition"
          >
            <ArrowRight className="w-4 h-4" />
          </Link>
        ) : (
          <div />
        )}
      </div>
    </div>
  );
};
