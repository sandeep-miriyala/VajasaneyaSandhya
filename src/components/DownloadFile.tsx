'use client';
import { useQueryClient } from "@tanstack/react-query";
import { libraryManifestQuery } from "@/lib/query/queries";

// DownloadFile.tsx (books)
//
// Added IndexedDB caching (bookCache.ts) -- this component previously
// had NO caching at all, hitting /api/books on every single visit.
// Same pattern as wallpapers/videos, same 2-day TTL, for one
// consistent strategy across the whole digital library.

import React, { useEffect, useState } from 'react';
import { getCachedBooks, setCachedBooks } from './libraryCache';

type FileItem = {
  name: string;
};

export default function DownloadFile() {
  const queryClient = useQueryClient();
  const [books, setBooks] = useState<FileItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [fromCache, setFromCache] = useState(false);

  useEffect(() => {
    let cancelled = false;

    async function load() {
      const cached = await getCachedBooks();
      if (cached && !cancelled) {
        setBooks(cached.map((name: string) => ({ name })));
        setFromCache(true);
        setLoading(false);
        return;
      }

      try {
        // FIXED — same outputFileTracingExcludes issue as videos and
        // the manifest: fetch('/api/books') was a serverless function
        // whose fs.readdirSync() always found the books folder empty,
        // since that folder is deliberately excluded from function
        // bundles. Now reads the static build-time manifest instead.
        // TanStack Query cache (ఒకే manifest అన్ని components కి)
        const manifestData = (await queryClient.fetchQuery(libraryManifestQuery())) as Record<string, string[]>;
        const data: string[] = manifestData.books || [];
        if (!cancelled) {
          setBooks(data.map((name: string) => ({ name })));
          setFromCache(false);
        }
        await setCachedBooks(data);
      } catch {
        // keep existing behavior -- fail silently, just stop loading
      } finally {
        if (!cancelled) setLoading(false);
      }
    }

    load();
    return () => {
      cancelled = true;
    };
  }, []);

  return (
    <section className="max-w-xl mx-auto p-6 bg-white rounded-xl shadow-md border">
      <h2 className="text-2xl font-bold text-center text-indigo-700 mb-4">
        📘 గ్రంథాల డౌన్లోడ్లు
      </h2>

      <p style={{ textAlign: 'center', fontSize: '.72rem', color: '#888', margin: '0 0 1rem' }}>
        {fromCache ? 'స్థానిక కాష్ నుండి లోడ్ అయ్యింది' : 'సర్వర్ నుండి తాజాగా లోడ్ అయ్యింది'}
      </p>

      {loading ? (
        <p className="text-center text-gray-600">లోడ్ అవుతోంది…</p>
      ) : (
        <ul className="space-y-3">
          {books.map((book, index) => (
            <li key={index}>
              <a
                href={encodeURI(`/books/${book.name}`)}
                download
                className="
                  flex items-center justify-between
                  px-4 py-3 rounded-lg border border-gray-300
                  bg-gray-50 hover:bg-indigo-50
                  focus-visible:ring-2 focus-visible:ring-indigo-600
                "
              >
                <span className="font-medium text-gray-900">
                  {book.name.replace('.pdf', '')}
                </span>
                <span className="text-indigo-700 font-semibold">
                  ⬇️ డౌన్లోడ్
                </span>
              </a>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}