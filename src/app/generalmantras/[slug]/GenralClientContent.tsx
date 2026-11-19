'use client';

import React, { useRef } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { ArrowLeftIcon as ArrowLeft, ArrowRightIcon as ArrowRight } from "@yuktishaalaa/yuktai/icons";
import { BookmarkIcon as FaBookmark } from "@yuktishaalaa/yuktai/icons";
import { NamaskarIcon as FaPrayingHands } from "@yuktishaalaa/yuktai/icons";
import MantraRenderer from '@/components/MantraRenderer';
import { Typography } from '@yuktishaalaa/yuktai/ui';
import ShowHideSection from '@/components/ShowHideSection';
import { RitualData } from '@/data/veda/shuklayajurveda';
import PageActionsBar from '@/components/PageActionsBar';
import NamavaliGrids from '@/components/NamavaliGrids';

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
  const contentRef = useRef<HTMLDivElement>(null);

  return (
    <div className="max-w-4xl mx-auto p-4">

      {/* 🔝 TOP NAV */}
      {totalRitualsCount && currentIndex && (
        <div className="mb-6 flex items-center justify-between">

          {prevSlug ? (
            <Link
              href={`/generalmantras/${prevSlug}`}
              aria-label="మునుపటి మంత్రం"
              className="p-2 rounded-full bg-indigo-700 text-white"
            >
              <ArrowLeft size={20} />
            </Link>
          ) : <span />}

          <div className="text-sm text-gray-600">
            {currentIndex} / {totalRitualsCount}
          </div>

          {nextSlug ? (
            <Link
              href={`/generalmantras/${nextSlug}`}
              aria-label="తదుపరి మంత్రం"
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

      {/* 📄 PDF + Share */}
      <PageActionsBar
        containerRef={contentRef}
        title={ritual.title}
        textPdf={
          ritual.component === "yajnavalkya-namavali"
            ? () => import("@/lib/pdf/typstPdf").then((m) => m.yajnavalkyaNamavaliPdf())
            : undefined
        }
      />

      <div ref={contentRef}>
      <div data-pdf-block>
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
      </div>

      {/* 📿 నామావళి: YuktAI Grid */}
      {ritual.component === "yajnavalkya-namavali" && (
        <div data-pdf-block className="mt-6">
          <NamavaliGrids />
        </div>
      )}

      {/* 📜 Main Content */}
      {ritual.component !== "yajnavalkya-namavali" && Array.isArray(ritual.instructions) &&
        ritual.instructions.length > 0 && (
          <div className="mt-10 space-y-8">
            {ritual.instructions.map((inst, i) => (
              <div key={i} data-pdf-block className="border rounded-lg p-5">

                {/* ✅ SUBHEADING */}
                {inst.subheading && (
                  <h3 className="text-2xl font-semibold text-center mb-4 text-indigo-800">
                    {inst.subheading}
                  </h3>
                )}

                {/* 🔊 Audio */}
                {inst.audioUrl && (
                  <Typography
                    variant="body2"
                    sx={{ color: '#2E7D32', fontWeight: 500 }}
                  >
                    🔊 Listen to pronunciation
                  </Typography>
                )}

                {/* 📖 Mantra */}
                {typeof inst.mantra === 'string' ? (
                  <p className="font-serif italic whitespace-pre-line">
                    {inst.mantra}
                  </p>
                ) : (
                  <MantraRenderer
                    content={inst.mantra}
                    audioUrl={inst.audioUrl}
                    videoUrl={ritual.videoUrl}
                  />
                )}

                {/* 🪔 Action */}
                {inst.action && (
                  <p className="font-semibold text-indigo-700 mt-2">
                    {inst.action}
                  </p>
                )}

                {/* 📘 Explanation */}
                {inst.explanation && (
                  <p className="text-gray-700 mt-2">
                    {inst.explanation}
                  </p>
                )}

              </div>
            ))}
          </div>
        )}
      </div>

      {/* 🔽 Bottom Nav */}
      <div className="mt-12 flex justify-between">
        {prevSlug ? (
          <Link
            href={`/generalmantras/${prevSlug}`}
            aria-label="మునుపటి మంత్రం"
            className="p-3 rounded-full bg-indigo-700 text-white"
          >
            <ArrowLeft size={22} />
          </Link>
        ) : <span />}

        {nextSlug ? (
          <Link
            href={`/generalmantras/${nextSlug}`}
            aria-label="తదుపరి మంత్రం"
            className="p-3 rounded-full bg-indigo-700 text-white"
          >
            <ArrowRight size={22} />
          </Link>
        ) : <span />}
      </div>

    </div>
  );
};
