'use client';

import { useState, useCallback, useEffect } from 'react';
import TabsSection from '@/components/TabsSection';
import { Typography } from '@mui/material';
import WbSunnyOutlinedIcon from '@mui/icons-material/WbSunnyOutlined';
import PanchangaCalendar from "@/components/PanchangaCard";
import { Radio } from 'lucide-react';
import { usePanchangaAgent } from "@/lib/agents/usePanchangaAgent";
import SandhyaWeatherPill from "@/components/SandhyaWeatherPill";
import SandhyaBanner from "@/components/SandhyaBanner";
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
  // Default view is the "today" agent card. Traditional panchangam is one
  // click away instead of a second tab competing for attention up top.
  const [showTraditional, setShowTraditional] = useState(false);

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

        {/* Location controls — single-line pills only */}
        <div className="mt-3 flex items-center justify-center gap-3 flex-wrap">
          <button
            onClick={handleLocate}
            disabled={locLoading}
            aria-label="నా స్థానం తెలుసుకో"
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

        {/* Weather + Sandhya advice — its own row, since it carries two lines
            of content and would break alignment if squeezed into the pill row above */}
        <div className="mt-2.5">
          <SandhyaWeatherPill location={location} />
        </div>
      </header>

      {/* ── Primary content: today's panchangam (default view) ── */}
      <section className="mb-6 rounded-2xl overflow-hidden">
        {showTraditional
          ? <PanchangaCalendar location={location} />
          : <SandhyaBanner agent={agent} />
        }
      </section>

      {/* ── Single small link instead of a full tab bar ── */}
      <div className="text-center mb-8">
        <button
          onClick={() => setShowTraditional((v) => !v)}
          className="text-xs font-semibold text-amber-700 hover:text-amber-900 underline underline-offset-2"
        >
          {showTraditional ? "ఈరోజు పంచాంగం చూడండి" : "పూర్తి పంచాంగం చూడండి"}
        </button>
      </div>

      {/* ── Radio: one line instead of a full card ── */}
      <div className="mb-8 flex items-center justify-center gap-2 text-sm text-amber-800 bg-amber-50 border border-amber-200 rounded-full px-4 py-2 mx-auto w-fit">
        <Radio size={16} />
        <span>వేద మంత్ర రేడియో స్క్రీన్ కింద ఎప్పుడూ ప్లే చేయవచ్చు</span>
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

      {/* ── Persistent radio player (fixed to the bottom of the screen) ── */}
      <VedhaMantraRadio />

    </main>
  );
}