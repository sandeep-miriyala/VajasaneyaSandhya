'use client';

import React, { useEffect, useMemo } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import {
  ArrowLeft,
  ArrowRight,
  Music,
  BookOpen
} from 'lucide-react';
import { FaPrayingHands, FaBookmark } from 'react-icons/fa';
import MantraRenderer from '@/components/MantraRenderer';
import { Typography } from '@mui/material';
import ShowHideSection from '@/components/ShowHideSection';
import { RitualData } from '@/data//veda/shuklayajurveda';



interface MantraClientContentProps {
  ritual: RitualData;
  prevSlug: string | null;
  nextSlug: string | null;
  totalRitualsCount?: number;
  currentIndex?: number;
}

export const GenralMantraClientContent = ({
  ritual,
  prevSlug,
  nextSlug,
  totalRitualsCount,
  currentIndex,
}: MantraClientContentProps) => {

 

  const GLOBAL_TEST_IMAGE = "/icons/logo.jpg";

  return (
    <div className="max-w-4xl mx-auto p-4">

      {/* 🔝 TOP NAV */}
      {totalRitualsCount && currentIndex && (
        <div className="mb-6 flex items-center justify-between">

          {prevSlug ? (
            <Link
              href={`/mantra-library/${prevSlug}`}
              className="p-2 rounded-full bg-indigo-700 text-white"
            >
              <ArrowLeft size={20} />
            </Link>
          ) : <span />}

       

          {nextSlug ? (
            <Link
              href={`/mantra-library/${nextSlug}`}
              className="p-2 rounded-full bg-indigo-700 text-white"
            >
              <ArrowRight size={20} />
            </Link>
          ) : <span />}
        </div>
      )}

      {/* 🖼️ Image */}
      <ShowHideSection
        id="mantra-image"
        closedLabel="🖼️ Show Image"
        openLabel="🖼️ Hide Image"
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

      {/* 📿 Title */}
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

      {/* 📖 Preliminary Content */}
      {Array.isArray(ritual.preliminaryVerses) &&
        ritual.preliminaryVerses.length > 0 && (
          <>
            <div className="flex justify-center gap-2 mb-4">
              <BookOpen className="text-blue-700" />
              <h2 className="text-2xl font-semibold text-blue-800">
                Introduction
              </h2>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {ritual.preliminaryVerses.map((v, i) => (
                <div key={i} className="p-3 border rounded">
                  <div className="flex gap-2 font-serif text-lg">
                    <Music className="text-green-500 mt-1" />
                    {typeof v.verse === 'string'
                      ? <span>{v.verse}</span>
                      : <MantraRenderer content={v.verse} />}
                  </div>
                </div>
              ))}
            </div>
          </>
        )}

      {/* 📜 Main Content */}
      {Array.isArray(ritual.instructions) &&
        ritual.instructions.length > 0 && (
          <div className="mt-10 space-y-6">
            {ritual.instructions.map((inst, i) => (
              <div key={i} className="border rounded-lg p-5">
                <div className="flex flex-col gap-2 mb-2">

                  {inst.audioUrl && (
                    <Typography
                      variant="body2"
                      sx={{ color: '#2E7D32', fontWeight: 500 }}
                    >
                      🔊 Listen to pronunciation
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
                  <p className="font-semibold text-indigo-700">
                    {inst.action}
                  </p>
                )}

                {inst.explanation && (
                  <p className="text-gray-700">
                    {inst.explanation}
                  </p>
                )}
              </div>
            ))}
          </div>
        )}

      {/* 🔽 Bottom Nav */}
      <div className="mt-12 flex justify-between">
        {prevSlug ? (
          <Link
            href={`/mantra-library/${prevSlug}`}
            className="p-3 rounded-full bg-indigo-700 text-white"
          >
            <ArrowLeft size={22} />
          </Link>
        ) : <span />}

        {nextSlug ? (
          <Link
            href={`/mantra-library/${nextSlug}`}
            className="p-3 rounded-full bg-indigo-700 text-white"
          >
            <ArrowRight size={22} />
          </Link>
        ) : <span />}
      </div>
    </div>
  );
};
