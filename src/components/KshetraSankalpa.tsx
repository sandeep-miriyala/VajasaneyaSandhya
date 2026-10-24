"use client";

import React, { useState, useMemo } from "react";
import { SearchIcon as FiSearch, CloseIcon as FiX, ShareIcon as FiShare2 } from "@yuktishaalaa/yuktai/icons";
import { YuktAIWrapper } from "@yuktishaalaa/yuktai";

type Section = {
  key: string;
  title: string;
  content: string;
};

const SECTIONS: Section[] = [
  {
    key: "kasi",
    title: "కాశీ",
    content: `అద్య బ్రహ్మణః...... మేరోః దక్షిణదిగ్భాగే వింధ్యస్యోత్తర దిగ్భాగేఆర్యావర్తెకదేశే అవిముక్త వారాణసీ క్షేత్రే అసివరుణయోర్మధ్యే ఆనందవనే మహాశ్మశానే గౌరీముఖే త్రికంటక విరాజితే భాగీరధ్యాః పశ్చిమే తీరే ఉత్తర వాహిన్యాః బ్రహ్మనాళే మహామణికర్ణికా క్షేత్రే విశ్వేశ్వరాది త్రయంస్త్రింశత్కోటి దేవతా గోబ్రాహ్మణ హరిహర గురు చరణసన్నిధౌ శాలివాహనశకే బౌద్ధావతారే బార్హస్పత్యమానేన సౌర చాంద్రమానాభ్యాం నామ సంవత్సరే....`,
  },
  {
    key: "prayag",
    title: "ప్రయాగే",
    content: `అద్య బ్రహ్మణ....మేరోః దక్షిణదిగ్భాగే వింధ్యస్యోత్తర దిగ్భాగే ఆర్యావర్తాంతర్భగత బ్రహ్మావర్తైక దేశే విష్ణు ప్రజాపతి క్షేత్రే షట్కూల మధ్యే అంతర్వేద్యాం భాగీరధ్యాః పశ్చిమే తీరే కాళింద్యాః ఉత్తరే తీరే వటస్య పూర్వ దిగ్భాగే సమస్తదేవతా.......`,
  },
  {
    key: "gayakshetra",
    title: "గయా",
    content: `అధ్యబ్రహ్మణఃమేరోః దక్షిణదిగ్భాగే వింధ్యస్యోత్తర దిగ్భాగే ఆర్యావర్తాంతర్భగత మగధ దేశే జంపకారణ్యే మధువనే కోలాహలపర్వతే గయాగదాధర క్షేత్రే ఉత్తరవాహిన్యాం ఫల్గున్యాః పశ్చిమే తీరే సమస్తదేవతా.....`,
  },
  {
    key: "haridwar",
    title: "హరిద్వారే",
    content: `అధ్య బ్రహ్మణఃమేరోః దక్షిణదిగ్భాగే వింధ్యస్యోత్తర దిగ్భాగే ఆర్యావర్తాంతర్భగత హిమాలయ దేశే కేదారఖండే మాయామండలే దక్షప్రజాపతి క్షేత్రే దక్షిణవాహిన్యాం భాగీరధ్యాః పశ్చిమేతీరే సమస్తదేవతా..........`,
  },
  {
    key: "badrinath",
    title: "బదరీనాధ",
    content: `అధ్యబ్రహ్మణః.... మేరోః దక్షిణదిగ్భాగే వింధ్యస్యోత్తర దిగ్భాగే ఆర్యావర్తాంతర్భగత హిమాలయ దేశ కేదార బదరీనాధపర్యంతం సర నారాయణయోర్మధ్యే విష్ణుక్షేత్రే బదరీనారాయణ సన్నిధౌ అస్మిన్వర్తమాన ...`,
  },
  {
    key: "maduranagara",
    title: "మధురానగరే",
    content: `అధ్య బ్రహ్మణః..... మేరోః దక్షిణదిగ్భాగే వింధ్యస్యోత్తర దిగ్భాగే ఆర్యావర్తాంతర్భగత బ్రహ్మావర్తైక దేశే యమునా నదీ దక్షిణతటే బ్రజమండలధామ్నే మధురానామ్నీ నగరేముక్తేశ్వరక్షేత్రే శ్రీకృష్ణప్రాదుర్భావస్థలే సమస్తదేవతా`,
  },
  {
    key: "gokarna",
    title: "గోకర్ణ",
    content: `అధ్య బ్రహ్మణః మేరోః దక్షిణ దిగ్భాగే గోకర్ణ మండలేగోరాష్ట్ర దేశే భాస్కరక్షేత్రే శతశృంగ పర్వత ఉపాస్తేత్రయస్త్రింశత్కోటి దేవతా శ్రీ మహాగణపతి తామ్రగంగా తామ్రగౌరీ సమేత శ్రీమన్మహా బలేశ్వర సన్నిధౌ కోటితీర్థే అస్మిన్వర్తమానేన....`,
  },
  {
    key: "rameshwar",
    title: "రామేశ్వర",
    content: `అధ్యబ్రహ్మణః.... మేరోః దక్షిణదిగ్భాగే భాస్కరక్షేత్రేగంధమాదన ప్రదేశే రత్నాకర మహోదధి రామేశ్వర కాలభైరవ సేతుమాధవస్వామి సన్నిధౌ విశ్వేశ్వరాది త్రయస్త్రింశత్కోటి దేవతా గోబ్రాహ్మణ హరిహర గురుచరణ సన్నిధౌ`,
  },
  {
    key: "arikesha",
    title: "ఋషీకేష్",
    content: `
అధ్యబ్రహ్మణఃమేరోః దక్షిణ దిగ్భాగే వింధ్యస్యోత్తర దిగ్భాగే ఆర్యావర్తాంతర్భగత హిమాలయ దేశే కేదారఖండే సరనారాయణ క్షేత్రే మాయాపుర్యాం గంగాతీరే ఆస్మిస్వర్తమానేన శాలివాహనశకే.`,
  },
];
const shareOnWhatsApp = (text: string) => {
  const url = `https://wa.me/?text=${encodeURIComponent(text)}`;
  window.open(url, "_blank");
};

export default function Kshetra() {
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedKey, setSelectedKey] = useState("");
  const [selectedText, setSelectedText] = useState("");

  const filteredSections = useMemo(() => {
    const lower = searchTerm.toLowerCase().trim();
    if (!lower) return SECTIONS;
    return SECTIONS.filter(
      (sec) =>
        sec.title.toLowerCase().includes(lower) ||
        sec.content.toLowerCase().includes(lower)
    );
  }, [searchTerm]);

  const displayedSections = selectedKey
    ? SECTIONS.filter((sec) => sec.key === selectedKey)
    : filteredSections;

  const onDropdownChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    const key = e.target.value;
    setSelectedKey(key);
    const section = SECTIONS.find((s) => s.key === key);
    setSelectedText(section ? `${section.title}\n${section.content}` : "");
  };

  const onSearchChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setSearchTerm(e.target.value);
    setSelectedKey("");
  };

  return (
    <YuktAIWrapper
      position="right"
      showRag={false}
      showAgent={false}
      config={{
        enabled: true,
        autoFix: true,
        showPreferencePanel: true,
        showAuditBadge: false,
      }}
    >
      <section
        style={{
          background: "var(--bg-main)",
          minHeight: "100vh",
          display: "flex",
          justifyContent: "center",
          padding: "1.5rem",
          fontFamily: "'Noto Serif Telugu', serif",
        }}
          data-testid="kshetra-sankalpa-form"
      >
      <div style={{ width: "100%", maxWidth: 900 }}>
        {/* ------------------ HEADER ------------------ */}
        <h1
          style={{
            fontSize: "2.4rem",
            fontWeight: 900,
            textAlign: "center",
            color: "var(--highlight)",
            marginBottom: "1.5rem",
          }}
        >
          క్షేత్రాలు ({displayedSections.length})
        </h1>

        {/* ------------------ SEARCH BAR STICKY ------------------ */}
        <div
          style={{
            position: "sticky",
            top: 0,
            zIndex: 40,
            padding: "1rem",
            backdropFilter: "blur(8px)",
            background: "color-mix(in srgb, var(--bg-main) 75%, transparent)",
            borderRadius: 12,
            marginBottom: "1rem",
            display: "flex",
            flexDirection: "column",
            gap: "0.8rem",
            boxShadow: "0 4px 12px var(--shadow)",
          }}
        >
          {/* Search */}
          <div
            style={{
              position: "relative",
              display: "flex",
              alignItems: "center",
            }}
          >
            <FiSearch
              size={18}
              style={{ position: "absolute", left: 10, color: "var(--highlight)" }}
            />
            <input
              type="search"
              placeholder="క్షేత్రాలను శోధించండి..."
              value={searchTerm}
              onChange={onSearchChange}
              style={{
                width: "100%",
                padding: "0.75rem 2.5rem",
                fontSize: "1rem",
                borderRadius: 8,
                border: "2px solid #b71c1c",
                background: "white",
                fontFamily: "'Noto Serif Telugu', serif",
              }}
            />
            {searchTerm && (
              <FiX
                size={16}
                onClick={() => setSearchTerm("")}
                style={{
                  position: "absolute",
                  right: 12,
                  cursor: "pointer",
                  color: "#b71c1c",
                }}
              />
            )}
          </div>

          {/* Dropdown */}
          <select
            value={selectedKey}
            onChange={onDropdownChange}
            style={{
              padding: "0.75rem 1rem",
              fontSize: "1rem",
              borderRadius: 8,
              border: "2px solid #b71c1c",
              fontFamily: "'Noto Serif Telugu', serif",
              background: "white",
            }}
          >
            <option value="">క్షేత్రం ఎంచుకోండి</option>
            {SECTIONS.map((sec) => (
              <option key={sec.key} value={sec.key}>
                {sec.title.trim()}
              </option>
            ))}
          </select>
        </div>

        {/* ------------------ CONTENT LIST ------------------ */}
        <div
          style={{
            display: "grid",
            gridTemplateColumns: "repeat(auto-fit, minmax(280px, 1fr))",
            gap: "1.2rem",
            alignItems: "start",
          }}
        >
          {displayedSections.length === 0 ? (
            <p
              style={{
                textAlign: "center",
                color: "#b71c1c",
                fontWeight: 700,
                padding: "2rem",
              }}
            >
              ఫలితాలు కనబడలేదు
            </p>
          ) : (
            displayedSections.map((sec) => (
              <div
                key={sec.key}
                onClick={() => {
                  setSelectedKey(sec.key);
                  setSelectedText(`${sec.title}\n${sec.content}`);
                }}
                style={{
                  background: "white",
                  borderRadius: 12,
                  padding: "1.5rem",
                  cursor: "pointer",
                  border:
                    selectedKey === sec.key ? "2px solid #b71c1c" : "1px solid #e1c5a8",
                  boxShadow:
                    "0 6px 14px rgba(183, 28, 28, 0.15)",
                  transition: "0.25s",
                }}
              >
                <h2
                  style={{
                    color: "#b71c1c",
                    fontWeight: 900,
                    fontSize: "1.3rem",
                    marginBottom: "0.8rem",
                  }}
                >
                  {sec.title}
                </h2>
                <p style={{ fontSize: "1rem", lineHeight: 1.6, whiteSpace: "pre-wrap" }}>
                  {sec.content}
                </p>
              </div>
            ))
          )}
        </div>

        {/* ------------------ FLOATING SHARE BUTTON ------------------ */}
        {selectedKey && (
          <button
            onClick={() => shareOnWhatsApp(selectedText)}
            style={{
              position: "fixed",
              bottom: 25,
              right: 25,
              background: "#25d366",
              color: "white",
              border: "none",
              padding: "0.9rem 1.4rem",
              borderRadius: "50px",
              display: "flex",
              alignItems: "center",
              gap: "0.6rem",
              fontWeight: 700,
              cursor: "pointer",
              boxShadow: "0 8px 20px rgba(37,211,102,0.5)",
            }}
          >
            <FiShare2 size={20} />
            పంచుకోండి
          </button>
        )}
      </div>
      </section>
    </YuktAIWrapper>
  );
}
// Note: The SECTIONS data remains unchanged and is not included here for brevity.