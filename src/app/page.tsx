'use client';

import { useState, useCallback, useEffect } from 'react';
import TabsSection from '@/components/TabsSection';
import { Typography } from '@mui/material';
import WbSunnyOutlinedIcon from '@mui/icons-material/WbSunnyOutlined';
import PanchangaCalendar from "@/components/PanchangaCard";

type LocationData = {
  lat: number;
  lng: number;
  city?: string;
};

const LOCATION_KEY = "vsv_location";

const ls = {
  get: (k: string, fb: unknown = null) => {
    try { const v = localStorage.getItem(k); return v ? JSON.parse(v) : fb; } catch { return fb; }
  },
  set: (k: string, v: unknown) => {
    try { localStorage.setItem(k, JSON.stringify(v)); } catch {}
  },
};

export default function HomePage() {
  const [location, setLocation] = useState<LocationData | null>(null);
  const [locLoading, setLocLoading] = useState(false);

  // Hydrate from localStorage after mount (avoids SSR mismatch)
  useEffect(() => {
    const saved = ls.get(LOCATION_KEY) as LocationData | null;
    if (saved) setLocation(saved);
  }, []);

  const handleLocate = useCallback(() => {
    if (!navigator.geolocation) return;
    setLocLoading(true);
    navigator.geolocation.getCurrentPosition(
      async (pos) => {
        const loc: LocationData = {
          lat: pos.coords.latitude,
          lng: pos.coords.longitude,
        };
        try {
          const r = await fetch(
            `https://nominatim.openstreetmap.org/reverse?lat=${loc.lat}&lon=${loc.lng}&format=json`
          );
          const d = await r.json();
          loc.city = d.address?.city || d.address?.town || d.address?.village || "";
        } catch {}
        setLocation(loc);
        ls.set(LOCATION_KEY, loc);
        setLocLoading(false);
      },
      () => setLocLoading(false)
    );
  }, []);

  return (
    <main
      role="main"
      aria-labelledby="page-title"
      className="max-w-3xl mx-auto mt-10 px-4 pb-16"
      data-testid="home-aarambham-hero"
    >
      {/* ── Header ── */}
      <header className="text-center mb-8">
        <Typography
          id="page-title"
          component="h1"
          variant="h4"
          className="flex items-center justify-center gap-2"
        >
          <WbSunnyOutlinedIcon aria-hidden="true" fontSize="large" />
          వాజసనేయీ సంధ్యావందనం
        </Typography>
        <Typography component="p" variant="body1" className="mt-2 text-gray-600">
          సంధ్యావందనం చేయండి — చేయించండి — ఉపదేశించండి.
        </Typography>

        {/* ── Location Button ── */}
        <div className="mt-3 flex items-center justify-center gap-2 flex-wrap">
          <button
            onClick={handleLocate}
            disabled={locLoading}
            className="inline-flex items-center gap-1.5 rounded-full bg-amber-50 border border-amber-300 px-4 py-1.5 text-sm font-semibold text-amber-800 hover:bg-amber-100 transition disabled:opacity-50"
          >
            {locLoading ? "⏳ వస్తున్నాం..." : "📍 నా స్థానం"}
          </button>
          {location && (
            <span className="text-sm text-gray-500">
              📌 {location.city
                ? location.city
                : `${location.lat.toFixed(2)}°, ${location.lng.toFixed(2)}°`}
            </span>
          )}
        </div>
      </header>

      {/* ── Panchanga Calendar ── */}
      <div className="mb-8">
        <PanchangaCalendar location={location} />
      </div>

      {/* ── Divider ── */}
      <div className="flex items-center gap-3 mb-8">
        <div className="flex-1 h-px bg-gradient-to-r from-transparent via-amber-300 to-transparent" />
        <span className="text-amber-500 text-lg">🌅</span>
        <div className="flex-1 h-px bg-gradient-to-r from-transparent via-amber-300 to-transparent" />
      </div>

      {/* ── Sandhyavandanam Steps ── */}
      <section aria-label="Sandhyavandanam steps" role="region">
        <TabsSection />
      </section>
    </main>
  );
}