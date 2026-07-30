'use client';

import { useState, useCallback, useEffect } from 'react';
import TabsSection from '@/components/TabsSection';
import { Typography } from '@mui/material';
import WbSunnyOutlinedIcon from '@mui/icons-material/WbSunnyOutlined';
import PanchangaCalendar from "@/components/PanchangaCard";
import { Sparkles, Radio, Headphones } from 'lucide-react';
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
  const [tab, setTab] = useState<'traditional' | 'agent'>('agent');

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

  const agent   = usePanchangaAgent(location);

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

        {/* Location + Weather pill */}
        <div className="mt-3 flex items-center justify-center gap-2 flex-wrap">

          {/* Location button */}
          <button
            onClick={handleLocate}
            disabled={locLoading}
            aria-label="నా స్థానం తెలుసుకో"
            className="inline-flex items-center gap-1.5 rounded-full bg-amber-50 border border-amber-300 px-4 py-1.5 text-sm font-semibold text-amber-800 hover:bg-amber-100 transition disabled:opacity-50"
          >
            {locLoading ? "⏳ వస్తున్నాం..." : "📍 నా స్థానం"}
          </button>

          {/* City name */}
          {location && (
            <span className="text-sm text-gray-500">
              📌 {location.city
                ? location.city
                : `${location.lat.toFixed(2)}°, ${location.lng.toFixed(2)}°`}
            </span>
          )}

          {/* A2A combined — SandhyaAgent + WeatherAgent */}
          <SandhyaWeatherPill location={location} />

        </div>
      </header>

      {/* ── Vedha Mantra Radio callout ── */}
      <section
        aria-label="వేద మంత్ర రేడియో పరిచయం"
        className="mb-8 rounded-3xl border border-amber-200 bg-gradient-to-br from-amber-50 via-[#fffaf3] to-orange-50 px-5 py-6 text-center"
      >
        <div className="mx-auto mb-3 flex h-14 w-14 items-center justify-center rounded-full bg-[#4e342e] text-amber-100">
          <Radio size={26} />
        </div>
        <h2 className="text-lg font-bold text-[#4e342e]">వేద మంత్ర రేడియో</h2>
        <p className="mt-1.5 text-sm text-gray-600 max-w-md mx-auto">
          ఒక్కసారి ప్లే నొక్కితే చాలు — ఉదయం, మధ్యాహ్నం, సాయంత్రం మంత్రాలు వరుసగా వినిపిస్తూనే ఉంటాయి.
          మీ పనులు చేసుకుంటూ, రేడియో వినిపించుకుంటూ కొనసాగించండి.
        </p>
        <div className="mt-3 inline-flex items-center gap-1.5 text-xs font-semibold text-amber-700">
          <Headphones size={14} />
          స్క్రీన్ కింద ఎప్పుడూ అందుబాటులో ఉంటుంది
        </div>
      </section>

      {/* ── Tab toggle ── */}
      <div className="flex gap-1 rounded-2xl p-1 mb-5 border border-amber-200 bg-amber-50">
        <button
          onClick={() => setTab('traditional')}
          className={`flex-1 py-3 rounded-xl text-sm font-semibold transition ${
            tab === 'traditional'
              ? 'bg-[#4e342e] text-amber-200 shadow-sm'
              : 'text-amber-800 hover:bg-amber-100'
          }`}
        >
          పంచాంగం
        </button>
        <button
          onClick={() => setTab('agent')}
          className={`flex-1 py-3 rounded-xl text-sm font-semibold transition flex items-center justify-center gap-1.5 ${
            tab === 'agent'
              ? 'bg-[#4e342e] text-amber-200 shadow-sm'
              : 'text-amber-800 hover:bg-amber-100'
          }`}
        >
          <Sparkles size={13} />
          ఈరోజు పంచాంగం
        </button>
      </div>

      {/* ── Tab content ── */}
      <div className="mb-8">
        {tab === 'traditional' && (
          <PanchangaCalendar location={location} />
        )}
        {tab === 'agent' && (
          <div className="rounded-2xl overflow-hidden">
            <SandhyaBanner agent={agent} />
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

      {/* ── Persistent radio player (fixed to the bottom of the screen) ── */}
      <VedhaMantraRadio />

    </main>
  );
}