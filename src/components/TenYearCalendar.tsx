"use client";

// 10 సంవత్సరాల తెలుగు క్యాలెండర్ (2026–2035).
// ప్రతి రోజు సూర్యోదయ తిథి, నక్షత్రం — Rust/WebAssembly పంచాంగ engine తో (calcForDate లోపల).
// నెల మారిస్తే ఆ 28–31 రోజులే లెక్కిస్తుంది; ఏమీ server కి వెళ్ళదు.
import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { calcForDate } from "@/components/PanchangaCard";
import { loadPanchangWasm } from "@/lib/panchang/wasm";

const FIRST_YEAR = 2026;
const YEARS = Array.from({ length: 10 }, (_, i) => FIRST_YEAR + i);
const MONTHS = ["జనవరి", "ఫిబ్రవరి", "మార్చి", "ఏప్రిల్", "మే", "జూన్", "జూలై", "ఆగస్టు", "సెప్టెంబర్", "అక్టోబర్", "నవంబర్", "డిసెంబర్"];
const WEEK = ["ఆది", "సోమ", "మంగళ", "బుధ", "గురు", "శుక్ర", "శని"];

type Day = {
  date: Date;
  tithi: string;
  pakshaS: string;
  tithiEnd: string;
  nak: string;
  masa: string;
  mark: "ekadashi" | "purnima" | "amavasya" | null;
};

const iso = (d: Date) =>
  `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;

function monthDays(year: number, month: number): Day[] {
  const n = new Date(year, month + 1, 0).getDate();
  const out: Day[] = [];
  for (let d = 1; d <= n; d++) {
    const date = new Date(year, month, d);
    const p = calcForDate(date);
    const mark = p.tithi === "ఏకాదశి" ? "ekadashi" : p.tithi === "పౌర్ణమి" ? "purnima" : p.tithi === "అమావాస్య" ? "amavasya" : null;
    out.push({ date, tithi: p.tithi, pakshaS: p.pakshaS, tithiEnd: p.tithiEnd, nak: p.nak, masa: p.masa, mark });
  }
  return out;
}

const MARK_TE = { ekadashi: "ఏకాదశి", purnima: "పౌర్ణమి", amavasya: "అమావాస్య" } as const;

export default function TenYearCalendar() {
  const now = new Date();
  const startYear = Math.min(Math.max(now.getFullYear(), FIRST_YEAR), FIRST_YEAR + 9);
  const [year, setYear] = useState(startYear);
  const [month, setMonth] = useState(now.getFullYear() === startYear ? now.getMonth() : 0);
  const [engine, setEngine] = useState<"rust" | "ts" | null>(null);
  const [picked, setPicked] = useState<string | null>(null);

  // Rust engine ముందు; link లోని ?y=2027&m=3 చదవడం
  useEffect(() => {
    const q = new URLSearchParams(location.search);
    const y = Number(q.get("y"));
    const m = Number(q.get("m"));
    if (YEARS.includes(y)) setYear(y);
    if (m >= 1 && m <= 12) setMonth(m - 1);
    loadPanchangWasm().then((w) => setEngine(w ? "rust" : "ts"));
  }, []);

  // ఎంచుకున్న నెల link లో ఉండాలి (పంచుకోవడానికి)
  useEffect(() => {
    if (!engine) return;
    const u = new URL(location.href);
    u.searchParams.set("y", String(year));
    u.searchParams.set("m", String(month + 1));
    history.replaceState(null, "", u);
  }, [year, month, engine]);

  const days = useMemo(() => (engine ? monthDays(year, month) : []), [engine, year, month]);
  const lead = days.length ? days[0].date.getDay() : 0;
  const masas = Array.from(new Set(days.map((d) => d.masa)));
  const special = days.filter((d) => d.mark);
  const todayIso = iso(now);
  const pickedDay = days.find((d) => iso(d.date) === picked) ?? null;

  const step = (delta: number) => {
    let m = month + delta;
    let y = year;
    if (m < 0) { m = 11; y--; }
    if (m > 11) { m = 0; y++; }
    if (!YEARS.includes(y)) return;
    setYear(y);
    setMonth(m);
    setPicked(null);
  };

  return (
    <div className="cal-page">
      <h1 className="cal-title">10 సంవత్సరాల క్యాలెండర్</h1>
      <p className="cal-lead">
        {FIRST_YEAR}–{FIRST_YEAR + 9} · ప్రతి రోజు సూర్యోదయ తిథి, నక్షత్రం (హైదరాబాద్ సూర్యోదయం ఆధారంగా).
        {engine === "rust" && <span className="cal-engine"> Rust engine</span>}
      </p>

      <div className="cal-years" role="group" aria-label="సంవత్సరం">
        {YEARS.map((y) => (
          <button key={y} type="button" aria-pressed={y === year} onClick={() => { setYear(y); setPicked(null); }}>
            {y}
          </button>
        ))}
      </div>

      <div className="cal-bar">
        <button type="button" className="cal-step" onClick={() => step(-1)} disabled={year === FIRST_YEAR && month === 0} aria-label="మునుపటి నెల">‹</button>
        <label className="cal-month">
          <span className="sr-only">నెల</span>
          <select value={month} onChange={(e) => { setMonth(Number(e.target.value)); setPicked(null); }}>
            {MONTHS.map((m, i) => <option key={m} value={i}>{m}</option>)}
          </select>
          <strong>{year}</strong>
        </label>
        <button type="button" className="cal-step" onClick={() => step(1)} disabled={year === FIRST_YEAR + 9 && month === 11} aria-label="తదుపరి నెల">›</button>
      </div>
      {masas.length > 0 && <p className="cal-masa">{masas.join(" → ")}</p>}

      {!engine ? (
        <p className="cal-loading" role="status">లెక్కిస్తోంది…</p>
      ) : (
        <>
          <div className="cal-grid" role="group" aria-label={`${MONTHS[month]} ${year}`}>
            {WEEK.map((w, i) => <div key={w} className={i === 0 ? "cal-wd is-sun" : "cal-wd"} aria-hidden="true">{w}</div>)}
            {Array.from({ length: lead }, (_, i) => <div key={"e" + i} className="cal-empty" aria-hidden="true" />)}
            {days.map((d) => {
              const k = iso(d.date);
              const cls = ["cal-day", d.mark && `is-${d.mark}`, d.date.getDay() === 0 && "is-sun", k === todayIso && "is-today", k === picked && "is-picked"].filter(Boolean).join(" ");
              return (
                <button key={k} type="button" className={cls} aria-pressed={k === picked} onClick={() => setPicked(k === picked ? null : k)} aria-label={`${d.date.getDate()} ${MONTHS[month]}, ${WEEK[d.date.getDay()]}వారం, ${d.pakshaS} ${d.tithi}, ${d.nak}`}>
                  <span className="cal-num">{d.date.getDate()}</span>
                  <span className="cal-wday">{WEEK[d.date.getDay()]}</span>
                  <span className="cal-tithi">{d.pakshaS} {d.tithi}</span>
                  <span className="cal-nak">{d.nak}</span>
                </button>
              );
            })}
          </div>

          {pickedDay && (
            <div className="cal-detail" aria-live="polite">
              <strong>{pickedDay.date.getDate()} {MONTHS[month]} {year}, {WEEK[pickedDay.date.getDay()]}వారం</strong>
              <p>{pickedDay.masa} · {pickedDay.pakshaS} {pickedDay.tithi} ({pickedDay.tithiEnd}) · {pickedDay.nak}</p>
              <Link href={`/panchangamu?date=${iso(pickedDay.date)}`}>పూర్తి పంచాంగం →</Link>
            </div>
          )}

          {special.length > 0 && (
            <section className="cal-special" aria-labelledby="cal-special-h">
              <h2 id="cal-special-h">ఈ నెల ముఖ్య తిథులు</h2>
              <ul>
                {special.map((d) => (
                  <li key={iso(d.date)} className={`is-${d.mark}`}>
                    <span>{d.date.getDate()} {MONTHS[month]}, {WEEK[d.date.getDay()]}</span>
                    <span>{d.pakshaS} {MARK_TE[d.mark!]} · {d.masa}</span>
                  </li>
                ))}
              </ul>
            </section>
          )}

          <p className="cal-note">
            ఇవి సూర్యోదయ తిథులు. పండుగ, వ్రతం తేదీలకు మధ్యాహ్న, ప్రదోష వంటి కాల నియమాలు వేరు —{" "}
            <Link href="/festivals">పండుగల క్యాలెండర్</Link> చూడండి.
          </p>
        </>
      )}
    </div>
  );
}
