"use client";

import { usePanchang } from '@/components/usePanchang';
import PanchangList from '@/components/PanchangList';

export default function PanchangamuPage() {
  const { panchangData, loading, error } = usePanchang();

  return (
    <main className="p-6 min-h-screen bg-gradient-to-b from-yellow-100 via-yellow-50 to-yellow-100 flex flex-col items-center">
      <section className="max-w-4xl w-full bg-white bg-opacity-90 backdrop-blur-sm rounded-lg shadow-lg p-8">
        <h1 className="text-4xl font-extrabold text-yellow-900 mb-8 select-none text-center">
          ఈరోజు పంచాంగము
        </h1>

        {loading && (
          <p className="text-yellow-700 font-semibold animate-pulse text-center text-lg">
            పంచాంగం డేటా లోడ్ అవుతుంది...
          </p>
        )}

        {error && (
          <p className="text-red-700 font-semibold bg-red-100 p-4 rounded shadow-md text-center max-w-md mx-auto">
            తప్పు జరిగింది: {error}
          </p>
        )}

        {!loading && !error && (
          <div className="w-full">
            <PanchangList panchangData={panchangData} />
          </div>
        )}
      </section>

    </main>
  );
}
