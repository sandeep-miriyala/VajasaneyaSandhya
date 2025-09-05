"use client";

import { usePanchang } from '@/components/usePanchang';
import PanchangList from '@/components/PanchangList';
export default function PanchangamuPage() {
  const { panchangData, loading, error } = usePanchang();

  return (
   <main className="p-6 min-h-screen bg-yellow-50 flex flex-col items-center">
  <h2 className="text-3xl font-bold text-yellow-900 mb-6 select-none">
    ఈరోజు పంచాంగము
  </h2>

  {loading && (
    <p className="text-yellow-700 font-medium animate-pulse">
      పంచాంగం డేటా లోడ్ అవుతోంది...
    </p>
  )}

  {error && (
    <p className="text-red-600 font-semibold bg-red-100 p-3 rounded shadow-md max-w-md text-center">
      Error: {error}
    </p>
  )}

  {!loading && !error && (
    <div className="w-full max-w-3xl px-4">
      <PanchangList panchangData={panchangData} />
    </div>
  )}
</main>

  );
}
