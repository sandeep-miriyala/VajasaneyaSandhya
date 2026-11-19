"use client";

// కుటుంబం: ఆబ్దీకం తేదీలు · ఫోన్ calendar లోకి (.ics) · backup / restore.
// అన్నీ ఈ పరికరంలోనే — పేర్లు, తేదీలు ఏ server కీ వెళ్ళవు.
import { useEffect, useId, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { calcForDate, tithiAtTime } from "@/components/PanchangaCard";
import { loadPanchangWasm } from "@/lib/panchang/wasm";
import {
  MASAS, PAKSHAS, TITHIS_15, tithiName, abdikamDates, tithiFromDeath,
  savedLocation, loadEntries, saveEntries,
  type AbdikamEntry, type AbdikamDate, type Loc,
} from "@/lib/family/abdikam";
import { buildIcs, downloadText, type IcsEvent } from "@/lib/family/ics";
import { backupSummary, makeBackup, readBackup, applyBackup, type BackupFile } from "@/lib/family/backup";

const FIRST = 2026;
const LAST = 2035;
const YEARS = Array.from({ length: LAST - FIRST + 1 }, (_, i) => FIRST + i);
const WEEK = ["ఆదివారం", "సోమవారం", "మంగళవారం", "బుధవారం", "గురువారం", "శుక్రవారం", "శనివారం"];
const MONTHS = ["జనవరి", "ఫిబ్రవరి", "మార్చి", "ఏప్రిల్", "మే", "జూన్", "జూలై", "ఆగస్టు", "సెప్టెంబర్", "అక్టోబర్", "నవంబర్", "డిసెంబర్"];

const fmtDate = (d: Date) => `${d.getDate()} ${MONTHS[d.getMonth()]} ${d.getFullYear()}, ${WEEK[d.getDay()]}`;
const iso = (d: Date) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
const entryLabel = (e: Pick<AbdikamEntry, "masa" | "paksha" | "tithi">) =>
  `${MASAS[e.masa]} ${PAKSHAS[e.paksha]} ${tithiName(e.paksha, e.tithi)}`;
const daysUntil = (d: Date) => {
  const t = new Date();
  return Math.round((new Date(d.getFullYear(), d.getMonth(), d.getDate()).getTime() - new Date(t.getFullYear(), t.getMonth(), t.getDate()).getTime()) / 864e5);
};
/** లెక్క పూర్తయ్యేలోపు పేజీ బిగుసుకోకుండా */
const later = <T,>(fn: () => T) => new Promise<T>((res) => setTimeout(() => res(fn()), 20));

export default function FamilyPage() {
  const [ready, setReady] = useState(false);
  const [loc, setLoc] = useState<Loc>(null);
  const [entries, setEntries] = useState<AbdikamEntry[]>([]);
  const [dates, setDates] = useState<Record<string, AbdikamDate[]>>({});

  useEffect(() => {
    setLoc(savedLocation());
    setEntries(loadEntries());
    loadPanchangWasm().finally(() => setReady(true));
  }, []);

  // ప్రతి entry కి 10 సంవత్సరాల తేదీలు (ఒక్కొక్కటిగా, పేజీ బిగుసుకోకుండా)
  useEffect(() => {
    if (!ready) return;
    let stop = false;
    (async () => {
      for (const e of entries) {
        if (stop) return;
        if (dates[e.id]) continue;
        const list = await later(() => abdikamDates(e, FIRST, LAST, loc));
        if (!stop) setDates((m) => ({ ...m, [e.id]: list }));
      }
    })();
    return () => { stop = true; };
  }, [ready, entries, loc, dates]);

  const update = (list: AbdikamEntry[]) => {
    setEntries(list);
    saveEntries(list);
  };

  return (
    <div className="fam" data-own-size>
      <h1 className="fam-title">👨‍👩‍👧 కుటుంబం</h1>
      <p className="fam-lead">
        ఆబ్దీకం తేదీలు, ఫోన్ calendar లోకి గుర్తులు, మీ వివరాల backup — అన్నీ మీ ఫోన్‌లోనే.
        పేర్లు, తేదీలు ఏ server కీ వెళ్ళవు.
      </p>

      <AbdikamSection ready={ready} loc={loc} entries={entries} dates={dates} onChange={update} />
      <CalendarSection ready={ready} loc={loc} entries={entries} dates={dates} />
      <BackupSection changeKey={entries.length} />
    </div>
  );
}

/* ───────────── 1. ఆబ్దీకం ───────────── */

function AbdikamSection({
  ready, loc, entries, dates, onChange,
}: {
  ready: boolean; loc: Loc; entries: AbdikamEntry[];
  dates: Record<string, AbdikamDate[]>; onChange: (l: AbdikamEntry[]) => void;
}) {
  const ids = useId();
  const [name, setName] = useState("");
  const [masa, setMasa] = useState(7);
  const [paksha, setPaksha] = useState(0);
  const [tithi, setTithi] = useState(0);
  const [deathDate, setDeathDate] = useState("");
  const [deathTime, setDeathTime] = useState("");
  const [found, setFound] = useState<string | null>(null);
  const [open, setOpen] = useState<string | null>(null);
  const [confirmDel, setConfirmDel] = useState<string | null>(null);

  const add = () => {
    const e: AbdikamEntry = { id: Date.now().toString(36), name: name.trim() || "పెద్దలు", masa, paksha, tithi };
    onChange([...entries, e]);
    setName("");
    setFound(null);
  };

  const findTithi = () => {
    const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(deathDate);
    if (!m) return;
    const d = new Date(Number(m[1]), Number(m[2]) - 1, Number(m[3]));
    const t = /^(\d{2}):(\d{2})$/.exec(deathTime);
    const r = tithiFromDeath(d, t ? Number(t[1]) + Number(t[2]) / 60 : null, loc);
    setMasa(r.masa);
    setPaksha(r.paksha);
    setTithi(r.tithi);
    setFound(entryLabel(r));
  };

  return (
    <section className="fam-card" aria-labelledby={`${ids}-h`}>
      <h2 id={`${ids}-h`} className="fam-h2">🪔 ఆబ్దీకం (తద్దినం) తేదీలు</h2>
      <p className="fam-help">
        మాసం, పక్షం, తిథి ఒక్కసారి ఇవ్వండి — {FIRST} నుంచి {LAST} వరకు ప్రతి సంవత్సరం ఏ తేదీకి వస్తుందో చూపిస్తుంది.
      </p>

      <div className="fam-form">
        <label className="fam-field fam-wide">
          <span>ఎవరి కోసం (ఐచ్ఛికం)</span>
          <input value={name} onChange={(e) => setName(e.target.value)} placeholder="ఉదా: తాతగారు" maxLength={40} />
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
        <summary>తిథి తెలియదా? మరణించిన తేదీ నుంచి కనుక్కోండి</summary>
        <div className="fam-form">
          <label className="fam-field">
            <span>తేదీ</span>
            <input type="date" value={deathDate} onChange={(e) => setDeathDate(e.target.value)} max={iso(new Date())} />
          </label>
          <label className="fam-field">
            <span>సమయం (తెలిస్తే)</span>
            <input type="time" value={deathTime} onChange={(e) => setDeathTime(e.target.value)} />
          </label>
          <button type="button" className="fam-btn" onClick={findTithi} disabled={!ready || !deathDate}>
            తిథి కనుక్కో
          </button>
        </div>
        {found && (
          <p className="fam-found" role="status">
            ఆ సమయంలో తిథి: <strong>{found}</strong> — పైన నింపాను, సరిచూసుకుని &quot;జోడించు&quot; నొక్కండి.
          </p>
        )}
        <p className="fam-small">సమయం ఇవ్వకపోతే ఆ రోజు మధ్యాహ్నం 12 గంటల తిథి తీసుకుంటాను.</p>
      </details>

      {entries.length > 0 && (
        <ul className="fam-list">
          {entries.map((e) => {
            const list = dates[e.id];
            const next = list?.find((x) => x.date && daysUntil(x.date) >= 0);
            const n = next?.date ? daysUntil(next.date) : null;
            return (
              <li key={e.id} className="fam-entry">
                <div className="fam-entry-head">
                  <div>
                    <p className="fam-entry-name">{e.name}</p>
                    <p className="fam-entry-tithi">{entryLabel(e)}</p>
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
                ) : null}
                {next?.note && <p className="fam-warn">⚠ {next.note}</p>}

                {list && (
                  <>
                    <button type="button" className="fam-link" aria-expanded={open === e.id} onClick={() => setOpen(open === e.id ? null : e.id)}>
                      {open === e.id ? "▲ దాచు" : `▼ ${FIRST}–${LAST} అన్ని తేదీలు`}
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
        నియమం: ఆ తిథి <strong>అపరాహ్ణ కాలంలో</strong> (పగలు 5 భాగాల్లో 4వది) ఉన్న రోజు; రెండు రోజులూ ఉంటే ఎక్కువ సేపు ఉన్న రోజు.
        అధిక మాసం వస్తే నిజ మాసంలోనే. {loc?.city ? `${loc.city} ఆధారంగా` : "హైదరాబాద్ సూర్యోదయం ఆధారంగా"} లెక్కించినది —
        మీ కుటుంబ సంప్రదాయం, పురోహితుని నిర్ణయమే ప్రధానం.
      </p>
    </section>
  );
}

/* ───────────── 2. ఫోన్ calendar (.ics) ───────────── */

type Kind = "abdikam" | "ekadashi" | "purnima" | "amavasya";
const KIND_TE: Record<Exclude<Kind, "abdikam">, string> = { ekadashi: "ఏకాదశి", purnima: "పౌర్ణమి", amavasya: "అమావాస్య" };

const TARGETS: Record<Exclude<Kind, "abdikam">, number[]> = { ekadashi: [10, 25], purnima: [14], amavasya: [29] };

/**
 * సూర్యోదయ తిథి ప్రకారం (10 సం. క్యాలెండర్ లాగే). రెండు సూర్యోదయాల్లో వస్తే మొదటి రోజు.
 * ఏ సూర్యోదయాన్నీ తాకని తిథి (క్షయం) ని వదలకుండా, అది నడిచిన రోజున "తిథి క్షయం" అని చూపిస్తాం.
 */
function tithiDays(year: number, kinds: Exclude<Kind, "abdikam">[], loc: Loc): IcsEvent[] {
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

function CalendarSection({ ready, loc, entries, dates }: { ready: boolean; loc: Loc; entries: AbdikamEntry[]; dates: Record<string, AbdikamDate[]> }) {
  const ids = useId();
  const [year, setYear] = useState<number | "all">(() => Math.min(Math.max(new Date().getFullYear(), FIRST), LAST));
  const [kinds, setKinds] = useState<Record<Kind, boolean>>({ abdikam: true, ekadashi: true, purnima: false, amavasya: false });
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState<string | null>(null);
  const abdikamReady = entries.every((e) => dates[e.id]);

  const make = async () => {
    setBusy(true);
    setMsg(null);
    const yrs = year === "all" ? YEARS : [year];
    const events: IcsEvent[] = [];
    if (kinds.abdikam) {
      for (const e of entries) {
        for (const x of dates[e.id] ?? []) {
          if (!x.date || !yrs.includes(x.date.getFullYear())) continue;
          events.push({
            uid: `abdikam-${e.id}-${iso(x.date)}`,
            date: x.date,
            title: `🪔 ${e.name} ఆబ్దీకం (${entryLabel(e)})`,
            description: x.note ? x.note : "అపరాహ్ణ తిథి ప్రకారం — వాజసనేయీ సంధ్యావందనం",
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
      downloadText(buildIcs(events), `vajasaneya-${year === "all" ? `${FIRST}-${LAST}` : year}.ics`, "text/calendar;charset=utf-8");
      setMsg(`${events.length} గుర్తులతో file తయారైంది. దాన్ని తెరిస్తే మీ calendar లోకి చేరుతాయి.`);
    }
    setBusy(false);
  };

  const box = (k: Kind, label: string) => (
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
            {YEARS.map((y) => <option key={y} value={y}>{y}</option>)}
            <option value="all">{FIRST}–{LAST} అన్నీ</option>
          </select>
        </label>
        <fieldset className="fam-checks">
          <legend>ఏవి</legend>
          {box("abdikam", `ఆబ్దీకాలు (${entries.length})`)}
          {box("ekadashi", "ఏకాదశులు")}
          {box("purnima", "పౌర్ణమిలు")}
          {box("amavasya", "అమావాస్యలు")}
        </fieldset>
        <button type="button" className="fam-btn fam-primary" onClick={make} disabled={!ready || busy || (kinds.abdikam && !abdikamReady)}>
          {busy ? "తయారవుతోంది…" : "⬇ calendar file"}
        </button>
      </div>
      {msg && <p className="fam-found" role="status">{msg}</p>}
      <p className="fam-small">
        ఆబ్దీకాలకు ముందు రోజు సాయంత్రం గుర్తు వస్తుంది. ఏకాదశి / పౌర్ణమి / అమావాస్య సూర్యోదయ తిథి ప్రకారం;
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

  // ఈ పేజీలో ఆబ్దీకం జోడించినా / వేరే tab లో మార్చినా జాబితా తాజాగా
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
