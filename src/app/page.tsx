/* ── app/page.tsx ── */

"use client";

import {
  useState,
  useCallback,
  useEffect,
} from "react";

import Link from "next/link";

import TabsSection from "@/components/TabsSection";
import SandhyaWeatherPill from "@/components/SandhyaWeatherPill";
import SandhyaReminderCard from "@/components/SandhyaReminderCard";
import DailyPostersSection from "@/components/DailyPostersSection";
import ShowHideSection from "@/components/ShowHideSection";
import UpcomingTithiNotices from "@/components/UpcomingTithiNotices";
import LandingRadioHub from "@/components/LandingRadioHub";
import DownloadApkButton from "@/components/DownloadApkButton";
import RishisPage from "@/components/RishisPage";
import YajnavalkyaNamavaliSection from "@/components/YajnavalkyaNamavaliSection";
import HeroBanner from "@/components/HeroBanner";

import { Typography } from "@yuktishaalaa/yuktai/ui";
import {
  SunriseIcon, CalendarIcon, GridIcon, TempleIcon, BookIcon, BarChartIcon, NamaskarIcon, HeadphonesIcon,
  MapIcon, QuoteIcon, ImageIcon, UsersIcon, ClockIcon, AlertIcon,
} from "@yuktishaalaa/yuktai/icons";

import {
  useVedhaMantraRadioAgent,
} from "@/lib/agents/useVedhaMantraRadioAgent";
import { RISHIS_LIST } from "@/data/rushi/rishisData";

/* -------------------------------------------------------------------------- */
/* Types                                                                      */
/* -------------------------------------------------------------------------- */

type LocationData = {
  lat: number;
  lng: number;
  city?: string;
};

/* -------------------------------------------------------------------------- */
/* Constants                                                                  */
/* -------------------------------------------------------------------------- */

const LOCATION_KEY =
  "vsv_location";

const TEAL_800 =
  "var(--nav-bg)";

const DEFAULT_LOCATION_MESSAGE =
  "స్థానం ఎంచుకుంటే మీ ప్రాంతానికి సరైన పంచాంగ సమయాలు చూపిస్తాము.";

const YAJNAVALKYA_ASHTAKAM: string[] = [
  "సునందాగర్భ సంభూతం । సూర్యశిష్యం జితేంద్రియం । ప్రణమామి సదా భక్త్యా । యాజ్ఞవల్క్యం జగద్గురుం ॥",
  "బ్రహ్మనిష్ఠాపరమ్ శాంతం । బ్రహ్మబోధన తత్పరం । ప్రణమామి సదా భక్త్యా । యాజ్ఞవల్క్యం జగద్గురుం ॥",
  "సూర్యానుగ్రహ సంప్రాప్తం । వేదం శుక్లం ప్రవర్తకం । ప్రణమామి సదా భక్త్యా । యాజ్ఞవల్క్యం జగద్గురుం ॥",
  "కాత్యాయనీతి! మైత్రేయి। భార్యాద్వయ సుశోభితం । ప్రణమామి సదా భక్త్యా । యాజ్ఞవల్క్యం జగద్గురుం ॥",
  "జనకస్య గురుం శ్రేష్ఠం । పూర్ణప్రజ్ఞా దురంధరం । ప్రణమామి సదా భక్త్యా । యాజ్ఞవల్క్యం జగద్గురుం ॥",
  "ఈశావాస్యాద్యుపనిష । ద్వాక్య విజ్ఞానశోభితం । ప్రణమామి సదా భక్త్యా । యాజ్ఞవల్క్యం జగద్గురుం ॥",
  "గార్గ్యాదిబ్రహ్మవేత్తౄణాం । సందేహచ్ఛేదినం గురుం । ప్రణమామి సదా భక్త్యా । యాజ్ఞవల్క్యం జగద్గురుం ॥",
  "మునీనాం సార్వభౌమోఽస్తి । ఇతికీర్త్యా ప్రకాశితం । ప్రణమామి సదా భక్త్యా । యాజ్ఞవల్క్యం జగద్గురుం ॥",
  "గుర్వష్టకమిదం పుణ్యం । ప్రాతరుత్థాయ యః పఠేత్ । సద్యోజ్ఞానం పరం లబ్ధ్వా । పరమానందమాప్నుయాత్ ॥",
  "గుర్వష్టకమిదం పుణ్యం కృతం రాజేంద్రశాస్త్రిణా । పఠనాద్శ్రవణాద్వాపి । ప్రాప్నువంతి యశస్సుభం ॥",
];

/** ముఖ్య సేవలు: మొదటిసారి వచ్చినవారికి "ఇక్కడ ఏముంది" అని ఒక్క చూపులో */
const HOME_CARDS: { href: string; Icon: React.ComponentType<{ size?: number }>; title: string; desc: string; key?: string }[] = [
  { href: "/panchangamu", Icon: CalendarIcon, title: "పంచాంగం", desc: "నేటి పంచాంగం, 10 సం. క్యాలెండర్, పండుగలు" },
  { href: "/generalmantras/yajnavalkyanamavali", Icon: BookIcon, title: "నామావళి, స్తోత్రాలు", desc: "యాజ్ఞవల్క్య నామాలు అర్థంతో, అష్టకం" },
  { href: "/practicetracker", Icon: BarChartIcon, title: "సాధన ట్రాకర్", desc: "రోజూ జపం లెక్క, చిత్రాలుగా", key: "tracker" },
  { href: "/tithulu", Icon: UsersIcon, title: "మన తిథులు", desc: "పుట్టినరోజు, పెళ్ళిరోజు తిథులు, ఫోన్ calendar, backup" },
];

/** "అన్ని సేవలు": చిన్న links — మొదటి చూపులో అన్నీ సమాన ప్రాధాన్యంతో కాకుండా */
const ALL_SERVICES: { href: string; Icon: React.ComponentType<{ size?: number }>; label: string }[] = [
  { href: "/calendar", Icon: GridIcon, label: "10 సం. క్యాలెండర్" },
  { href: "/festivals", Icon: TempleIcon, label: "పండుగల క్యాలెండర్" },
  { href: "/pravarform", Icon: NamaskarIcon, label: "ప్రవర" },
  { href: "/kshetrasankalpa", Icon: MapIcon, label: "క్షేత్ర సంకల్పం" },
  { href: "/satakam", Icon: HeadphonesIcon, label: "శతకాలు, శ్రవణం" },
  { href: "/dailyposter", Icon: ImageIcon, label: "నేటి పోస్టర్" },
  { href: "/rishis", Icon: UsersIcon, label: "మంత్ర ద్రష్ట ఋషులు" },
  { href: "/quiz", Icon: QuoteIcon, label: "యాజ్ఞవల్క్య క్విజ్" },
  { href: "/MasaTithiFinder", Icon: CalendarIcon, label: "మాసం & తిథి వెతకండి" },
  { href: "/panchangamguide", Icon: BookIcon, label: "పంచాంగం ఎలా లెక్కిస్తారు" },
];

/** ఈ వారం ఎన్ని రోజులు సాధన (చిన్న ప్రోత్సాహం మాత్రమే; data ఈ పరికరంలోనే) */
function weekPractice(): number | null {
  try {
    const s = JSON.parse(localStorage.getItem("sandyam_practice_sessions") || "null");
    if (!s || typeof s !== "object") return null;
    const t = new Date();
    let n = 0;
    for (let i = 0; i < 7; i++) {
      const d = new Date(t.getFullYear(), t.getMonth(), t.getDate() - i);
      const k = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
      const v = s[k];
      if (v && Object.values(v).some((x) => Number(x) > 0)) n++;
    }
    return n;
  } catch {
    return null;
  }
}

/* -------------------------------------------------------------------------- */
/* Local storage                                                              */
/* -------------------------------------------------------------------------- */

const storage = {
  get<T>(
    key: string,
    fallback: T
  ): T {
    if (
      typeof window ===
      "undefined"
    ) {
      return fallback;
    }

    try {
      const value =
        localStorage.getItem(
          key
        );

      if (!value) {
        return fallback;
      }

      return JSON.parse(
        value
      ) as T;
    } catch {
      return fallback;
    }
  },

  set(
    key: string,
    value: unknown
  ) {
    if (
      typeof window ===
      "undefined"
    ) {
      return;
    }

    try {
      localStorage.setItem(
        key,
        JSON.stringify(value)
      );
    } catch {
      // Ignore storage errors.
    }
  },
};

/* -------------------------------------------------------------------------- */
/* Home Page                                                                  */
/* -------------------------------------------------------------------------- */

export default function HomePage() {
  const [
    location,
    setLocation,
  ] =
    useState<LocationData | null>(
      null
    );

  const [
    locLoading,
    setLocLoading,
  ] =
    useState(false);

  const [
    locError,
    setLocError,
  ] =
    useState<string | null>(
      null
    );

  /* ---------------------------------------------------------------------- */
  /* Restore saved location                                                  */
  /* ---------------------------------------------------------------------- */

  useEffect(() => {
    const saved =
      storage.get<LocationData | null>(
        LOCATION_KEY,
        null
      );

    if (
      saved &&
      typeof saved.lat ===
        "number" &&
      typeof saved.lng ===
        "number"
    ) {
      setLocation(saved);
    }
  }, []);

  /* ---------------------------------------------------------------------- */
  /* Get current location                                                    */
  /* ---------------------------------------------------------------------- */

  const handleLocate =
    useCallback(() => {
      if (
        !("geolocation" in
          navigator)
      ) {
        setLocError(
          "మీ బ్రౌజర్‌లో లొకేషన్ సదుపాయం అందుబాటులో లేదు."
        );

        return;
      }

      setLocError(null);
      setLocLoading(true);

      navigator.geolocation.getCurrentPosition(
        async (position) => {
          const loc: LocationData =
            {
              lat:
                position.coords
                  .latitude,

              lng:
                position.coords
                  .longitude,
            };

          try {
            const params =
              new URLSearchParams({
                lat: String(
                  loc.lat
                ),
                lon: String(
                  loc.lng
                ),
                format: "json",
                "accept-language":
                  "te",
                namedetails: "1",
              });

            const response =
              await fetch(
                `https://nominatim.openstreetmap.org/reverse?${params.toString()}`
              );

            if (
              response.ok
            ) {
              const data =
                await response.json();

              loc.city =
                data
                  ?.namedetails?.[
                  "name:te"
                ] ||
                data?.address
                  ?.city ||
                data?.address
                  ?.town ||
                data?.address
                  ?.village ||
                "";
            }
          } catch {
            /*
             * Location coordinates are
             * still useful even if reverse
             * geocoding fails.
             */
          }

          setLocation(loc);

          storage.set(
            LOCATION_KEY,
            loc
          );

          setLocLoading(false);
        },

        (error) => {
          setLocLoading(false);

          switch (
            error.code
          ) {
            case error.PERMISSION_DENIED:
              setLocError(
                "లొకేషన్ అనుమతి నిరాకరించబడింది. బ్రౌజర్ సెట్టింగ్స్‌లో అనుమతించండి."
              );
              break;

            case error.POSITION_UNAVAILABLE:
              setLocError(
                "మీ స్థానాన్ని ప్రస్తుతం తెలుసుకోలేకపోయాం."
              );
              break;

            case error.TIMEOUT:
              setLocError(
                "లొకేషన్ తెలుసుకోవడానికి ఎక్కువ సమయం పట్టింది. మళ్ళీ ప్రయత్నించండి."
              );
              break;

            default:
              setLocError(
                "స్థానం తెలుసుకోలేకపోయాం. మళ్ళీ ప్రయత్నించండి."
              );
          }
        },

        {
          enableHighAccuracy:
            false,

          timeout:
            10000,

          maximumAge:
            5 * 60 * 1000,
        }
      );
    }, []);

  /* ---------------------------------------------------------------------- */
  /* Agents                                                                  */
  /* ---------------------------------------------------------------------- */

  const radioSuggestion =
    useVedhaMantraRadioAgent(
      location
    );

  // సాధన ట్రాకర్ card పై "ఈ వారం 3/7" (పరికరంలోని data నుంచి, తెరిచాకే)
  const [week, setWeek] = useState<number | null>(null);
  useEffect(() => setWeek(weekPractice()), []);

  /* ---------------------------------------------------------------------- */
  /* Render                                                                  */
  /* ---------------------------------------------------------------------- */

  return (
    <div className="home" data-testid="home-aarambham-hero">
      {/* 1. ఈరోజు: ఒకే ప్రధాన పని + నేటి సమాచారం */}
      <HeroBanner location={location} />

      {/* 2. ముఖ్య సేవలు (4) + మిగతావి చిన్న links */}
      <section className="home-block" aria-labelledby="home-what-title" data-own-size>
        <h2 id="home-what-title" className="home-h2">ముఖ్య సేవలు</h2>
        <ul className="home-cards">
          {HOME_CARDS.map((c) => (
            <li key={c.href}>
              <Link href={c.href} className="home-card">
                <span className="home-card-icon" aria-hidden="true"><c.Icon size={26} /></span>
                <span className="home-card-title">{c.title}</span>
                <span className="home-card-desc">
                  {c.key === "tracker" && week !== null && week > 0 ? `ఈ వారం ${week}/7 రోజులు సాధన` : c.desc}
                </span>
              </Link>
            </li>
          ))}
        </ul>
        <details className="home-all">
          <summary>అన్ని సేవలు ({ALL_SERVICES.length})</summary>
          <ul className="home-all-list">
            {ALL_SERVICES.map((l) => (
              <li key={l.href}>
                <Link href={l.href}><l.Icon size={18} /> {l.label}</Link>
              </li>
            ))}
          </ul>
        </details>
      </section>

      {/* 3. యాజ్ఞవల్క్య గాయత్రీ మంత్రం */}
      <section className="home-gayatri" aria-labelledby="gayatri-title" data-own-size>
        <h2 id="gayatri-title" className="home-gayatri-title">
          <NamaskarIcon size={20} /> యాజ్ఞవల్క్య గాయత్రీ మంత్రం
        </h2>
        <p className="home-gayatri-text" lang="sa">
          <span className="gl">ఓం వాజసనేయాయ విద్మహే</span>{" "}
          <span className="gl">శుక్లయజుర్వేదాయ ధీమహి</span>
          <br className="gl-br" />
          <span className="gl">తన్నో యాజ్ఞవల్క్యః</span>{" "}
          <span className="gl">ప్రచోదయాత్ ॥</span>
        </p>
      </section>

      {/* 4. సంధ్యా సమయాలు, గుర్తులు, ప్రాంతం */}
      <section className="home-block" aria-labelledby="reminder-card-title">
        <div className="home-times">
          <div>
            <div className="home-loc" data-own-size>
              <div style={{ minWidth: 0 }}>
                <p id="location-title" className="home-loc-title"><MapIcon size={16} /> మీ ప్రాంతం</p>
                <p className="home-loc-text">{location?.city || DEFAULT_LOCATION_MESSAGE}</p>
              </div>
              <button
                type="button"
                onClick={handleLocate}
                disabled={locLoading}
                aria-label={location ? "స్థానాన్ని మార్చు" : "నా స్థానం తెలుసుకో"}
                className="home-loc-btn"
                style={{ background: TEAL_800, color: "var(--text-onNav)" }}
              >
                {locLoading ? "చూస్తున్నాం…" : location ? "మార్చు" : "నా స్థానం"}
              </button>
            </div>
            {location && (
              <div className="mt-2" aria-label="వాతావరణ సమాచారం">
                <SandhyaWeatherPill location={location} />
              </div>
            )}
            {locError && (
              <p role="alert" className="home-loc-error"><AlertIcon size={15} /> {locError}</p>
            )}
          </div>
          <SandhyaReminderCard location={location} />
        </div>
      </section>

      {/* 5. మరిన్ని — అవసరమైతే తెరవండి */}
      <section className="home-block home-more" aria-labelledby="home-more-title">
        <h2 id="home-more-title" className="home-h2" data-own-size>మరిన్ని</h2>
        <div className="home-more-list">
          <ShowHideSection id="tithi-notices" closedLabel={<span className="home-tog"><CalendarIcon size={18} />రాబోయే ముఖ్యమైన తిథులు</span>} openLabel={<span className="home-tog"><CalendarIcon size={18} />తిథుల వివరాలు దాచు</span>} defaultOpen={false} align="center">
            <div className="mt-3"><UpcomingTithiNotices location={location} /></div>
          </ShowHideSection>

          <YajnavalkyaNamavaliSection />

          <ShowHideSection id="yajnavalkya-ashtakam" closedLabel={<span className="home-tog"><QuoteIcon size={18} />శ్రీ జగద్గురు యాజ్ఞవల్క్యాష్టకం</span>} openLabel={<span className="home-tog"><QuoteIcon size={18} />యాజ్ఞవల్క్యాష్టకం దాచు</span>} defaultOpen={false} align="center">
            <div className="mt-3 home-ashtakam">
              <p className="home-ashtakam-kicker">నమో గురుభ్యోన్నమః</p>
              <h3 id="ashtakam-title" className="home-ashtakam-title">శ్రీ జగద్గురు యాజ్ఞవల్క్యాష్టకం</h3>
              <div className="home-ashtakam-lines">
                {YAJNAVALKYA_ASHTAKAM.map((line, idx) => <p key={idx}>{line}</p>)}
              </div>
            </div>
          </ShowHideSection>

          <ShowHideSection id="daily-posters" closedLabel={<span className="home-tog"><ImageIcon size={18} />నేటి పోస్టర్లు</span>} openLabel={<span className="home-tog"><ImageIcon size={18} />పోస్టర్లు దాచు</span>} defaultOpen={false} align="center">
            <div className="mt-3"><DailyPostersSection location={location} /></div>
          </ShowHideSection>

          <ShowHideSection id="listening-hub" closedLabel={<span className="home-tog"><HeadphonesIcon size={18} />శ్రవణ వేదిక</span>} openLabel={<span className="home-tog"><HeadphonesIcon size={18} />శ్రవణ వేదిక దాచు</span>} defaultOpen={false} align="center">
            <div className="mt-3"><LandingRadioHub radioSuggestion={radioSuggestion} /></div>
          </ShowHideSection>

          <ShowHideSection id="rishis-page" closedLabel={<span className="home-tog"><UsersIcon size={18} />ఋషుల జాబితా</span>} openLabel={<span className="home-tog"><UsersIcon size={18} />ఋషుల జాబితా దాచు</span>} defaultOpen={false} align="center">
            <div className="mt-3"><RishisPage /></div>
          </ShowHideSection>
        </div>
      </section>

      {/* 6. గ్రంథాలయం, గురువులు */}
      <section className="home-block" aria-labelledby="home-lib-title">
        <h2 id="home-lib-title" className="home-h2" data-own-size><BookIcon size={22} /> గ్రంథాలయం & గురువులు</h2>
        <TabsSection location={location} />
      </section>

      {/* 7. Android app */}
      <section className="home-block home-apk" aria-label="APK డౌన్‌లోడ్">
        <DownloadApkButton />
      </section>
    </div>
  );

}