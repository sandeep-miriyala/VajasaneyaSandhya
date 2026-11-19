"use client";

// హోమ్ పైభాగం = "ఈరోజు" card.
// Devotional apps (YouVersion, Hallow) లాగే: మొదట ఆ రోజు చేయాల్సిన ఒక్కటే (సంధ్యావందనం),
// దాని పక్కనే ఆ రోజు సమాచారం (తిథి, నక్షత్రం, తదుపరి సంధ్య). మిగతా library కింద.
// జయంతి రోజుల్లో పైన ఒక సన్నని పట్టీ మాత్రమే.
import { useEffect, useState } from "react";
import Link from "next/link";
import { SunriseIcon, SunIcon, SunsetIcon, MoonIcon, NamaskarIcon, ArrowRightIcon, MapIcon } from "@yuktishaalaa/yuktai/icons";
import { calcForDate } from "@/components/PanchangaCard";
import { computeSandhyaTimes } from "@/components/SandhyaReminderCard";

type Loc = { lat: number; lng: number; city?: string } | null;
type JayantiState = "today" | "yesterday" | null;

function jayantiState(now: Date): JayantiState {
  const d19 = new Date(2026, 10, 19);
  const d20 = new Date(2026, 10, 20);
  const d21 = new Date(2026, 10, 21);
  if (now >= d19 && now < d20) return "today";
  if (now >= d20 && now < d21) return "yesterday";
  return null;
}

/** ShowHideSection ని తెరిచి, దాని దగ్గరికి scroll చేస్తుంది */
function openSection(id: string) {
  const btn = document.querySelector<HTMLButtonElement>(`button[aria-controls="${id}"]`);
  if (!btn) return;
  if (btn.getAttribute("aria-expanded") === "false") btn.click();
  setTimeout(() => btn.scrollIntoView({ behavior: "smooth", block: "start" }), 150);
}

const SANDHYA = [
  { key: "morning", label: "ప్రాతః సంధ్య", Icon: SunriseIcon },
  { key: "midday", label: "మాధ్యాహ్నిక సంధ్య", Icon: SunIcon },
  { key: "evening", label: "సాయంత్ర సంధ్య", Icon: SunsetIcon },
] as const;

const fmt = (d: Date) => d.toLocaleTimeString("te-IN", { hour: "numeric", minute: "2-digit", hour12: true });
const inLabel = (m: number) => (m < 60 ? `${m} నిమిషాల్లో` : `${Math.floor(m / 60)} గం ${m % 60} ని లో`);

type Today = {
  date: string;
  masa: string;
  tithi: string;
  tithiEnd: string;
  nak: string;
  rahu: string;
  next: { label: string; time: string; when: string; Icon: typeof SunIcon };
};

function computeToday(loc: Loc): Today {
  const now = new Date();
  const p = calcForDate(now, loc?.lat, loc?.lng) as {
    masa: string; paksha: string; tithi: string; tithiEnd: string; nak: string; rahuKaal: string;
  };
  const times = computeSandhyaTimes(loc ?? undefined) as Record<string, Date>;
  const upcoming = SANDHYA.map((s) => ({ ...s, at: times[s.key] })).find((s) => s.at && s.at.getTime() > now.getTime());
  let next: Today["next"];
  if (upcoming) {
    const m = Math.round((upcoming.at.getTime() - now.getTime()) / 60000);
    next = { label: upcoming.label, time: fmt(upcoming.at), when: inLabel(m), Icon: upcoming.Icon };
  } else {
    // ఈరోజు మూడూ అయిపోయాయి: రేపు ప్రాతః (సూర్యోదయం రోజుకు ఒక నిమిషం లోపే మారుతుంది)
    const t = new Date(times.morning.getTime() + 864e5);
    next = { label: "రేపు ప్రాతః సంధ్య", time: fmt(t), when: "", Icon: MoonIcon };
  }
  return {
    date: now.toLocaleDateString("te-IN", { weekday: "long", day: "numeric", month: "long" }),
    masa: `${p.masa} · ${p.paksha}`,
    tithi: p.tithi,
    tithiEnd: p.tithiEnd,
    nak: p.nak,
    rahu: p.rahuKaal,
    next,
  };
}

export default function HeroBanner({ location = null }: { location?: Loc }) {
  // సర్వర్‌లో తేదీ, సమయం తెలియవు: పేజీ తెరిచాకే లెక్క (hydration తేడా రాకుండా)
  const [jayanti, setJayanti] = useState<JayantiState>(null);
  const [today, setToday] = useState<Today | null>(null);

  useEffect(() => {
    setJayanti(jayantiState(new Date()));
    const run = () => {
      try { setToday(computeToday(location)); } catch { /* లెక్క కుదరకపోతే పట్టీ దాచేస్తాం */ }
    };
    run();
    const t = window.setInterval(run, 60_000); // "45 నిమిషాల్లో" తాజాగా
    return () => window.clearInterval(t);
  }, [location]);

  const NextIcon = today?.next.Icon ?? SunIcon;

  return (
    <header className="hh" aria-labelledby="page-title" data-own-size>
      {jayanti && (
        <button type="button" className="hh-jayanti" onClick={() => openSection("yajnavalkya-namavali")}>
          <NamaskarIcon size={18} />
          <span>
            {jayanti === "today" ? "ఈరోజు" : "నిన్న"} శ్రీ యాజ్ఞవల్క్య మహర్షి జయంతి · <u>నామావళి (12 · 108)</u>
          </span>
        </button>
      )}

      <div className="hh-main">
        <div className="hh-intro">
          <h1 id="page-title" className="hh-title">వాజసనేయీ సంధ్యావందనం</h1>
          <p className="hh-sub">
            శుక్ల యజుర్వేద సంధ్యావందనం స్వరాలతో, నేటి పంచాంగం, సాధన — తెలుగులో, ఉచితంగా, ఆఫ్‌లైన్‌లో కూడా.
          </p>
          <Link href="/ritualsMantras/YajnavalkyaPrarthana" className="hh-cta">
            <SunriseIcon size={22} />
            సంధ్యావందనం ప్రారంభించండి
          </Link>
          <p className="hh-motto">సంధ్యావందనం చేయండి — చేయించండి — ఉపదేశించండి.</p>
        </div>

        <section className="hh-today" aria-labelledby="today-title">
          <h2 id="today-title" className="hh-today-h">
            ఈరోజు{today ? ` · ${today.date}` : ""}
          </h2>
          {today ? (
            <>
              <div className="hh-next">
                <span className="hh-next-icon" aria-hidden="true"><NextIcon size={24} /></span>
                <span>
                  <span className="hh-next-label">తదుపరి: {today.next.label}</span>
                  <span className="hh-next-time">
                    {today.next.time}
                    {today.next.when && <span className="hh-next-when">{today.next.when}</span>}
                  </span>
                </span>
              </div>
              <dl className="hh-facts">
                <div><dt>మాసం</dt><dd>{today.masa}</dd></div>
                <div><dt>తిథి</dt><dd>{today.tithi} <small>{today.tithiEnd}</small></dd></div>
                <div><dt>నక్షత్రం</dt><dd>{today.nak}</dd></div>
                <div><dt>రాహుకాలం</dt><dd>{today.rahu}</dd></div>
              </dl>
              <Link href="/panchangamu" className="hh-more">
                పూర్తి పంచాంగం <ArrowRightIcon size={16} />
              </Link>
              <p className="hh-loc">
                <MapIcon size={14} /> {location?.city || "హైదరాబాద్"} సూర్యోదయం ఆధారంగా
              </p>
            </>
          ) : (
            <p className="hh-loading" role="status">లెక్కిస్తోంది…</p>
          )}
        </section>
      </div>
    </header>
  );
}
