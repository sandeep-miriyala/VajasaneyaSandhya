"use client";

import { usePanchang } from '@/components/usePanchang';
import PanchangList from '@/components/PanchangList';

export default function PanchangamuPage() {
  const { panchangData, loading, error } = usePanchang();

  return (
    <main className="p-4 min-h-screen bg-yellow-50 flex flex-col items-center">
      {loading && <p>Loading Panchang data...</p>}
      {error && <p className="text-red-600">Error: {error}</p>}
      {!loading && !error && <PanchangList panchangData={panchangData} />}
    </main>
  );
}
