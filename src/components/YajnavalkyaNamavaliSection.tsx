// components/YajnavalkyaNamavaliSection.tsx
// హోమ్ పేజీ: ఒకే section — (1) ద్వాదశ నామాలు (12)  (2) అష్టోత్తర శతనామావళి (108), అర్థసహితం
// డేటా: src/data/veda/shuklayajurveda.ts
"use client";

import ShowHideSection from "@/components/ShowHideSection";
import {
  YOGISHWARA_DWADASHA_NAMANI,
  YAJNAVALKYA_ASHTOTTARA_NAMAVALI,
  type Nama,
} from "@/data/veda/shuklayajurveda";

function NamaList({ list }: { list: Nama[] }) {
  return (
    <ol style={{ listStyle: "none", padding: 0, margin: 0, display: "flex", flexDirection: "column", gap: ".7rem" }}>
      {list.map((n) => (
        <li
          key={n.no}
          style={{
            display: "grid",
            gridTemplateColumns: "2.2rem 1fr",
            gap: ".4rem",
            paddingBottom: ".6rem",
            borderBottom: "1px dashed var(--border-color)",
          }}
        >
          <span style={{ fontWeight: 800, color: "var(--text-muted)", fontSize: ".85rem", textAlign: "right" }}>
            {n.no}.
          </span>
          <div>
            <p style={{ margin: 0, fontWeight: 700, color: "var(--text-main)", fontSize: ".95rem", lineHeight: 1.7 }}>
              {n.nama}
            </p>
            <p style={{ margin: ".15rem 0 0", fontSize: ".86rem", lineHeight: 1.75, color: "var(--text-muted)" }}>
              {n.artham}
            </p>
          </div>
        </li>
      ))}
    </ol>
  );
}

const heading: React.CSSProperties = {
  textAlign: "center",
  fontWeight: 800,
  fontSize: "1.05rem",
  color: "var(--nav-bg)",
  margin: "0 0 .9rem",
};

export default function YajnavalkyaNamavaliSection() {
  return (
    <section aria-label="శ్రీ యాజ్ఞవల్క్య నామావళి" className="mb-6">
      <ShowHideSection
        id="yajnavalkya-namavali"
        closedLabel="📿 శ్రీ యాజ్ఞవల్క్య నామావళి (12 · 108)"
        openLabel="📿 నామావళి దాచు"
        defaultOpen={false}
        align="center"
      >
        <div
          className="mt-3"
          style={{
            padding: "1.1rem 1.2rem",
            background: "var(--card-bg)",
            border: "1px solid var(--border-color)",
            borderRadius: "1.5rem",
            boxShadow: "0 4px 16px var(--shadow)",
          }}
        >
          <h3 style={heading}>శ్రీ యోగీశ్వర ద్వాదశ నామాని</h3>
          <NamaList list={YOGISHWARA_DWADASHA_NAMANI} />

          <h3 style={{ ...heading, marginTop: "1.8rem" }}>శ్రీ యాజ్ఞవల్క్య అష్టోత్తర శతనామావళి</h3>
          <NamaList list={YAJNAVALKYA_ASHTOTTARA_NAMAVALI} />
        </div>
      </ShowHideSection>
    </section>
  );
}
