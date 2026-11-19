"use client";

// సాధన చిత్రాలు: ఎన్ని రోజులు చేశారు, ఏ సంధ్యలు, ఏ నెలలో ఎక్కువ.
// Data మొత్తం ఈ పరికరంలోని localStorage నుంచే; ఏ library, ఏ server లేదు — చిన్న SVG / CSS మాత్రమే.
import { useMemo } from "react";

type SessionKey = "morning" | "noon" | "evening";
type DaySessions = Partial<Record<SessionKey, number>>;
type SessionsByDate = Record<string, DaySessions>;

const SESSIONS: { key: SessionKey; label: string; color: string }[] = [
  { key: "morning", label: "ఉదయం", color: "#c2410c" },
  { key: "noon", label: "మధ్యాహ్నం", color: "#a16207" },
  { key: "evening", label: "సాయంత్రం", color: "#3730a3" },
];
const MONTHS = ["జన", "ఫిబ్ర", "మార్చి", "ఏప్రి", "మే", "జూన్", "జూలై", "ఆగ", "సెప్టె", "అక్టో", "నవం", "డిసెం"];
const MONTHS_FULL = ["జనవరి", "ఫిబ్రవరి", "మార్చి", "ఏప్రిల్", "మే", "జూన్", "జూలై", "ఆగస్టు", "సెప్టెంబర్", "అక్టోబర్", "నవంబర్", "డిసెంబర్"];

const keyOf = (d: Date) =>
  `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
/** ఆ రోజు ఎన్ని సంధ్యలు చేశారు (0–3) */
const doneCount = (day?: DaySessions) => SESSIONS.filter((s) => (day?.[s.key] ?? 0) > 0).length;
const japaTotal = (day?: DaySessions) => SESSIONS.reduce((a, s) => a + (day?.[s.key] ?? 0), 0);

function longestStreak(sessions: SessionsByDate, year: number) {
  let best = 0;
  let run = 0;
  for (let d = new Date(year, 0, 1); d.getFullYear() === year; d.setDate(d.getDate() + 1)) {
    if (doneCount(sessions[keyOf(d)]) > 0) best = Math.max(best, ++run);
    else run = 0;
  }
  return best;
}

export default function SadhanaCharts({
  sessions,
  year,
  onPickDate,
}: {
  sessions: SessionsByDate;
  year: number;
  onPickDate?: (d: Date) => void;
}) {
  const stats = useMemo(() => {
    const perMonth = Array.from({ length: 12 }, () => ({ days: 0, full: 0 }));
    let days = 0;
    let full = 0;
    let japa = 0;
    const bySession = { morning: 0, noon: 0, evening: 0 } as Record<SessionKey, number>;
    for (const [k, day] of Object.entries(sessions)) {
      if (!k.startsWith(String(year))) continue;
      const c = doneCount(day);
      if (!c) continue;
      const m = Number(k.slice(5, 7)) - 1;
      days++;
      perMonth[m].days++;
      if (c === 3) { full++; perMonth[m].full++; }
      japa += japaTotal(day);
      SESSIONS.forEach((s) => { if ((day[s.key] ?? 0) > 0) bySession[s.key]++; });
    }
    return { perMonth, days, full, japa, bySession, best: longestStreak(sessions, year) };
  }, [sessions, year]);

  // చివరి 30 రోజులు (ఈరోజుతో కలిపి)
  const last30 = useMemo(() => {
    const out: { date: Date; day?: DaySessions }[] = [];
    const t = new Date();
    for (let i = 29; i >= 0; i--) {
      const d = new Date(t.getFullYear(), t.getMonth(), t.getDate() - i);
      out.push({ date: d, day: sessions[keyOf(d)] });
    }
    return out;
  }, [sessions]);
  const max30 = Math.max(1, ...last30.map((x) => japaTotal(x.day)));
  const days30 = last30.filter((x) => doneCount(x.day) > 0).length;

  const today = new Date();
  const daysSoFar = year === today.getFullYear()
    ? Math.floor((Date.UTC(year, today.getMonth(), today.getDate()) - Date.UTC(year, 0, 1)) / 864e5) + 1
    : new Date(year, 1, 29).getDate() === 29 ? 366 : 365;
  const pct = Math.round((stats.days / daysSoFar) * 100);
  const maxMonth = Math.max(1, ...stats.perMonth.map((m) => m.days));

  if (stats.days === 0 && days30 === 0) {
    return (
      <section className="sc-wrap" aria-labelledby="sc-h" data-own-size>
        <h2 id="sc-h" className="sc-h">{year} సాధన చిత్రం</h2>
        <p className="sc-empty">ఇంకా నమోదు లేదు. కింద జపాల లెక్క సేవ్ చేస్తే, ఇక్కడ మీ రోజులు చిత్రంగా కనిపిస్తాయి.</p>
      </section>
    );
  }

  return (
    <section className="sc-wrap" aria-labelledby="sc-h" data-own-size>
      <h2 id="sc-h" className="sc-h">{year} సాధన చిత్రం</h2>

      {/* 1. ముఖ్య సంఖ్యలు */}
      <div className="sc-stats">
        <div className="sc-stat sc-ring">
          <svg viewBox="0 0 42 42" aria-hidden="true">
            <circle cx="21" cy="21" r="16" className="sc-ring-bg" />
            <circle cx="21" cy="21" r="16" className="sc-ring-fg" strokeDasharray={`${pct} ${100 - pct}`} pathLength={100} />
          </svg>
          <div>
            <strong>{stats.days} / {daysSoFar}</strong>
            <span>సాధన చేసిన రోజులు ({pct}%)</span>
          </div>
        </div>
        <div className="sc-stat"><strong>{stats.full}</strong><span>మూడు సంధ్యలూ పూర్తి</span></div>
        <div className="sc-stat"><strong>{stats.best}</strong><span>అత్యధిక వరుస రోజులు</span></div>
        <div className="sc-stat"><strong>{stats.japa.toLocaleString("en-IN")}</strong><span>ఈ ఏడాది జపాలు</span></div>
      </div>

      {/* 2. సంవత్సరం మొత్తం: నెలకో గడి, రోజుకో చుక్క */}
      <h3 className="sc-sub">రోజు వారీగా</h3>
      <div className="sc-legend" aria-hidden="true">
        <span><i className="sc-l0" /> లేదు</span>
        <span><i className="sc-l1" /> 1 సంధ్య</span>
        <span><i className="sc-l2" /> 2</span>
        <span><i className="sc-l3" /> 3 (పూర్తి)</span>
      </div>
      <div className="sc-year">
        {stats.perMonth.map((m, mi) => {
          const lead = new Date(year, mi, 1).getDay();
          const n = new Date(year, mi + 1, 0).getDate();
          return (
            <div key={mi} className="sc-month">
              <p className="sc-month-h">
                {MONTHS[mi]} <span>{m.days ? `${m.days} రో` : ""}</span>
              </p>
              <div className="sc-dots" role="img" aria-label={`${MONTHS_FULL[mi]}: ${m.days} రోజులు సాధన, ${m.full} రోజులు మూడు సంధ్యలూ`}>
                {Array.from({ length: lead }, (_, i) => <span key={"e" + i} className="sc-dot is-blank" />)}
                {Array.from({ length: n }, (_, i) => {
                  const d = new Date(year, mi, i + 1);
                  const k = keyOf(d);
                  const c = doneCount(sessions[k]);
                  const future = d > today;
                  return (
                    <span
                      key={k}
                      className={`sc-dot sc-l${c}${future ? " is-future" : ""}${k === keyOf(today) ? " is-today" : ""}`}
                      title={`${i + 1} ${MONTHS_FULL[mi]}: ${c ? `${c} సంధ్యలు, ${japaTotal(sessions[k])} జపాలు` : "లేదు"}`}
                      onClick={onPickDate && !future ? () => onPickDate(d) : undefined}
                    />
                  );
                })}
              </div>
            </div>
          );
        })}
      </div>

      {/* 3. చివరి 30 రోజులు: ఏ సంధ్యలో ఎన్ని జపాలు */}
      <h3 className="sc-sub">చివరి 30 రోజులు <span>· {days30} రోజులు</span></h3>
      <svg
        className="sc-bars"
        viewBox="0 0 320 130"
        role="img"
        aria-label={`చివరి 30 రోజుల్లో ${days30} రోజులు సాధన. ఒక రోజులో అత్యధికం ${max30} జపాలు.`}
      >
        <line x1="28" y1="110" x2="318" y2="110" className="sc-axis" />
        <text x="25" y="16" className="sc-tick" textAnchor="end">{max30}</text>
        <text x="25" y="112" className="sc-tick" textAnchor="end">0</text>
        {last30.map(({ date, day }, i) => {
          const x = 30 + i * 9.6;
          let y = 110;
          return (
            <g key={keyOf(date)}>
              <title>{`${date.getDate()} ${MONTHS_FULL[date.getMonth()]}: ${japaTotal(day)} జపాలు`}</title>
              {SESSIONS.map((s) => {
                const v = day?.[s.key] ?? 0;
                if (!v) return null;
                const h = (v / max30) * 96;
                y -= h;
                return <rect key={s.key} x={x} y={y} width="7.2" height={h} fill={s.color} rx="1" />;
              })}
              {((i % 7 === 0 && i < 28) || i === 29) && (
                <text x={i === 29 ? x + 7.5 : x} y="124" className="sc-tick" textAnchor={i === 29 ? "end" : "start"}>
                  {i === 29 ? "ఈరోజు" : `${date.getDate()}/${date.getMonth() + 1}`}
                </text>
              )}
            </g>
          );
        })}
      </svg>
      <div className="sc-legend" aria-hidden="true">
        {SESSIONS.map((s) => <span key={s.key}><i style={{ background: s.color }} /> {s.label}</span>)}
      </div>

      {/* 4. నెలకు ఎన్ని రోజులు + ఏ సంధ్య ఎక్కువ */}
      <div className="sc-two">
        <div>
          <h3 className="sc-sub">నెలకు సాధన రోజులు</h3>
          <ul className="sc-hbars">
            {stats.perMonth.map((m, mi) => (
              <li key={mi}>
                <span className="sc-hb-l">{MONTHS[mi]}</span>
                <span className="sc-hb-track"><span className="sc-hb-fill" style={{ width: `${(m.days / maxMonth) * 100}%` }} /></span>
                <span className="sc-hb-v">{m.days}</span>
              </li>
            ))}
          </ul>
        </div>
        <div>
          <h3 className="sc-sub">సంధ్య వారీగా (రోజులు)</h3>
          <ul className="sc-hbars">
            {SESSIONS.map((s) => (
              <li key={s.key}>
                <span className="sc-hb-l">{s.label}</span>
                <span className="sc-hb-track">
                  <span className="sc-hb-fill" style={{ width: `${(stats.bySession[s.key] / Math.max(1, stats.days)) * 100}%`, background: s.color }} />
                </span>
                <span className="sc-hb-v">{stats.bySession[s.key]}</span>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  );
}
