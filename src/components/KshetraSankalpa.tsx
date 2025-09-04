"use client";

import React, { useState, useMemo, useEffect } from "react";
import { FiSearch, FiX, FiShare2 } from "react-icons/fi";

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
    if (section) {
      setSelectedText(`${section.title.trim()}\n${section.content}`);
    } else {
      setSelectedText("");
    }
  };

  const onSearchChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setSearchTerm(e.target.value);
    if (selectedKey) setSelectedKey("");
  };

  const clearSearch = () => {
    setSearchTerm("");
  };

  const onSectionClick = (key: string, title: string, content: string) => {
    setSelectedKey(key);
    setSelectedText(`${title.trim()}\n${content}`);
  };

  useEffect(() => {
    if (selectedKey) {
      const el = document.getElementById(`section-${selectedKey}`);
      el?.scrollIntoView({ behavior: "smooth", block: "center" });
    }
  }, [selectedKey]);

  return (
    <section
      style={{
        background: "#fff8e1",
        padding: "2rem 1rem",
        fontFamily: "'Noto Serif Telugu', serif",
        color: "#4e342e",
        minHeight: "100vh",
        boxSizing: "border-box",
        display: "flex",
        justifyContent: "center",
      }}
    >
      <div
        style={{
          maxWidth: 900,
          width: "100%",
          margin: "0 auto",
          display: "flex",
          flexDirection: "column",
          gap: "1.25rem",
          padding: "0 1rem",
          background: "#fffdf6",
          boxShadow: "inset 0 0 20px rgba(255, 241, 209, 0.5)",
          borderRadius: 12,
        }}
      >
        <h1
          style={{
            fontSize: "2.25rem",
            fontWeight: 900,
            textAlign: "center",
            marginBottom: "2rem",
            color: "#b71c1c",
            userSelect: "none",
            textShadow: "1px 1px 2px rgba(183, 28, 28, 0.3)",
            letterSpacing: "0.05em",
          }}
        >
      క్షేత్రాలు {displayedSections.length}
        </h1>

        <div
          style={{
            display: "flex",
            flexWrap: "wrap",
            gap: "0.8rem",
            justifyContent: "center",
            marginBottom: "2rem",
            userSelect: "none",
          }}
        >
          <div
            style={{
              position: "relative",
              width: "100%",
              maxWidth: 320,
              display: "flex",
              alignItems: "center",
              border: "2px solid #b71c1c",
              borderRadius: 8,
              paddingLeft: "2.4rem",
              boxSizing: "border-box",
              background: "#fffaf0",
              transition: "box-shadow 0.3s ease, border-color 0.3s ease",
            }}
          >
            <FiSearch
              aria-hidden="true"
              size={16}
              style={{ position: "absolute", left: 10, color: "#b71c1c" }}
            />
            <input
              type="search"
              placeholder="క్షేత్రాలను శోధించండి..."
              value={searchTerm}
              onChange={onSearchChange}
              aria-label="క్షేత్రాలను శోధించండి"
              style={{
                border: "none",
                outline: "none",
                padding: "0.6rem 1rem",
                fontSize: "1rem",
                fontFamily: "'Noto Serif Telugu', serif",
                background: "transparent",
                color: "#4e342e",
                flexGrow: 1,
                userSelect: "text",
              }}
            />
            {searchTerm && (
              <button
                aria-label="శోధన క్లియర్ చేయండి"
                onClick={clearSearch}
                style={{
                  position: "absolute",
                  right: 10,
                  top: "50%",
                  transform: "translateY(-50%)",
                  background: "transparent",
                  border: "none",
                  color: "#b71c1c",
                  cursor: "pointer",
                  fontSize: "1rem",
                  padding: 0,
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  borderRadius: "50%",
                  transition: "background-color 0.2s ease",
                }}
              >
                <FiX size={16} />
              </button>
            )}
          </div>

          <select
            value={selectedKey}
            onChange={onDropdownChange}
            aria-label="క్షేత్రం ఎంపిక చేయండి"
            style={{
              flex: "0 0 220px",
              padding: "0.6rem 1rem",
              fontSize: "1rem",
              border: "2px solid #b71c1c",
              borderRadius: 8,
              background: "white",
              color: "#4e342e",
              fontFamily: "'Noto Serif Telugu', serif",
              cursor: "pointer",
              boxSizing: "border-box",
              userSelect: "text",
              minWidth: 150,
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

        <div
          role="list"
          tabIndex={-1}
          style={{
            display: "flex",
            flexDirection: "column",
            gap: "1.5rem",
            maxHeight: "50vh",
            overflowY: "auto",
            paddingRight: 8,
            outline: "none",
            userSelect: "text",
          }}
        >
          {displayedSections.length === 0 ? (
            <p
              style={{
                fontSize: "1rem",
                color: "#b71c1c",
                textAlign: "center",
                fontWeight: 700,
                padding: "3rem 0",
                userSelect: "none",
              }}
            >
              ఫలితాలు కనబడలేదు
            </p>
          ) : (
            displayedSections.map((sec) => (
              <article
                key={sec.key}
                id={`section-${sec.key}`}
                role="listitem"
                tabIndex={0}
                aria-selected={selectedKey === sec.key}
                onClick={() => onSectionClick(sec.key, sec.title, sec.content)}
                onKeyDown={(e) => {
                  if (e.key === "Enter" || e.key === " ") {
                    onSectionClick(sec.key, sec.title, sec.content);
                  }
                }}
                style={{
                  background: "white",
                  borderRadius: 12,
                  padding: "1.25rem 2rem",
                  cursor: "pointer",
                  transition:
                    "background-color 0.3s ease, border-color 0.3s ease, box-shadow 0.3s ease",
                  outlineOffset: 4,
                  userSelect: "text",
                  border: selectedKey === sec.key ? "2.5px solid #b71c1c" : "none",
                  boxShadow:
                    selectedKey === sec.key
                      ? "0 8px 20px rgba(183, 28, 28, 0.35)"
                      : "0 4px 10px rgba(183, 28, 28, 0.15)",
                }}
              >
                <h2
                  style={{
                    fontWeight: 900,
                    fontSize: "1.4rem",
                    color: "#b71c1c",
                    marginBottom: "1rem",
                    userSelect: "text",
                    textShadow: "1px 1px 2px rgba(183, 28, 28, 0.3)",
                    letterSpacing: "0.03em",
                  }}
                >
                  {sec.title.trim()}
                </h2>
                <p
                  style={{
                    fontSize: "1rem",
                    lineHeight: 1.6,
                    whiteSpace: "pre-wrap",
                    color: "#4e342e",
                    userSelect: "text",
                    fontVariantEastAsian: "full-width",
                    letterSpacing: "0.03em",
                  }}
                >
                  {sec.content}
                </p>
              </article>
            ))
          )}
        </div>

        {selectedKey && (
          <button
            type="button"
            aria-label="WhatsAppలో పంచుకోండి"
            onClick={() => shareOnWhatsApp(selectedText)}
            style={{
              marginTop: "2.5rem",
              alignSelf: "center",
              backgroundColor: "#25d366",
              border: "none",
              color: "white",
              fontWeight: 700,
              fontSize: "1.1rem",
              cursor: "pointer",
              display: "inline-flex",
              alignItems: "center",
              gap: "0.7rem",
              padding: "0.75rem 2rem",
              borderRadius: "9999px",
              boxShadow: "0 6px 14px rgba(37, 211, 102, 0.5)",
              transition: "background-color 0.3s ease, box-shadow 0.3s ease",
              userSelect: "none",
            }}
            onMouseEnter={(e) => {
              (e.currentTarget.style.backgroundColor = "#128c4a");
              (e.currentTarget.style.boxShadow =
                "0 8px 18px rgba(18, 140, 74, 0.8)");
            }}
            onMouseLeave={(e) => {
              (e.currentTarget.style.backgroundColor = "#25d366");
              (e.currentTarget.style.boxShadow =
                "0 6px 14px rgba(37, 211, 102, 0.5)");
            }}
          >
            <FiShare2 size={20} color="white" aria-hidden="true" />
            <span>వాట్సాప్ లో పంచుకోండి</span>
          </button>
        )}
      </div>
    </section>
  );
}
