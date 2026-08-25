/* ── page.tsx (HomePage) ── */
'use client';

import { useState, useCallback, useEffect } from 'react';
import TabsSection from '@/components/TabsSection';
import { Typography } from '@mui/material';
import WbSunnyOutlinedIcon from '@mui/icons-material/WbSunnyOutlined';
import { usePanchangaAgent } from "@/lib/agents/usePanchangaAgent";
import SandhyaWeatherPill from "@/components/SandhyaWeatherPill";
import DailyPostersSection from "@/components/DailyPostersSection";
import ShowHideSection from "@/components/ShowHideSection";
import TodayPanchangamSummary from "@/components/TodayPanchangamSummary";
import LandingRadioHub from "@/components/LandingRadioHub";
import { useVedhaMantraRadioAgent } from "@/lib/agents/useVedhaMantraRadioAgent";

type LocationData = { lat: number; lng: number; city?: string };
const LOCATION_KEY = "vsv_location";
// Nominatim doesn't have a Telugu name tag for every place, so common
// Indian cities get a fallback map — used only when the API itself
// didn't return a Telugu name (see handleLocate below).
const CITY_NAME_TE: Record<string, string> = {
  Hyderabad: "హైదరాబాద్",
  Secunderabad: "సికింద్రాబాద్",
  Bengaluru: "బెంగళూరు",
  Bangalore: "బెంగళూరు",
  Chennai: "చెన్నై",
  Vijayawada: "విజయవాడ",
  Visakhapatnam: "విశాఖపట్నం",
  Guntur: "గుంటూరు",
  Tirupati: "తిరుపతి",
  Warangal: "వరంగల్",
  Nellore: "నెల్లూరు",
  Kurnool: "కర్నూలు",
  Rajahmundry: "రాజమండ్రి",
  Kakinada: "కాకినాడ",
  Mumbai: "ముంబై",
  Delhi: "ఢిల్లీ",
  Kolkata: "కోల్‌కతా",
  Pune: "పుణె",
};

const ls = {
  get: (k: string, fb: unknown = null) => {
    try { const v = localStorage.getItem(k); return v ? JSON.parse(v) : fb; } catch { return fb; }
  },
  set: (k: string, v: unknown) => {
    try { localStorage.setItem(k, JSON.stringify(v)); } catch {}
  },
};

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
          // accept-language=te asks Nominatim to return the Telugu name
          // tag for this place when one exists in OpenStreetMap's data.
          const r = await fetch(
            `https://nominatim.openstreetmap.org/reverse?lat=${loc.lat}&lon=${loc.lng}&format=json&accept-language=te`
          );
          const d = await r.json();
          let city: string =
            d.address?.city || d.address?.town || d.address?.village || "";

          // Nominatim's Telugu coverage isn't complete for every place —
          // if what came back still looks like the English name (city
          // names in Telugu script won't match this Latin-letter regex),
          // fall back to the small translation map above.
          if (city && /^[A-Za-z\s.'-]+$/.test(city) && CITY_NAME_TE[city]) {
            city = CITY_NAME_TE[city];
          }

          loc.city = city;
        } catch {}
        setLocation(loc);
        ls.set(LOCATION_KEY, loc);
        setLocLoading(false);
      },
      (err) => {
        setLocLoading(false);
        setLocError(
          err.code === err.PERMISSION_DENIED
            ? "లొకేషన్ అనుమతి నిరాకరించారు — బ్రౌజర్ సెట్టింగ్స్‌లో అనుమతించండి"
            : "స్థానం తెలుసుకోలేకపోయాం, మళ్ళీ ప్రయత్నించండి"
        );
      }
    );
  }, []);

  const agent = usePanchangaAgent(location);
  const radioSuggestion = useVedhaMantraRadioAgent(location);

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

        <SandhyaWeatherPill location={location}  />
      </div>

      {locError && (
        <p className="mb-6 text-center text-xs" style={{ color: "var(--error)" }}>
          {locError}
        </p>
      )}
      {!locError && <div className="mb-6" />}

      {/* ── 1. TODAY'S PANCHANGAM — short, always visible ── */}
      <TodayPanchangamSummary location={location} />

      {/* ── 2. Daily posters — open by default ── */}
      <section aria-labelledby="posters-section-title" className="mb-6">
        <ShowHideSection
          id="daily-posters"
          closedLabel="🖼️ నేటి పోస్టర్లు చూడండి"
          openLabel="🖼️ పోస్టర్లు దాచు"
          defaultOpen={true}
          align="center"
        >
          <div className="mt-3">
            <DailyPostersSection location={location} />
          </div>
        </ShowHideSection>
      </section>

      {/* ── 3. శ్రవణ వేదిక — ONE listening hub, TWO radios to choose
          from (వేద మంత్రాలు / గీతా శ్లోకాలు) via a toggle inside
          LandingRadioHub, instead of two separate stacked players.
          Open by default so both options are visible without a click. ── */}
      <section aria-labelledby="radio-section-title" className="mb-8">
        <ShowHideSection
          id="listening-hub"
          closedLabel="🎧 శ్రవణ వేదిక తెరవండి"
          openLabel="🎧 శ్రవణ వేదిక దాచు"
          defaultOpen={true}
          align="center"
        >
          <div className="mt-3">
            <LandingRadioHub radioSuggestion={radioSuggestion} />
          </div>
        </ShowHideSection>
      </section>

      {/* ── 4. Full tabbed surface ── */}
      <TabsSection agent={agent} location={location} />

    </main>
  );
}