"use client";

// మన తిథులు: పుట్టినరోజు, పెళ్ళిరోజు, పెద్దల స్మరణ, ఇతర శుభదినాలు — తెలుగు తిథి ప్రకారం
// ఏ సంవత్సరం నుంచైనా ఎన్ని సంవత్సరాలకైనా తేదీలు · ఫోన్ calendar లోకి (.ics) · backup / restore.
// అన్నీ ఈ పరికరంలోనే — పేర్లు, తేదీలు ఏ server కీ వెళ్ళవు.
import { useEffect, useId, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { calcForDate, tithiAtTime } from "@/components/PanchangaCard";
import { loadPanchangWasm } from "@/lib/panchang/wasm";
import {
  MASAS, PAKSHAS, TITHIS_15, KINDS, KIND_ORDER, tithiName, tithiDates, tithiFromDate, kindOf,
  savedLocation, loadEntries, saveEntries,
  type TithiEntry, type TithiDate, type TithiKind, type Loc,
} from "@/lib/family/tithulu";
import { buildIcs, downloadText, type IcsEvent } from "@/lib/family/ics";
import { backupSummary, makeBackup, readBackup, applyBackup, type BackupFile } from "@/lib/family/backup";

const WEEK = ["ఆదివారం", "సోమవారం", "మంగళవారం", "బుధవారం", "గురువారం", "శుక్రవారం", "శనివారం"];
const MONTHS = ["జనవరి", "ఫిబ్రవరి", "మార్చి", "ఏప్రిల్", "మే", "జూన్", "జూలై", "ఆగస్టు", "సెప్టెంబర్", "అక్టోబర్", "నవంబర్", "డిసెంబర్"];
/** ఎన్ని సంవత్సరాలు చూపించాలి */
const SPANS = [1, 5, 10, 20, 30];

const fmtDate = (d: Date) => `${d.getDate()} ${MONTHS[d.getMonth()]} ${d.getFullYear()}, ${WEEK[d.getDay()]}`;
const iso = (d: Date) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
const entryLabel = (e: Pick<TithiEntry, "masa" | "paksha" | "tithi">) =>
  `${MASAS[e.masa]} ${PAKSHAS[e.paksha]} ${tithiName(e.paksha, e.tithi)}`;
const daysUntil = (d: Date) => {
  const t = new Date();
  return Math.round((new Date(d.getFullYear(), d.getMonth(), d.getDate()).getTime() - new Date(t.getFullYear(), t.getMonth(), t.getDate()).getTime()) / 864e5);
};
/** లెక్క పూర్తయ్యేలోపు పేజీ బిగుసుకోకుండా */
const later = <T,>(fn: () => T) => new Promise<T>((res) => setTimeout(() => res(fn()), 20));

type Range = { from: number; span: number };
const rangeEnd = (r: Range) => r.from + r.span - 1;
const rangeLabel = (r: Range) => (r.span === 1 ? `${r.from}` : `${r.from}–${rangeEnd(r)}`);

export default function TithuluPage() {
  const [ready, setReady] = useState(false);
  const [loc, setLoc] = useState<Loc>(null);
  const [entries, setEntries] = useState<TithiEntry[]>([]);
  // ఈ సంవత్సరం నుంచి 10 సంవత్సరాలు; ఏ సంవత్సరం నుంచైనా మార్చుకోవచ్చు
  const [range, setRange] = useState<Range>(() => ({ from: new Date().getFullYear(), span: 10 }));
  const [dates, setDates] = useState<Record<string, TithiDate[]>>({});
  const rangeKey = `${range.from}+${range.span}`;

  useEffect(() => {
    setLoc(savedLocation());
    setEntries(loadEntries());
    loadPanchangWasm().finally(() => setReady(true));
  }, []);

  // ప్రతి తిథికి ఎంచుకున్న కాలంలో తేదీలు (ఒక్కొక్కటిగా, పేజీ బిగుసుకోకుండా)
  useEffect(() => {
    if (!ready) return;
    let stop = false;
    (async () => {
      for (const e of entries) {
        if (stop) return;
        const k = `${e.id}@${rangeKey}`;
        if (dates[k]) continue;
        const list = await later(() => tithiDates(e, range.from, rangeEnd(range), loc));
        if (!stop) setDates((m) => ({ ...m, [k]: list }));
      }
    })();
    return () => { stop = true; };
  }, [ready, entries, loc, dates, range, rangeKey]);

  const update = (list: TithiEntry[]) => {
    setEntries(list);
    saveEntries(list);
  };
  const datesOf = (e: TithiEntry) => dates[`${e.id}@${rangeKey}`];

  return (
    <div className="fam" data-own-size>
      <h1 className="fam-title">🌼 మన తిథులు</h1>
      <p className="fam-lead">
        పుట్టినరోజు, పెళ్ళిరోజు, పెద్దల స్మరణ — తెలుగు తిథి ప్రకారం ప్రతి సంవత్సరం ఏ తేదీకి వస్తుందో తెలుసుకోండి.
        ఫోన్ calendar లోకి గుర్తులు, backup కూడా. పేర్లు, తేదీలు ఏ server కీ వెళ్ళవు.
      </p>

      <RangePicker range={range} onChange={setRange} />
      <TithiSection ready={ready} loc={loc} range={range} entries={entries} datesOf={datesOf} onChange={update} />
      <CalendarSection ready={ready} loc={loc} range={range} entries={entries} datesOf={datesOf} />
      <BackupSection changeKey={entries.length} />
    </div>
  );
}

/* ───────────── కాలం: ఏ సంవత్సరం నుంచి, ఎన్ని సంవత్సరాలు ───────────── */

function RangePicker({ range, onChange }: { range: Range; onChange: (r: Range) => void }) {
  const ids = useId();
  const now = new Date().getFullYear();
  // గతం (పాత తేదీలు సరిచూసుకోవడానికి) నుంచి భవిష్యత్తు వరకు
  const years = useMemo(() => Array.from({ length: 81 }, (_, i) => now - 30 + i), [now]);
  return (
    <div className="fam-range" role="group" aria-labelledby={`${ids}-l`}>
      <span id={`${ids}-l`} className="fam-range-label">ఏ కాలానికి:</span>
      <label className="fam-field">
        <span>నుంచి</span>
        <select value={range.from} onChange={(e) => onChange({ ...range, from: Number(e.target.value) })}>
          {years.map((y) => <option key={y} value={y}>{y}{y === now ? " (ఈ ఏడాది)" : ""}</option>)}
        </select>
      </label>
      <label className="fam-field">
        <span>ఎన్ని సంవత్సరాలు</span>
        <select value={range.span} onChange={(e) => onChange({ ...range, span: Number(e.target.value) })}>
          {SPANS.map((n) => <option key={n} value={n}>{n}</option>)}
        </select>
      </label>
      {range.from !== now && (
        <button type="button" className="fam-btn" onClick={() => onChange({ ...range, from: now })}>ఈ ఏడాది నుంచి</button>
      )}
    </div>
  );
}

/* ───────────── 1. మన తిథులు ───────────── */

function TithiSection({
  ready, loc, range, entries, datesOf, onChange,
}: {
  ready: boolean; loc: Loc; range: Range; entries: TithiEntry[];
  datesOf: (e: TithiEntry) => TithiDate[] | undefined; onChange: (l: TithiEntry[]) => void;
}) {
  const ids = useId();
  const [kind, setKind] = useState<TithiKind>("janma");
  const [name, setName] = useState("");
  const [masa, setMasa] = useState(0);
  const [paksha, setPaksha] = useState(0);
  const [tithi, setTithi] = useState(0);
  const [fromDate, setFromDate] = useState("");
  const [fromTime, setFromTime] = useState("");
  const [found, setFound] = useState<{ label: string; adhika: boolean } | null>(null);
  const [open, setOpen] = useState<string | null>(null);
  const [confirmDel, setConfirmDel] = useState<string | null>(null);
  const K = KINDS[kind];

  const add = () => {
    const e: TithiEntry = { id: Date.now().toString(36), name: name.trim() || K.short, kind, masa, paksha, tithi };
    onChange([...entries, e]);
    setName("");
    setFound(null);
  };

  const findTithi = () => {
    const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(fromDate);
    if (!m) return;
    const d = new Date(Number(m[1]), Number(m[2]) - 1, Number(m[3]));
    const t = /^(\d{2}):(\d{2})$/.exec(fromTime);
    const r = tithiFromDate(d, t ? Number(t[1]) + Number(t[2]) / 60 : null, loc, kind);
    setMasa(r.masa);
    setPaksha(r.paksha);
    setTithi(r.tithi);
    setFound({ label: entryLabel(r), adhika: r.adhika });
  };

  return (
    <section className="fam-card" aria-labelledby={`${ids}-h`}>
      <h2 id={`${ids}-h`} className="fam-h2">📿 తిథి జోడించండి</h2>
      <p className="fam-help">
        మాసం, పక్షం, తిథి ఒక్కసారి ఇవ్వండి — {rangeLabel(range)} లో ప్రతి సంవత్సరం ఏ తేదీకి వస్తుందో చూపిస్తుంది.
      </p>

      <fieldset className="fam-kinds">
        <legend>ఏ తిథి</legend>
        {KIND_ORDER.map((k) => (
          <label key={k} className={`fam-kind${kind === k ? " is-on" : ""}`}>
            <input type="radio" name={`${ids}-kind`} value={k} checked={kind === k} onChange={() => { setKind(k); setFound(null); }} />
            <span aria-hidden="true">{KINDS[k].icon}</span> {KINDS[k].label}
          </label>
        ))}
      </fieldset>

      <div className="fam-form">
        <label className="fam-field fam-wide">
          <span>ఎవరి కోసం (ఐచ్ఛికం)</span>
          <input value={name} onChange={(e) => setName(e.target.value)} placeholder={K.whoHint} maxLength={40} />
        </label>
        <label className="fam-field">
          <span>మాసం</span>
          <select value={masa} onChange={(e) => setMasa(Number(e.target.value))}>
            {MASAS.map((m, i) => <option key={m} value={i}>{m}</option>)}
          </select>
        </label>
        <label className="fam-field">
          <span>పక్షం</span>
          <select value={paksha} onChange={(e) => setPaksha(Number(e.target.value))}>
            {PAKSHAS.map((p, i) => <option key={p} value={i}>{p} పక్షం</option>)}
          </select>
        </label>
        <label className="fam-field">
          <span>తిథి</span>
          <select value={tithi} onChange={(e) => setTithi(Number(e.target.value))}>
            {[...TITHIS_15, tithiName(paksha, 14)].map((t, i) => <option key={i} value={i}>{t}</option>)}
          </select>
        </label>
        <button type="button" className="fam-btn fam-primary" onClick={add} disabled={!ready}>
          ＋ జోడించు
        </button>
      </div>

      <details className="fam-details">
        <summary>తిథి తెలియదా? {K.fromDate} నుంచి కనుక్కోండి</summary>
        <div className="fam-form">
          <label className="fam-field">
            <span>{K.fromDate}</span>
            <input type="date" value={fromDate} onChange={(e) => setFromDate(e.target.value)} min="1900-01-01" max={iso(new Date())} />
          </label>
          <label className="fam-field">
            <span>సమయం (తెలిస్తే)</span>
            <input type="time" value={fromTime} onChange={(e) => setFromTime(e.target.value)} />
          </label>
          <button type="button" className="fam-btn" onClick={findTithi} disabled={!ready || !fromDate}>
            తిథి కనుక్కో
          </button>
        </div>
        {found && (
          <p className="fam-found" role="status">
            ఆ సమయంలో తిథి: <strong>{found.label}</strong>
            {found.adhika && " (అధిక మాసం — ప్రతి ఏడాది నిజ మాసంలో వస్తుంది)"} — పైన నింపాను, సరిచూసుకుని &quot;జోడించు&quot; నొక్కండి.
          </p>
        )}
        <p className="fam-small">
          సమయం ఇవ్వకపోతే {K.rule === "udaya" ? "ఆ రోజు సూర్యోదయ సమయంలో ఉన్న" : "ఆ రోజు మధ్యాహ్నం 12 గంటల"} తిథి తీసుకుంటాను.
        </p>
      </details>

      {entries.length > 0 && (
        <ul className="fam-list">
          {entries.map((e) => {
            const k = KINDS[kindOf(e)];
            const list = datesOf(e);
            const next = list?.find((x) => x.date && daysUntil(x.date) >= 0);
            const n = next?.date ? daysUntil(next.date) : null;
            return (
              <li key={e.id} className="fam-entry">
                <div className="fam-entry-head">
                  <div>
                    <p className="fam-entry-name"><span aria-hidden="true">{k.icon}</span> {e.name}</p>
                    <p className="fam-entry-tithi">{k.short} · {entryLabel(e)}</p>
                  </div>
                  {confirmDel === e.id ? (
                    <span className="fam-del-confirm">
                      <button type="button" className="fam-btn fam-danger" onClick={() => { onChange(entries.filter((x) => x.id !== e.id)); setConfirmDel(null); }}>తీసేయి</button>
                      <button type="button" className="fam-btn" onClick={() => setConfirmDel(null)}>వద్దు</button>
                    </span>
                  ) : (
                    <button type="button" className="fam-icon-btn" aria-label={`${e.name} తీసేయి`} onClick={() => setConfirmDel(e.id)}>✕</button>
                  )}
                </div>

                {!list ? (
                  <p className="fam-small" role="status">లెక్కిస్తోంది…</p>
                ) : next?.date ? (
                  <p className="fam-next">
                    తదుపరి: <strong>{fmtDate(next.date)}</strong>
                    <span className="fam-in">{n === 0 ? "ఈరోజే" : n === 1 ? "రేపు" : `${n} రోజుల్లో`}</span>
                  </p>
                ) : (
                  <p className="fam-small">{rangeLabel(range)} లో రాబోయే తేదీ లేదు.</p>
                )}
                {next?.note && <p className="fam-warn">⚠ {next.note}</p>}

                {list && list.length > 0 && (
                  <>
                    <button type="button" className="fam-link" aria-expanded={open === e.id} onClick={() => setOpen(open === e.id ? null : e.id)}>
                      {open === e.id ? "▲ దాచు" : `▼ ${rangeLabel(range)} అన్ని తేదీలు`}
                    </button>
                    {open === e.id && (
                      <table className="fam-table">
                        <thead><tr><th scope="col">సంవత్సరం</th><th scope="col">తేదీ</th></tr></thead>
                        <tbody>
                          {list.map((x, i) => (
                            <tr key={i} className={x.date && next?.date && iso(x.date) === iso(next.date) ? "is-next" : ""}>
                              <td>{x.year}</td>
                              <td>
                                {x.date ? (
                                  <Link href={`/panchangamu?date=${iso(x.date)}`}>{fmtDate(x.date)}</Link>
                                ) : "—"}
                                {x.note && <span className="fam-warn-inline"> ⚠ {x.note}</span>}
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    )}
                  </>
                )}
              </li>
            );
          })}
        </ul>
      )}

      <p className="fam-small">
        నియమం: జన్మ, వివాహ, ఇతర తిథులు <strong>సూర్యోదయ తిథి</strong> ప్రకారం (రెండు రోజులూ ఉంటే మొదటి రోజు).
        పెద్దల స్మరణ తిథి <strong>అపరాహ్ణ కాలంలో</strong> (పగలు 5 భాగాల్లో 4వది) ఉన్న రోజు; రెండు రోజులూ ఉంటే ఎక్కువ సేపు ఉన్న రోజు.
        అధిక మాసం వస్తే నిజ మాసంలోనే. {loc?.city ? `${loc.city} ఆధారంగా` : "హైదరాబాద్ సూర్యోదయం ఆధారంగా"} లెక్కించినది —
        మీ కుటుంబ సంప్రదాయం, పురోహితుని నిర్ణయమే ప్రధానం.
      </p>
    </section>
  );
}

/* ───────────── 2. ఫోన్ calendar (.ics) ───────────── */

type Extra = "ekadashi" | "purnima" | "amavasya";
type CalKind = "tithulu" | Extra;
const KIND_TE: Record<Extra, string> = { ekadashi: "ఏకాదశి", purnima: "పౌర్ణమి", amavasya: "అమావాస్య" };
const TARGETS: Record<Extra, number[]> = { ekadashi: [10, 25], purnima: [14], amavasya: [29] };

/**
 * సూర్యోదయ తిథి ప్రకారం (10 సం. క్యాలెండర్ లాగే). రెండు సూర్యోదయాల్లో వస్తే మొదటి రోజు.
 * ఏ సూర్యోదయాన్నీ తాకని తిథి (క్షయం) ని వదలకుండా, అది నడిచిన రోజున "తిథి క్షయం" అని చూపిస్తాం.
 */
function tithiDays(year: number, kinds: Extra[], loc: Loc): IcsEvent[] {
  const out: IcsEvent[] = [];
  const srIdx = (d: Date) => {
    const p = calcForDate(d, loc?.lat, loc?.lng) as { srH: number; masa: string };
    const at = new Date(d.getFullYear(), d.getMonth(), d.getDate(), 0, 0, 0);
    return { t: tithiAtTime(new Date(at.getTime() + p.srH * 3600000)).tIdx, masa: p.masa };
  };
  let prev = srIdx(new Date(year, 0, 0));
  let cur = srIdx(new Date(year, 0, 1));
  for (let d = new Date(year, 0, 1); d.getFullYear() === year; d.setDate(d.getDate() + 1)) {
    const next = srIdx(new Date(d.getFullYear(), d.getMonth(), d.getDate() + 1));
    for (const k of kinds) {
      for (const T of TARGETS[k]) {
        const starts = cur.t === T && prev.t !== T;
        // ఈ రోజు సూర్యోదయం T కి ముందు తిథి, రేపు సూర్యోదయం T తర్వాతిది → T ఈ రోజే మొదలై ముగిసింది
        const kshaya = (T - cur.t + 30) % 30 === 1 && (next.t - cur.t + 30) % 30 === 2;
        if (!starts && !kshaya) continue;
        const pk = T < 15 ? "శుక్ల" : "కృష్ణ";
        out.push({
          uid: `${k}-${iso(d)}`,
          date: new Date(d),
          title: `${k === "ekadashi" ? `${pk} ` : ""}${KIND_TE[k]}${kshaya ? " (తిథి క్షయం)" : ""} · ${cur.masa}`,
          description: kshaya
            ? "ఈ తిథి ఏ సూర్యోదయాన్నీ తాకలేదు — వ్రత దినం కోసం పండుగల క్యాలెండర్ / పురోహితుని చూడండి"
            : "సూర్యోదయ తిథి ప్రకారం — వాజసనేయీ సంధ్యావందనం",
        });
      }
    }
    prev = cur;
    cur = next;
  }
  return out;
}

function CalendarSection({ ready, loc, range, entries, datesOf }: {
  ready: boolean; loc: Loc; range: Range; entries: TithiEntry[]; datesOf: (e: TithiEntry) => TithiDate[] | undefined;
}) {
  const ids = useId();
  const years = useMemo(() => Array.from({ length: range.span }, (_, i) => range.from + i), [range]);
  const [year, setYear] = useState<number | "all">("all");
  const [kinds, setKinds] = useState<Record<CalKind, boolean>>({ tithulu: true, ekadashi: true, purnima: false, amavasya: false });
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState<string | null>(null);
  const tithuluReady = entries.every((e) => datesOf(e));

  // కాలం మారితే ఎంచుకున్న సంవత్సరం ఆ కాలంలో లేకపోతే "అన్నీ"
  useEffect(() => {
    if (year !== "all" && !years.includes(year)) setYear("all");
  }, [years, year]);

  const make = async () => {
    setBusy(true);
    setMsg(null);
    const yrs = year === "all" ? years : [year];
    const events: IcsEvent[] = [];
    if (kinds.tithulu) {
      for (const e of entries) {
        const k = KINDS[kindOf(e)];
        for (const x of datesOf(e) ?? []) {
          if (!x.date || !yrs.includes(x.date.getFullYear())) continue;
          events.push({
            uid: `tithi-${e.id}-${iso(x.date)}`,
            date: x.date,
            title: `${k.icon} ${k.title(e.name)} (${entryLabel(e)})`,
            description: x.note ? x.note : `${k.rule === "udaya" ? "సూర్యోదయ" : "అపరాహ్ణ"} తిథి ప్రకారం — వాజసనేయీ సంధ్యావందనం`,
            remindDayBefore: true,
          });
        }
      }
    }
    const tk = (["ekadashi", "purnima", "amavasya"] as const).filter((k) => kinds[k]);
    if (tk.length) for (const y of yrs) events.push(...(await later(() => tithiDays(y, [...tk], loc))));
    events.sort((a, b) => a.date.getTime() - b.date.getTime());
    if (!events.length) {
      setMsg("ఎంచుకున్న వాటిలో ఏ తేదీలూ లేవు.");
    } else {
      downloadText(buildIcs(events), `vajasaneya-tithulu-${year === "all" ? rangeLabel(range) : year}.ics`, "text/calendar;charset=utf-8");
      setMsg(`${events.length} గుర్తులతో file తయారైంది. దాన్ని తెరిస్తే మీ calendar లోకి చేరుతాయి.`);
    }
    setBusy(false);
  };

  const box = (k: CalKind, label: string) => (
    <label className="fam-check">
      <input type="checkbox" checked={kinds[k]} onChange={(e) => setKinds({ ...kinds, [k]: e.target.checked })} />
      {label}
    </label>
  );

  return (
    <section className="fam-card" aria-labelledby={`${ids}-h`}>
      <h2 id={`${ids}-h`} className="fam-h2">📅 ఫోన్ calendar లోకి</h2>
      <p className="fam-help">ఒక file డౌన్‌లోడ్ అవుతుంది. దాన్ని తెరిస్తే Google / ఫోన్ calendar లోకి చేరుతాయి — గుర్తులు అక్కడి నుంచే వస్తాయి.</p>

      <div className="fam-form">
        <label className="fam-field">
          <span>సంవత్సరం</span>
          <select value={year} onChange={(e) => setYear(e.target.value === "all" ? "all" : Number(e.target.value))}>
            {years.length > 1 && <option value="all">{rangeLabel(range)} అన్నీ</option>}
            {years.map((y) => <option key={y} value={y}>{y}</option>)}
          </select>
        </label>
        <fieldset className="fam-checks">
          <legend>ఏవి</legend>
          {box("tithulu", `మన తిథులు (${entries.length})`)}
          {box("ekadashi", "ఏకాదశులు")}
          {box("purnima", "పౌర్ణమిలు")}
          {box("amavasya", "అమావాస్యలు")}
        </fieldset>
        <button type="button" className="fam-btn fam-primary" onClick={make} disabled={!ready || busy || (kinds.tithulu && !tithuluReady)}>
          {busy ? "తయారవుతోంది…" : "⬇ calendar file"}
        </button>
      </div>
      {msg && <p className="fam-found" role="status">{msg}</p>}
      <p className="fam-small">
        మన తిథులకు ముందు రోజు సాయంత్రం గుర్తు వస్తుంది. ఏకాదశి / పౌర్ణమి / అమావాస్య సూర్యోదయ తిథి ప్రకారం;
        వ్రత నిర్ణయానికి <Link href="/festivals">పండుగల క్యాలెండర్</Link> చూడండి.
      </p>
    </section>
  );
}

/* ───────────── 3. Backup / restore ───────────── */

function BackupSection({ changeKey }: { changeKey: number }) {
  const ids = useId();
  const fileRef = useRef<HTMLInputElement>(null);
  const [summary, setSummary] = useState<string[]>([]);
  const [pending, setPending] = useState<BackupFile | null>(null);
  const [msg, setMsg] = useState<{ ok: boolean; text: string } | null>(null);

  // ఈ పేజీలో తిథి జోడించినా / వేరే tab లో మార్చినా జాబితా తాజాగా
  useEffect(() => {
    const refresh = () => setSummary(backupSummary());
    refresh();
    window.addEventListener("focus", refresh);
    return () => window.removeEventListener("focus", refresh);
  }, [changeKey]);

  const save = () => {
    const b = makeBackup();
    const d = new Date();
    downloadText(JSON.stringify(b, null, 1), `vajasaneya-backup-${iso(d)}.json`, "application/json");
    setMsg({ ok: true, text: `Backup file తయారైంది (${Object.keys(b.data).length} అంశాలు). దాన్ని Drive / WhatsApp లో మీకు మీరే దాచుకోండి.` });
  };

  const pick = async (f: File | undefined) => {
    setPending(null);
    setMsg(null);
    if (!f) return;
    try {
      setPending(await readBackup(f));
    } catch (e) {
      setMsg({ ok: false, text: (e as Error).message });
    }
  };

  const restore = () => {
    if (!pending) return;
    const n = applyBackup(pending);
    setMsg({ ok: true, text: `${n} అంశాలు ఈ పరికరంలోకి వచ్చాయి. పేజీ మళ్ళీ తెరుస్తున్నాం…` });
    setPending(null);
    setTimeout(() => location.reload(), 1200);
  };

  const pendingSummary = useMemo(() => (pending ? backupSummary(Object.keys(pending.data)) : []), [pending]);

  return (
    <section className="fam-card" aria-labelledby={`${ids}-h`}>
      <h2 id={`${ids}-h`} className="fam-h2">💾 Backup / Restore</h2>
      <p className="fam-help">కొత్త ఫోన్‌కి మారుతున్నారా? మీ వివరాలన్నీ ఒక file గా దాచుకుని, కొత్త ఫోన్‌లో మళ్ళీ తెచ్చుకోవచ్చు.</p>

      <div className="fam-two">
        <div>
          <h3 className="fam-h3">1. దాచుకోండి</h3>
          {summary.length ? (
            <ul className="fam-bullets">{summary.map((s) => <li key={s}>{s}</li>)}</ul>
          ) : (
            <p className="fam-small">ఈ పరికరంలో ఇంకా ఏ వివరాలూ లేవు.</p>
          )}
          <button type="button" className="fam-btn fam-primary" onClick={save} disabled={!summary.length}>⬇ Backup file</button>
        </div>
        <div>
          <h3 className="fam-h3">2. మళ్ళీ తెచ్చుకోండి</h3>
          <input ref={fileRef} type="file" accept="application/json,.json" className="sr-only" id={`${ids}-file`} onChange={(e) => pick(e.target.files?.[0])} />
          <label htmlFor={`${ids}-file`} className="fam-btn">📂 Backup file ఎంచుకోండి</label>
          {pending && (
            <div className="fam-pending">
              <p>
                {new Date(pending.created).toLocaleDateString("te-IN", { day: "numeric", month: "long", year: "numeric" })} నాటి backup — ఇందులో:
              </p>
              <ul className="fam-bullets">{pendingSummary.map((s) => <li key={s}>{s}</li>)}</ul>
              <p className="fam-small">ఈ పరికరంలో అవే వివరాలు ఉంటే, backup లోనివి వాటి స్థానంలోకి వస్తాయి.</p>
              <button type="button" className="fam-btn fam-primary" onClick={restore}>ఈ పరికరంలోకి తెచ్చు</button>
            </div>
          )}
        </div>
      </div>
      {msg && <p className={msg.ok ? "fam-found" : "fam-warn"} role="status">{msg.text}</p>}
    </section>
  );
}
