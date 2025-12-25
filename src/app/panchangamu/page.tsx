"use client";

import { useEffect, useState } from "react";
import { usePanchang } from "@/components/usePanchang";
import PanchangList from "@/components/PanchangList";

export default function PanchangamuPage() {
  /* ---------------- Mount Guard ---------------- */
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  /* ---------------- Date State ---------------- */
  const [selectedDate, setSelectedDate] = useState(new Date());

  const { panchangData, loading, error, refetch } =
    usePanchang(selectedDate);

  /* ---------------- SSR-SAFE RENDER ---------------- */
  if (!mounted) {
    // MUST match server render exactly
    return (
      <main className="p-6 min-h-screen bg-gradient-to-b from-yellow-100 via-yellow-50 to-yellow-100 flex flex-col items-center">
        <section className="max-w-4xl w-full bg-white bg-opacity-90 backdrop-blur-sm rounded-lg shadow-lg p-8">
          <h1 className="text-4xl font-extrabold mb-8 text-center bg-gradient-to-r from-amber-600 to-orange-600 bg-clip-text text-transparent">
            📅 పంచాంగము
          </h1>

          <div className="flex flex-col items-center justify-center py-16">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-amber-600 mb-4" />
            <p className="text-yellow-700 font-semibold text-lg">
              పంచాంగం సిద్ధమవుతోంది...
            </p>
          </div>
        </section>
      </main>
    );
  }

  /* ---------------- CLIENT RENDER ---------------- */
  return (
    <main className="p-6 min-h-screen bg-gradient-to-b from-yellow-100 via-yellow-50 to-yellow-100 flex flex-col items-center">
      <section className="max-w-4xl w-full bg-white bg-opacity-90 backdrop-blur-sm rounded-lg shadow-lg p-8">
        {/* Static Title (hydration safe) */}
        <h1 className="text-4xl font-extrabold mb-8 text-center bg-gradient-to-r from-amber-600 to-orange-600 bg-clip-text text-transparent">
          📅 పంచాంగము
        </h1>

        {/* Loading */}
        {loading && (
          <div className="flex flex-col items-center justify-center py-16">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-amber-600 mb-4" />
            <p className="text-yellow-700 font-semibold text-lg">
              పంచాంగం లెక్కించబడుతోంది...
            </p>
          </div>
        )}

        {/* Error */}
        {error && (
          <div className="bg-red-50 border-2 border-red-200 text-red-800 px-6 py-4 rounded-xl shadow-md text-center max-w-2xl mx-auto mb-6">
            <div className="text-xl font-bold mb-2">
              ❌ పంచాంగం లోడ్ కాలేదు
            </div>
            <p className="mb-4">{error}</p>
            <button
              onClick={refetch}
              className="bg-red-600 text-white px-6 py-2 rounded-full font-semibold hover:bg-red-700 transition-all shadow-md"
            >
              🔄 మళ్లీ ట్రై చేయండి
            </button>
          </div>
        )}

        {/* Panchang */}
        {!loading && !error && panchangData && (
          <PanchangList
            panchangData={panchangData}
            onDateChange={setSelectedDate}
            loading={loading}
            error={error}
            currentDate={selectedDate}
          />
        )}
      </section>
    </main>
  );
}
