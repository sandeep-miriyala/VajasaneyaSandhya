// components/YajnavalkyaNamavaliSection.tsx
// హోమ్ పేజీ: ఒకే section — ద్వాదశ నామాలు (12) + అష్టోత్తర శతనామావళి (108), YuktAI Grid లో
"use client";

import ShowHideSection from "@/components/ShowHideSection";
import NamavaliGrids from "@/components/NamavaliGrids";
import { BookmarkIcon } from "@yuktishaalaa/yuktai/icons";

export default function YajnavalkyaNamavaliSection() {
  return (
    <section aria-label="శ్రీ యాజ్ఞవల్క్య నామావళి" className="mb-6">
      <ShowHideSection
        id="yajnavalkya-namavali"
        closedLabel={<span className="home-tog"><BookmarkIcon size={18} />శ్రీ యాజ్ఞవల్క్య నామావళి (12 · 108)</span>}
        openLabel={<span className="home-tog"><BookmarkIcon size={18} />నామావళి దాచు</span>}
        defaultOpen={false}
        align="center"
      >
        <div
          className="mt-3"
          style={{
            padding: "1.1rem .8rem",
            background: "var(--card-bg)",
            border: "1px solid var(--border-color)",
            borderRadius: "1.5rem",
            boxShadow: "0 4px 16px var(--shadow)",
          }}
        >
          <NamavaliGrids />
        </div>
      </ShowHideSection>
    </section>
  );
}
