/* ── page.tsx (HomePage) ── */
'use client';

import { useState, useCallback, useEffect } from 'react';
import NextLink from 'next/link';
import TabsSection from '@/components/TabsSection';
import { Typography } from '@mui/material';
import WbSunnyOutlinedIcon from '@mui/icons-material/WbSunnyOutlined';
import MenuBookRoundedIcon from '@mui/icons-material/MenuBookRounded';
import CalendarMonthRoundedIcon from '@mui/icons-material/CalendarMonthRounded';
import ArrowForwardRoundedIcon from '@mui/icons-material/ArrowForwardRounded';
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

// Same tokens as StartSandhyavandanamButton — keeping the accent
// consistent across the page instead of amber-here / teal-there.
const TEAL_800 = "var(--nav-bg)";

export default function HomePage() {
  const [location,   setLocation]   = useState<LocationData | null>(null);
  const [locLoading, setLocLoading] = useState(false);
  const [locError,   setLocError]   = useState<string | null>(null);

  useEffect(() => {
    const saved = ls.get(LOCATION_KEY) as LocationData | null;
    if (saved) setLocation(saved);
  }, []);

  const handleLocate = useCallback(() => {
    if (!navigator.geolocation) {
      setLocError("మీ బ్రౌజర్‌లో లొకేషన్ సదుపాయం లేదు");
      return;
    }
    setLocError(null);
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
      (err) => {
        setLocLoading(false);
        // Previously failed silently — button just reset with no feedback,
        // so a denied permission looked like a broken button.
        setLocError(
          err.code === err.PERMISSION_DENIED
            ? "లొకేషన్ అనుమతి నిరాకరించారు — బ్రౌజర్ సెట్టింగ్స్‌లో అనుమతించండి"
            : "స్థానం తెలుసుకోలేకపోయాం, మళ్ళీ ప్రయత్నించండి"
        );
      }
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
          style={{ color: TEAL_800 }}
        >
          <WbSunnyOutlinedIcon aria-hidden="true" fontSize="large" />
          వాజసనేయీ సంధ్యావందనం
        </Typography>
        <Typography component="p" variant="body1" className="mt-2 text-gray-600">
          సంధ్యావందనం చేయండి — చేయించండి — ఉపదేశించండి.
        </Typography>
      </header>

      {/* ── Status row ── */}
      <div className="mb-2 flex items-center justify-center gap-2 flex-wrap text-sm">
        <button
          onClick={handleLocate}
          disabled={locLoading}
          aria-label="నా స్థానం తెలుసుకో"
          className="inline-flex items-center gap-1.5 rounded-full px-3.5 py-1.5 font-semibold transition disabled:opacity-50"
          style={{ background: "color-mix(in srgb, var(--nav-bg) 6%, transparent)", border: "1px solid color-mix(in srgb, var(--nav-bg) 33%, transparent)", color: TEAL_800 }}
        >
          {locLoading ? "⏳ వస్తున్నాం..." : location ? "📍 మార్చు" : "📍 నా స్థానం"}
        </button>

        {location && (
          <span className="text-gray-500">
            {location.city ?? `${location.lat.toFixed(2)}°, ${location.lng.toFixed(2)}°`}
          </span>
        )}

        {/* restored: without `inline`, this can wrap onto its own line
            and reopen the two-line status-row problem from earlier */}
        <SandhyaWeatherPill location={location}  />
      </div>

      {locError && (
        <p className="mb-6 text-center text-xs" style={{ color: "var(--error)" }}>
          {locError}
        </p>
      )}
      {!locError && <div className="mb-8" />}

      {/* ── Daily essentials ── */}
      <section aria-labelledby="daily-essentials-title" className="mb-8">
        <div className="mb-3 flex items-end justify-between gap-3">
          <div>
            <Typography
              id="daily-essentials-title"
              component="h2"
              sx={{ color: TEAL_800, fontWeight: 800, fontSize: '1.2rem' }}
            >
              ఈరోజు ఆధ్యాత్మిక కేంద్రం
            </Typography>
            <p className="mt-0.5 text-sm text-gray-600">చదవండి, చూసి డౌన్‌లోడ్ చేసుకోండి</p>
          </div>
          <span aria-hidden="true" className="hidden text-2xl sm:block">✦</span>
        </div>

        <div className="grid gap-3 sm:grid-cols-2">
          <NextLink
            href="/dailyposter?type=geeta"
            className="group relative overflow-hidden rounded-2xl border p-4 text-white no-underline shadow-sm transition-transform hover:-translate-y-0.5 hover:shadow-md"
            style={{ background: "var(--nav-bg)", borderColor: "color-mix(in srgb, var(--text-onNav) 18%, transparent)" }}
            aria-label="నేటి గీత శ్లోకం పోస్టర్ తెరవండి"
          >
            <div className="absolute -right-8 -top-8 h-28 w-28 rounded-full bg-white/10" />
            <div className="relative flex items-center gap-3">
              <span className="grid h-12 w-12 shrink-0 place-items-center rounded-xl bg-white/15">
                <MenuBookRoundedIcon />
              </span>
              <span className="min-w-0 flex-1">
                <span className="block text-xs font-semibold" style={{ color: "var(--link)" }}>నేటి శ్లోకం</span>
                <span className="mt-0.5 block text-base font-extrabold">గీత పోస్టర్</span>
              </span>
              <ArrowForwardRoundedIcon className="transition-transform group-hover:translate-x-1" />
            </div>
          </NextLink>

          <NextLink
            href="/dailyposter?type=panchanga"
            className="group relative overflow-hidden rounded-2xl border p-4 text-white no-underline shadow-sm transition-transform hover:-translate-y-0.5 hover:shadow-md"
            style={{ background: "var(--focus-ring)", borderColor: "color-mix(in srgb, var(--nav-active-fg) 22%, transparent)" }}
            aria-label="పంచాంగం పోస్టర్ తెరవండి"
          >
            <div className="absolute -right-8 -top-8 h-28 w-28 rounded-full bg-white/10" />
            <div className="relative flex items-center gap-3">
              <span className="grid h-12 w-12 shrink-0 place-items-center rounded-xl bg-white/15">
                <CalendarMonthRoundedIcon />
              </span>
              <span className="min-w-0 flex-1">
                <span className="block text-xs font-semibold" style={{ color: "var(--nav-active-fg)" }}>నేటి పంచాంగం</span>
                <span className="mt-0.5 block text-base font-extrabold">పంచాంగం పోస్టర్</span>
              </span>
              <ArrowForwardRoundedIcon className="transition-transform group-hover:translate-x-1" />
            </div>
          </NextLink>
        </div>
      </section>

      {/* ── ONE tabbed surface. The live panchangam (today/full) lives
          inside the "క్యాలెండర్" tab itself, so switching tabs never hides
          the panchangam the user was just viewing. ── */}
      <TabsSection agent={agent} location={location} />

      <VedhaMantraRadio />

    </main>
  );
}