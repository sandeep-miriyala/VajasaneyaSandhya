'use client';

// src/app/page.tsx

import TabsSection from '@/components/TabsSection';
import { Typography } from '@mui/material';
import WbSunnyOutlinedIcon from '@mui/icons-material/WbSunnyOutlined';
import PanchangaCard from "@/components/PanchangaCard";
import { useState, useCallback, useEffect } from "react";

// ── Storage helper ──────────────────────────
const ls = {
  get: (k: string, fb: any = null) => {
    try { const v = localStorage.getItem(k); return v ? JSON.parse(v) : fb; } catch { return fb; }
  },
  set: (k: string, v: any) => {
    try { localStorage.setItem(k, JSON.stringify(v)); } catch {}
  },
};

// ── Types ───────────────────────────────────
type Loc = { lat: number; lng: number; city?: string };

// ── Sunrise API ─────────────────────────────
async function fetchSunTimes(lat: number, lng: number) {
  const res  = await fetch(`https://api.sunrisesunset.io/json?lat=${lat}&lng=${lng}&formatted=0`);
  const data = await res.json();
  if (data.status !== "OK") throw new Error();
  return { sunrise: data.results.sunrise as string, sunset: data.results.sunset as string };
}

// ════════════════════════════════════════════
// PAGE
// ════════════════════════════════════════════
export default function HomePage() {
  const [location, setLocation] = useState<Loc | null>(null);
  const [srDate,   setSrDate]   = useState<Date | null>(null);
  const [ssDate,   setSsDate]   = useState<Date | null>(null);
  const [loading,  setLoading]  = useState(false);

  // Load saved location on mount
  useEffect(() => {
    const saved = ls.get("vsv_location") as Loc | null;
    if (saved) {
      setLocation(saved);
      fetchSunTimes(saved.lat, saved.lng)
        .then(st => { setSrDate(new Date(st.sunrise)); setSsDate(new Date(st.sunset)); })
        .catch(() => {});
    }
  }, []);

  // Get fresh location
  const handleLocate = useCallback(() => {
    if (!navigator.geolocation) return;
    setLoading(true);
    navigator.geolocation.getCurrentPosition(
      async (pos) => {
        const loc: Loc = { lat: pos.coords.latitude, lng: pos.coords.longitude };
        try {
          const r = await fetch(`https://nominatim.openstreetmap.org/reverse?lat=${loc.lat}&lon=${loc.lng}&format=json`);
          const d = await r.json();
          loc.city = d.address?.city || d.address?.town || d.address?.village || "";
        } catch {}
        try {
          const st = await fetchSunTimes(loc.lat, loc.lng);
          setSrDate(new Date(st.sunrise));
          setSsDate(new Date(st.sunset));
        } catch {}
        setLocation(loc);
        ls.set("vsv_location", loc);
        setLoading(false);
      },
      () => setLoading(false)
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
      </header>

      {/* ── Panchanga Card ── */}
      <div className="mb-8">
        <PanchangaCard
          variant="full"
          sunriseDate={srDate}
          sunsetDate={ssDate}
          hasLocation={!!location}
          onRequestLocation={handleLocate}
        />

        {/* Loading spinner */}
        {loading && (
          <div className="mt-3 flex items-center justify-center gap-2 text-amber-600 text-sm">
            <svg className="animate-spin w-4 h-4" fill="none" viewBox="0 0 24 24">
              <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
              <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v8z" />
            </svg>
            స్థానం తెలుసుకుంటున్నాం...
          </div>
        )}

        {/* City badge */}
        {location && !loading && (
          <div className="mt-2 text-center">
            <span className="inline-flex items-center gap-1.5 text-xs text-amber-700 bg-amber-50 border border-amber-200 rounded-full px-3 py-1">
              📍 {location.city || `${location.lat.toFixed(2)}°, ${location.lng.toFixed(2)}°`}
              <button onClick={handleLocate} className="ml-1 underline text-amber-500 hover:text-amber-700">
                మార్చు
              </button>
            </span>
          </div>
        )}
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