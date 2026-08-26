/* ── page.tsx (HomePage) ── */
'use client';

import { useState, useCallback, useEffect } from 'react';
import TabsSection from '@/components/TabsSection';
import { Typography } from '@mui/material';
import WbSunnyOutlinedIcon from '@mui/icons-material/WbSunnyOutlined';
import { usePanchangaAgent } from "@/lib/agents/usePanchangaAgent";
import SandhyaWeatherPill from "@/components/SandhyaWeatherPill";
import SandhyaReminderCard from "@/components/SandhyaReminderCard";
import DailyPostersSection from "@/components/DailyPostersSection";
import ShowHideSection from "@/components/ShowHideSection";
import TodayPanchangamSummary from "@/components/TodayPanchangamSummary";
import UpcomingTithiNotices from "@/components/UpcomingTithiNotices";
import FestivalPosterSection from "@/components/FestivalPosterSection";
import MasaShivaratriSection from "@/components/MasaShivaratriSection";
import LandingRadioHub from "@/components/LandingRadioHub";
import { useVedhaMantraRadioAgent } from "@/lib/agents/useVedhaMantraRadioAgent";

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
          // namedetails=1 returns OSM's own alternate-language name tags
          // for THIS specific place (e.g. name:te) when they exist —
          // that's the place's real Telugu name as recorded in OSM's
          // data, not a guess or a manually maintained list.
          // accept-language=te also asks Nominatim to localize the
          // address.city/town/village fields themselves where it can.
          const r = await fetch(
            `https://nominatim.openstreetmap.org/reverse?lat=${loc.lat}&lon=${loc.lng}&format=json&accept-language=te&namedetails=1`
          );
          const d = await r.json();
          loc.city =
            d.namedetails?.["name:te"] ||
            d.address?.city ||
            d.address?.town ||
            d.address?.village ||
            "";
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
        <p style={{ color: "var(--text-muted)", fontSize: ".85rem", margin: ".5rem 0 0" }}>
          యోగీశ్వర శ్రీ యాజ్ఞవల్క్య మహర్షి బోధించిన శుక్ల యజుర్వేద సంప్రదాయం — తెలుగులో, ఆఫ్‌లైన్‌లో కూడా.
        </p>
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

      {/* ── Upcoming tithi notices — పూర్ణిమ, అమావాస్య, ఏకాదశి, దశమి,
          సప్తమి and more. యాజ్ఞవల్క్య మహర్షి జయంతి pinned at top when
          active. Same collapsible pattern as posters/radio/panchangam
          below. ── */}
      <section aria-labelledby="tithi-section-title" className="mb-6">
        <ShowHideSection
          id="tithi-notices"
          closedLabel="📅 రాబోయే ముఖ్యమైన తిథులు చూడండి"
          openLabel="📅 తిథుల వివరాలు దాచు"
          defaultOpen={true}
          align="center"
        >
          <div className="mt-3">
            <UpcomingTithiNotices location={location} />
          </div>
        </ShowHideSection>
      </section>

      {/* ── Sandhya reminder — now collapsible too, same ShowHideSection
          pattern as every other section. Content itself stays "always
          visible, no hidden dropdown" once opened (big plain ఆన్/ఆఫ్
          toggles, not a small switch) — only the outer section collapses,
          the elder-friendly redesign inside is untouched. ── */}
      <section aria-labelledby="reminder-section-title" className="mb-6">
        <ShowHideSection
          id="sandhya-reminder"
          closedLabel="🔔 సంధ్యావందన గుర్తు చూడండి"
          openLabel="🔔 గుర్తు దాచు"
          defaultOpen={true}
          align="center"
        >
          <div className="mt-3">
            <SandhyaReminderCard location={location} />
          </div>
        </ShowHideSection>
      </section>

      {/* ── Festival calendar — Ugadi through Karthika Pournami, each
          with an ascending/descending sort toggle and a per-festival
          poster download. Same collapsible pattern as every other
          section on this page. ── */}
      <section aria-labelledby="festival-section-title" className="mb-6">
        <ShowHideSection
          id="festival-calendar"
          closedLabel="🎊 పండుగల క్యాలెండర్ చూడండి"
          openLabel="🎊 పండుగల క్యాలెండర్ దాచు"
          defaultOpen={true}
          align="center"
        >
          <div className="mt-3">
            <FestivalPosterSection location={location} />
          </div>
        </ShowHideSection>
      </section>

      {/* ── Masa Shivaratri — separate section since it recurs monthly,
          not yearly like the festivals above. Shows next 12 occurrences. ── */}
      <section aria-labelledby="masashivaratri-section-title" className="mb-6">
        <ShowHideSection
          id="masa-shivaratri"
          closedLabel="🌙 మాస శివరాత్రి — 12 నెలలు చూడండి"
          openLabel="🌙 మాస శివరాత్రి దాచు"
          defaultOpen={true}
          align="center"
        >
          <div className="mt-3">
            <MasaShivaratriSection location={location} />
          </div>
        </ShowHideSection>
      </section>

      {/* ── 1. TODAY'S PANCHANGAM — now collapsible via ShowHideSection,
          same as posters/radio below. Open by default since this is
          the thing most people check first. ── */}
      <section aria-labelledby="panchangam-summary-title" className="mb-6">
        <ShowHideSection
          id="today-panchangam"
          closedLabel="🗓️ ఈరోజు పంచాంగం చూడండి"
          openLabel="🗓️ పంచాంగం దాచు"
          defaultOpen={true}
          align="center"
        >
          <div className="mt-3">
            <TodayPanchangamSummary location={location} />
          </div>
        </ShowHideSection>
      </section>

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