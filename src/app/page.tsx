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
import TodayPanchangamSummary from "@/components/TodayPanchangamSummary";
import UpcomingTithiNotices from "@/components/UpcomingTithiNotices";
import LandingRadioHub from "@/components/LandingRadioHub";
import DownloadApkButton from "@/components/DownloadApkButton";
import RishisPage from "@/components/RishisPage";
import YajnavalkyaNamavaliSection from "@/components/YajnavalkyaNamavaliSection";

import { Typography } from "@yuktishaalaa/yuktai/ui";
import { WbSunnyOutlined as WbSunnyOutlinedIcon } from "../lib/yuktai-icons";

import {
  usePanchangaAgent,
} from "@/lib/agents/usePanchangaAgent";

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

  const agent =
    usePanchangaAgent(
      location
    );

  const radioSuggestion =
    useVedhaMantraRadioAgent(
      location
    );

  /* ---------------------------------------------------------------------- */
  /* Render                                                                  */
  /* ---------------------------------------------------------------------- */

  return (
    <main
      role="main"
      aria-labelledby="page-title"
      className="max-w-3xl mx-auto mt-6 sm:mt-10 px-4 pb-28"
      data-testid="home-aarambham-hero"
    >
      {/* ================================================================== */}
      {/* HERO                                                               */}
      {/* ================================================================== */}

      <header
        className="text-center mb-6"
      >
        <div
          className="inline-flex items-center justify-center rounded-full mb-3"
          style={{
            width: 58,
            height: 58,
            background:
              "color-mix(in srgb, var(--nav-bg) 9%, transparent)",
            color:
              TEAL_800,
          }}
        >
          <WbSunnyOutlinedIcon
            aria-hidden="true"
            fontSize="large"
          />
        </div>

        <Typography
          id="page-title"
          component="h1"
          variant="h4"
          style={{
            color:
              TEAL_800,
            fontWeight: 800,
            lineHeight: 1.25,
          }}
        >
          వాజసనేయీ
          <br className="sm:hidden" />
          {" "}సంధ్యావందనం
        </Typography>

        <Typography
          component="p"
          variant="body1"
          style={{
            marginTop:
              ".55rem",
            color:
              "var(--text-main)",
            fontWeight: 600,
          }}
        >
          సంధ్యావందనం చేయండి —
          చేయించండి —
          ఉపదేశించండి.
        </Typography>

        <p
          style={{
            color:
              "var(--text-muted)",
            fontSize:
              ".82rem",
            lineHeight: 1.6,
            maxWidth:
              560,
            margin:
              ".45rem auto 0",
          }}
        >
          యోగీశ్వర శ్రీ యాజ్ఞవల్క్య
          మహర్షి బోధించిన శుక్ల
          యజుర్వేద సంప్రదాయం —
          తెలుగులో, సులభంగా,
          ఆఫ్‌లైన్‌లో కూడా.
        </p>
      </header>

      {/* ================================================================== */}
      {/* DOWNLOAD APK                                                       */}
      {/* ================================================================== */}

      <section
        aria-label="APK డౌన్‌లోడ్"
        className="mb-6"
      >
        <DownloadApkButton />
      </section>

      {/* ================================================================== */}
      {/* LOCATION                                                           */}
      {/* ================================================================== */}

      <section
        aria-labelledby="location-title"
        className="mb-6"
      >
        <div
          className="rounded-3xl"
          style={{
            padding:
              "1rem 1.1rem",
            background:
              "var(--bg-subtle)",
            border:
              "1px solid var(--border-color)",
          }}
        >
          <div className="flex items-center justify-between gap-3">
            <div
              style={{
                minWidth: 0,
              }}
            >
              <p
                id="location-title"
                style={{
                  margin: 0,
                  fontWeight: 800,
                  fontSize:
                    ".95rem",
                  color:
                    "var(--text-main)",
                }}
              >
                📍 మీ ప్రాంతం
              </p>

              <p
                style={{
                  margin:
                    ".25rem 0 0",
                  color:
                    "var(--text-muted)",
                  fontSize:
                    ".78rem",
                  lineHeight: 1.4,
                }}
              >
                {location?.city ||
                  DEFAULT_LOCATION_MESSAGE}
              </p>
            </div>

            <button
              type="button"
              onClick={
                handleLocate
              }
              disabled={
                locLoading
              }
              aria-label={
                location
                  ? "స్థానాన్ని మార్చు"
                  : "నా స్థానం తెలుసుకో"
              }
              className="shrink-0 rounded-full font-bold transition disabled:opacity-50"
              style={{
                padding:
                  ".65rem .9rem",
                background:
                  TEAL_800,
                color:
                  "var(--text-onNav)",
                border:
                  "none",
              }}
            >
              {locLoading
                ? "⏳ చూస్తున్నాం…"
                : location
                  ? "మార్చు"
                  : "నా స్థానం"}
            </button>
          </div>

          {location && (
            <div
              className="mt-3"
              aria-label="వాతావరణ సమాచారం"
            >
              <SandhyaWeatherPill
                location={
                  location
                }
              />
            </div>
          )}
        </div>

        {locError && (
          <p
            role="alert"
            style={{
              color:
                "var(--error)",
              fontSize:
                ".78rem",
              margin:
                ".5rem .25rem 0",
              lineHeight: 1.5,
            }}
          >
            ⚠️ {locError}
          </p>
        )}
      </section>

      {/* ================================================================== */}
      {/* TODAY — PRIMARY ACTION                                             */}
      {/* ================================================================== */}

      <section
        aria-labelledby="today-title"
        className="mb-6"
      >
        <div
          className="rounded-3xl"
          style={{
            overflow:
              "hidden",
            border:
              "1px solid var(--border-color)",
          }}
        >
          <div
            style={{
              padding:
                ".85rem 1rem",
              background:
                "color-mix(in srgb, var(--nav-bg) 8%, transparent)",
              borderBottom:
                "1px solid var(--border-color)",
            }}
          >
            <h2
              id="today-title"
              style={{
                margin: 0,
                fontSize:
                  "1rem",
                fontWeight: 800,
                color:
                  TEAL_800,
              }}
            >
              🕉️ ఈరోజు
            </h2>

            <p
              style={{
                margin:
                  ".2rem 0 0",
                fontSize:
                  ".75rem",
                color:
                  "var(--text-muted)",
              }}
            >
              మీ రోజువారీ
              సంధ్యావందనానికి
              అవసరమైన సమాచారం
            </p>
          </div>

          <div
            style={{
              padding:
                ".75rem",
            }}
          >
            <TodayPanchangamSummary
              location={
                location
              }
            />
          </div>
        </div>
      </section>

      {/* ================================================================== */}
      {/* SANDHYA REMINDERS                                                  */}
      {/* ================================================================== */}

      <section
        aria-labelledby="reminder-section-title"
        className="mb-6"
      >
        <ShowHideSection
          id="sandhya-reminder"
          closedLabel="🔔 సంధ్యావందన గుర్తులు"
          openLabel="🔔 గుర్తులు దాచు"
          defaultOpen={true}
          align="center"
        >
          <div className="mt-3">
            <SandhyaReminderCard
              location={
                location
              }
            />
          </div>
        </ShowHideSection>
      </section>

      {/* ================================================================== */}
      {/* IMPORTANT TITHIS                                                   */}
      {/* ================================================================== */}

      <section
        aria-labelledby="tithi-section-title"
        className="mb-6"
      >
        <ShowHideSection
          id="tithi-notices"
          closedLabel="📅 ముఖ్యమైన తిథులు"
          openLabel="📅 తిథుల వివరాలు దాచు"
          defaultOpen={false}
          align="center"
        >
          <div className="mt-3">
            <UpcomingTithiNotices
              location={
                location
              }
            />
          </div>
        </ShowHideSection>
      </section>

      {/* ================================================================== */}
      {/* FESTIVALS                                                          */}
      {/* ================================================================== */}

      <Link
        href="/festivals"
        className="block mb-6 rounded-3xl transition"
        aria-label="పండుగల క్యాలెండర్ తెరవండి"
        style={{
          padding:
            "1rem 1.1rem",
          background:
            "var(--nav-bg)",
          color:
            "var(--text-onNav)",
          textDecoration:
            "none",
        }}
      >
        <div className="flex items-center justify-between gap-4">
          <div>
            <div
              style={{
                fontWeight: 800,
                fontSize:
                  "1rem",
              }}
            >
              🎊 పండుగల క్యాలెండర్
            </div>

            <div
              style={{
                fontSize:
                  ".76rem",
                opacity:
                  0.88,
                marginTop:
                  ".25rem",
                lineHeight: 1.45,
              }}
            >
              పండుగలు,
              పూర్ణిమ,
              అమావాస్య,
              మాస శివరాత్రి
              మరియు మరిన్ని
            </div>
          </div>

          <span
            aria-hidden="true"
            style={{
              fontSize:
                "1.4rem",
            }}
          >
            →
          </span>
        </div>
      </Link>

      {/* ================================================================== */}
      {/* DAILY POSTERS                                                      */}
      {/* ================================================================== */}

      <section
        aria-labelledby="posters-section-title"
        className="mb-6"
      >
        <ShowHideSection
          id="daily-posters"
          closedLabel="🖼️ నేటి పోస్టర్లు"
          openLabel="🖼️ పోస్టర్లు దాచు"
          defaultOpen={false}
          align="center"
        >
          <div className="mt-3">
            <DailyPostersSection
              location={
                location
              }
            />
          </div>
        </ShowHideSection>
      </section>

{/* ================================================================== */}
      {/* RISHIS SECTION                                                     */}
      {/* ================================================================== */}

      <section aria-labelledby="rishis-title" className="mb-6">
        <ShowHideSection
          id="rishis-page"
          closedLabel="🕉️ ఋషుల జాబితా"
          openLabel="🕉️ ఋషుల జాబితా దాచు"
          defaultOpen={false}
          align="center"
        >
          <div className="mt-3">
            <RishisPage />
          </div>
        </ShowHideSection>
      </section>

      {/* ================================================================== */}
      {/* YAJNAVALKYA ASHTAKAM                                               */}
      {/* ================================================================== */}

      <section aria-labelledby="ashtakam-title" className="mb-6">
        <ShowHideSection
          id="yajnavalkya-ashtakam"
          closedLabel="📜 శ్రీ జగద్గురు యాజ్ఞవల్క్యాష్టకం"
          openLabel="📜 యాజ్ఞవల్క్యాష్టకం దాచు"
          defaultOpen={false}
          align="center"
        >
          <div
            className="mt-3 rounded-3xl"
            style={{
              padding: "1.1rem 1.2rem",
              background: "var(--card-bg)",
              border: "1px solid var(--border-color)",
              boxShadow: "0 4px 16px var(--shadow)",
            }}
          >
            <p
              style={{
                textAlign: "center",
                fontWeight: 800,
                fontSize: ".85rem",
                color: "var(--text-muted)",
                margin: "0 0 .3rem",
              }}
            >
              నమో గురుభ్యోన్నమః
            </p>

            <h3
              id="ashtakam-title"
              style={{
                textAlign: "center",
                fontWeight: 800,
                fontSize: "1.05rem",
                color: TEAL_800,
                margin: "0 0 1rem",
              }}
            >
              శ్రీ జగద్గురు యాజ్ఞవల్క్యాష్టకం
            </h3>

            <div
              style={{
                display: "flex",
                flexDirection: "column",
                gap: ".9rem",
              }}
            >
              {YAJNAVALKYA_ASHTAKAM.map((line, idx) => (
                <p
                  key={idx}
                  style={{
                    margin: 0,
                    color: "var(--text-main)",
                    fontSize: ".92rem",
                    lineHeight: 1.9,
                    textAlign: "center",
                  }}
                >
                  {line}
                </p>
              ))}
            </div>
          </div>
        </ShowHideSection>
      </section>

      {/* ================================================================== */}
      {/* YOGISHWARA DWADASHA NAMANI + ASHTOTTARA SHATANAMAVALI              */}
      {/* ================================================================== */}

      <YajnavalkyaNamavaliSection />
     
      {/* ================================================================== */}
      {/* LISTENING HUB                                                      */}
      {/* ================================================================== */}

      <section
        aria-labelledby="radio-section-title"
        className="mb-8"
      >
        <ShowHideSection
          id="listening-hub"
          closedLabel="🎧 శ్రవణ వేదిక"
          openLabel="🎧 శ్రవణ వేదిక దాచు"
          defaultOpen={false}
          align="center"
        >
          <div className="mt-3">
            <LandingRadioHub
              radioSuggestion={
                radioSuggestion
              }
            />
          </div>
        </ShowHideSection>
      </section>

      {/* ================================================================== */}
      {/* ALL FEATURES                                                       */}
      {/* ================================================================== */}

      <section
        aria-label="అన్ని సేవలు"
      >
        <TabsSection
          agent={agent}
          location={
            location
          }
        />
      </section>
    </main>
  );
}