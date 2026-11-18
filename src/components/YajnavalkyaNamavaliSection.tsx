// components/YajnavalkyaNamavaliSection.tsx
// హోమ్ పేజీ: (1) శ్రీ యోగీశ్వర ద్వాదశ నామాని  (2) శ్రీ యాజ్ఞవల్క్య అష్టోత్తర శతనామావళి — అర్థసహితం
// డేటా: src/data/veda/shuklayajurveda.ts
"use client";

import { useState } from "react";
import Link from "next/link";
import ShowHideSection from "@/components/ShowHideSection";
import {
  YOGISHWARA_DWADASHA,
  YOGISHWARA_DWADASHA_NAMANI,
  YAJNAVALKYA_ASHTOTTARA,
  YAJNAVALKYA_ASHTOTTARA_NAMAVALI,
  type Nama,
} from "@/data/veda/shuklayajurveda";

/* జయంతి రోజుల్లో (19–20 నవంబర్ 2026, device time) రెండూ తెరిచే ఉంటాయి */
function isJayantiWindow(now = new Date()) {
  const start = new Date(2026, 10, 19, 0, 0, 0);
  const end = new Date(2026, 10, 20, 23, 59, 59);
  return now >= start && now <= end;
}

const card: React.CSSProperties = {
  padding: "1.1rem 1.2rem",
  background: "var(--card-bg)",
  border: "1px solid var(--border-color)",
  borderRadius: "1.5rem",
  boxShadow: "0 4px 16px var(--shadow)",
};

const heading: React.CSSProperties = {
  textAlign: "center",
  fontWeight: 800,
  fontSize: "1.05rem",
  color: "var(--nav-bg)",
  margin: "0 0 .8rem",
};

const small: React.CSSProperties = {
  textAlign: "center",
  fontWeight: 800,
  fontSize: ".85rem",
  color: "var(--text-muted)",
  margin: "0 0 .3rem",
};

function Verse({ lines }: { lines: string[] }) {
  return (
    <div style={{ textAlign: "center", lineHeight: 1.9, fontSize: ".92rem", color: "var(--text-main)" }}>
      {lines.map((l, i) => (
        <p key={i} style={{ margin: 0 }}>{l}</p>
      ))}
    </div>
  );
}

function SubTitle({ children }: { children: React.ReactNode }) {
  return (
    <h4 style={{ margin: "1.1rem 0 .5rem", fontSize: ".9rem", fontWeight: 800, color: "var(--nav-bg)", textAlign: "center" }}>
      {children}
    </h4>
  );
}

function MeaningToggle({ show, onChange }: { show: boolean; onChange: (v: boolean) => void }) {
  return (
    <div style={{ display: "flex", justifyContent: "center", margin: ".4rem 0 .8rem" }}>
      <button
        type="button"
        onClick={() => onChange(!show)}
        aria-pressed={show}
        style={{
          border: "1px solid var(--border-color)",
          background: show ? "var(--nav-bg)" : "transparent",
          color: show ? "#fff" : "var(--text-main)",
          borderRadius: 999,
          padding: ".35rem 1rem",
          fontSize: ".82rem",
          fontWeight: 700,
          cursor: "pointer",
        }}
      >
        {show ? "అర్థం దాచు (నామాలు మాత్రమే)" : "అర్థం చూపు"}
      </button>
    </div>
  );
}

function NamaList({ list, showMeaning }: { list: Nama[]; showMeaning: boolean }) {
  return (
    <ol style={{ listStyle: "none", padding: 0, margin: 0, display: "flex", flexDirection: "column", gap: showMeaning ? ".7rem" : ".25rem" }}>
      {list.map((n) => (
        <li
          key={n.no}
          id={`nama-${list.length}-${n.no}`}
          style={{
            display: "grid",
            gridTemplateColumns: "2.2rem 1fr",
            gap: ".4rem",
            paddingBottom: showMeaning ? ".6rem" : 0,
            borderBottom: showMeaning ? "1px dashed var(--border-color)" : "none",
          }}
        >
          <span aria-hidden="true" style={{ fontWeight: 800, color: "var(--text-muted)", fontSize: ".85rem", textAlign: "right" }}>
            {n.no}.
          </span>
          <div>
            <p style={{ margin: 0, fontWeight: 700, color: "var(--text-main)", fontSize: ".95rem", lineHeight: 1.7 }}>
              <span className="sr-only">{n.no}. </span>
              {n.nama}
            </p>
            {n.pathantaram && (
              <p style={{ margin: 0, fontSize: ".8rem", color: "var(--text-muted)" }}>
                (పాఠాంతరం: {n.pathantaram})
              </p>
            )}
            {showMeaning && (
              <p style={{ margin: ".15rem 0 0", fontSize: ".86rem", lineHeight: 1.75, color: "var(--text-muted)" }}>
                {n.artham}
              </p>
            )}
          </div>
        </li>
      ))}
    </ol>
  );
}

/* 108 నామాలకు త్వరిత దూకుడు: 1, 11, 21 ... 101 */
function JumpBar() {
  const marks = Array.from({ length: 11 }, (_, i) => i * 10 + 1);
  return (
    <nav aria-label="నామ సంఖ్యకు వెళ్ళండి" style={{ display: "flex", flexWrap: "wrap", gap: ".35rem", justifyContent: "center", marginBottom: ".8rem" }}>
      {marks.map((m) => (
        <a
          key={m}
          href={`#nama-108-${m}`}
          style={{ fontSize: ".78rem", padding: ".2rem .55rem", borderRadius: 999, border: "1px solid var(--border-color)", color: "var(--text-main)", textDecoration: "none" }}
        >
          {m}
        </a>
      ))}
    </nav>
  );
}

export default function YajnavalkyaNamavaliSection() {
  const jayanti = isJayantiWindow();
  const [meaning12, setMeaning12] = useState(true);
  const [meaning108, setMeaning108] = useState(false);

  return (
    <>
      {/* ============ 1. ద్వాదశ నామాని ============ */}
      <section aria-labelledby="dwadasha-title" className="mb-6">
        <ShowHideSection
          id="yogishwara-dwadasha"
          closedLabel="🙏 శ్రీ యోగీశ్వర ద్వాదశ నామాని"
          openLabel="🙏 ద్వాదశ నామాని దాచు"
          defaultOpen={jayanti}
          align="center"
        >
          <div className="mt-3" style={card}>
            <p style={small}>{YOGISHWARA_DWADASHA.invocation}</p>
            <h3 id="dwadasha-title" style={heading}>{YOGISHWARA_DWADASHA.title}</h3>

            <Verse lines={YOGISHWARA_DWADASHA.dhyanam} />

            <MeaningToggle show={meaning12} onChange={setMeaning12} />
            <NamaList list={YOGISHWARA_DWADASHA_NAMANI} showMeaning={meaning12} />

            <SubTitle>ఫలశ్రుతి</SubTitle>
            <Verse lines={YOGISHWARA_DWADASHA.phalashruti} />

            <p style={{ textAlign: "center", margin: "1rem 0 0", fontSize: ".8rem" }}>
              <Link href="/generalmantras/yogishwaradwadashanamani">పూర్తి పేజీలో చదవండి →</Link>
            </p>
          </div>
        </ShowHideSection>
      </section>

      {/* ============ 2. అష్టోత్తర శతనామావళి ============ */}
      <section aria-labelledby="ashtottara-title" className="mb-6">
        <ShowHideSection
          id="yajnavalkya-ashtottara"
          closedLabel="📿 శ్రీ యాజ్ఞవల్క్య అష్టోత్తర శతనామావళి (అర్థసహితం)"
          openLabel="📿 అష్టోత్తర శతనామావళి దాచు"
          defaultOpen={jayanti}
          align="center"
        >
          <div className="mt-3" style={card}>
            <p style={small}>{YAJNAVALKYA_ASHTOTTARA.invocation}</p>
            <h3 id="ashtottara-title" style={heading}>{YAJNAVALKYA_ASHTOTTARA.title}</h3>

            <details style={{ marginBottom: ".8rem" }}>
              <summary style={{ cursor: "pointer", textAlign: "center", fontWeight: 700, fontSize: ".85rem", color: "var(--text-main)" }}>
                వినియోగం · న్యాసం · ధ్యానం · పంచపూజ
              </summary>
              <p style={{ fontSize: ".88rem", lineHeight: 1.8, color: "var(--text-main)", marginTop: ".6rem" }}>
                {YAJNAVALKYA_ASHTOTTARA.viniyogah}
              </p>
              <SubTitle>కరన్యాసం</SubTitle>
              <Verse lines={YAJNAVALKYA_ASHTOTTARA.karanyasa} />
              <SubTitle>అంగన్యాసం</SubTitle>
              <Verse lines={YAJNAVALKYA_ASHTOTTARA.anganyasa} />
              <SubTitle>పంచపూజ</SubTitle>
              <Verse lines={YAJNAVALKYA_ASHTOTTARA.panchapuja} />
            </details>

            <SubTitle>ధ్యానమ్</SubTitle>
            <Verse lines={YAJNAVALKYA_ASHTOTTARA.dhyanam} />

            <MeaningToggle show={meaning108} onChange={setMeaning108} />
            <JumpBar />
            <NamaList list={YAJNAVALKYA_ASHTOTTARA_NAMAVALI} showMeaning={meaning108} />

            <p style={{ textAlign: "center", fontSize: ".9rem", lineHeight: 1.8, margin: "1rem 0 0", color: "var(--text-main)" }}>
              {YAJNAVALKYA_ASHTOTTARA.samarpanam}
            </p>

            <SubTitle>ఫలశ్రుతి</SubTitle>
            <Verse lines={YAJNAVALKYA_ASHTOTTARA.phalashruti} />

            <p style={{ textAlign: "center", margin: "1rem 0 0", fontSize: ".8rem" }}>
              <Link href="/generalmantras/yajnavalkyaashtottarashatanamavali">పూర్తి పేజీలో చదవండి →</Link>
            </p>
          </div>
        </ShowHideSection>
      </section>
    </>
  );
}
