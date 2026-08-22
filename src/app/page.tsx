/* ── page.tsx (HomePage) ── */
'use client';

import { useState, useCallback, useEffect } from 'react';
import TabsSection from '@/components/TabsSection';
import { Typography } from '@mui/material';
import WbSunnyOutlinedIcon from '@mui/icons-material/WbSunnyOutlined';
import { usePanchangaAgent } from "@/lib/agents/usePanchangaAgent";
import SandhyaWeatherPill from "@/components/SandhyaWeatherPill";
import VedhaMantraRadio from "@/components/VedhaMantraRadio";

type LocationData = { lat: number; lng: number; city?: string };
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
  const [location,   setLocation]   = useState<LocationData | null>(null);
  const [locLoading, setLocLoading] = useState(false);

  useEffect(() => {
    const saved = ls.get(LOCATION_KEY) as LocationData | null;
    if (saved) setLocation(saved);
  }, []);

  const handleLocate = useCallback(() => {
    if (!navigator.geolocation) return;
    setLocLoading(true);
    navigator.geolocation.getCurrentPosition(
      async (pos) => {
        const loc: LocationData = { lat: pos.coords.latitude, lng: pos.coords.longitude };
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

  const agent = usePanchangaAgent(location);

  return (
    <main
      role="main"
      aria-labelledby="page-title"
      className="max-w-3xl mx-auto mt-10 px-4 pb-28"
      data-testid="home-aarambham-hero"
    >
      {/* ── Header ── */}
      <header className="text-center mb-6">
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

      {/* ── Status row ── */}
      <div className="mb-8 flex items-center justify-center gap-2 flex-wrap text-sm">
        <button
          onClick={handleLocate}
          disabled={locLoading}
          aria-label="నా స్థానం తెలుసుకో"
          className="inline-flex items-center gap-1.5 rounded-full bg-amber-50 border border-amber-300 px-3.5 py-1.5 font-semibold text-amber-800 hover:bg-amber-100 transition disabled:opacity-50"
        >
          {locLoading ? "⏳ వస్తున్నాం..." : location ? "📍 మార్చు" : "📍 నా స్థానం"}
        </button>

        {location && (
          <span className="text-gray-500">
            {location.city ?? `${location.lat.toFixed(2)}°, ${location.lng.toFixed(2)}°`}
          </span>
        )}

        <SandhyaWeatherPill location={location} inline />
      </div>

      {/* ── ONE tabbed surface now. The live panchangam (today/full) lives
          inside the "క్యాలెండర్" tab itself, so switching tabs never hides
          the panchangam the user was just viewing — it's one of the tabs,
          not a competing section stacked above them. ── */}
      <TabsSection agent={agent} location={location} />

      <VedhaMantraRadio />

    </main>
  );
}