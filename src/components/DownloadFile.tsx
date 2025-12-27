'use client';

import React, { useEffect, useState } from 'react';

type FileItem = {
  name: string;
};

export default function DownloadFile() {
  const [books, setBooks] = useState<FileItem[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch('/api/books')
      .then(res => res.json())
      .then(data => {
        setBooks(data.map((name: string) => ({ name })));
        setLoading(false);
      })
      .catch(() => setLoading(false));
  }, []);

  return (
    <section className="max-w-xl mx-auto p-6 bg-white rounded-xl shadow-md border">
      <h2 className="text-2xl font-bold text-center text-indigo-700 mb-4">
        📘 గ్రంథాల డౌన్లోడ్లు
      </h2>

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

      <div className="mt-6 text-center text-sm text-gray-600">
        💡 అన్ని గ్రంథాలు `/books` ఫోల్డర్ నుంచి ఆటోమేటిక్‌గా లోడ్ అవుతాయి
      </div>
    </section>
  );
}
