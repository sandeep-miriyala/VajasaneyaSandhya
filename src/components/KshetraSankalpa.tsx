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
    content: `అద్య బ్రహ్మణః...... మేరోః దక్షిణదిగ్భాగే వింధ్యస్యోత్తర దిగ్భాగేఆర్యావర్థదేశే అవిముక్త వారాణసీ క్షేత్రే అసివరుణయోర్మధ్యే ఆనందవనే మహాశ్మశానే గౌరీముఖే త్రికంటక విరాజితే భాగీరధ్యాః పశ్చిమే తీరే ఉత్తర వాహిన్యాః బ్రహ్మనాళే మహామణికర్ణికా క్షేత్రే విశ్వేశ్వరాది త్రయంస్త్రింశత్కోటి దేవతా గోబ్రాహ్మణ హరిహర గురు చరణసన్నిధౌ శాలివాహనశకే బౌద్ధావతారే బార్హస్పత్యమానేన సౌర చాంద్రమానాభ్యాం నామ సంవత్సరే....`,
  },
  {
    key: "prayag",
    title: "ప్రయాగే ",
    content: `అద్య బ్రహ్మణ....మేరోః దక్షిణదిగ్భాగే వింధ్యస్యోత్తర దిగ్భాగే ఆర్యావర్తాంతర్గత బ్రహ్మావర్తైక దేశే విష్ణు ప్రజాపతి క్షేత్రే షట్కూల మధ్యే అంతర్వేద్యాం భాగీరధ్యాః పశ్చిమే తీరే కాళింద్యాః ఉత్తరే తీరే వటస్య పూర్వ దిగ్భాగే సమస్తదేవతా.......శ్లో॥ త్రివేణీం మాధవం సోమం భరద్వాజం చ వాసుకిం |వందే అక్షయ వటం శేషంprayాగం తీర్థనాయకం ॥`,
  },
  {
    key: "gayakshetra",
    title: "గయా",
    content: `అద్యబ్రహ్మణఃమేరోః దక్షిణదిగ్భాగే వింధ్యస్యోత్తర దిగ్భాగే ఆర్యావర్తాంతర్గత మగధ దేశే జంపకారణ్యే మధువనే కోలాహలపర్వతే గయాగదాధర క్షేత్రే ఉత్తరవాహిన్యాం ఫల్గున్యాః పశ్చిమే తీరే సమస్తదేవతా.....`,
  },
  {
    key: "haridwar",
    title: "హరిద్వారే ",
    content: `అద్య బ్రహ్మణఃమేరోః దక్షిణదిగ్భాగే వింధ్యస్యోత్తర దిగ్భాగే ఆర్యావర్తాంతర్గత హిమాలయ దేశే కేదారఖండే మాయామండలే దక్షప్రజాపతి క్షేత్రే దక్షిణవాహిన్యాం భాగీరధ్యాః పశ్చిమేతీరే సమస్తదేవతా..........`,
  },
  {
    key: "badrinath",
    title: "బదరీనాధ",
    content: `అద్యబ్రహ్మణః.... మేరోః దక్షిణదిగ్భాగే వింధ్యస్యోత్తర దిగ్భాగే ఆర్యావర్తాంతర్గత హిమాలయ దేశ కేదార బదరీనాధపర్యంతం సర నారాయణయోర్మధ్యే విష్ణుక్షేత్రే బదరీనారాయణ సన్నిధౌ అస్మిన్వర్తమాన ...`,
  },
  {
    key: "maduranagara",
    title: "మధురానగరే ",
    content: `అధ్య బ్రహ్మణః..... మేమరోః దక్షిణదిగ్భాగే వింధ్యస్యోత్తర దిగ్భాగే ఆర్యావర్తాంతర్గత బ్రహ్మావర్తైక దేశే యమునా నదీ దక్షిణతటే బ్రజమండలధామ్నే మధురానామ్నీ నగరేముక్తేశ్వరక్షేత్రే శ్రీకృష్ణప్రాదుర్భావస్థలే సమస్తదేవతా`,
  },
  {
    key: "gokarna",
    title: "గోకర్ణ ",
    content: `అద్య బ్రహ్మణః మేరోః దక్షిణ దిగ్భాగే గోకర్ణ మండలేగోరాష్ట్ర దేశే భాస్కరక్షేత్రే శతశృంగ పర్వత ఉపాస్తేత్రయస్త్రింశత్కోటి దేవతా శ్రీ మహాగణపతి తామ్రగంగా తామ్రగౌరీ సమేత శ్రీమన్మహా బలేశ్వర సన్నిధౌ కోటితీర్థే అస్మిన్వర్తమానేన....`,
  },
  {
    key: "rameshwar",
    title: "రామేశ్వర ",
    content: `
అద్యబ్రహ్మణః.... మేరోః దక్షిణదిగ్భాగే భాస్కరక్షేత్రేగంధమాదన ప్రదేశే రత్నాకర మహోదధి రామేశ్వర కాలభైరవ సేతుమాధవస్వామి సన్నిధౌ విశ్వేశ్వరాది త్రయస్త్రింశత్కోటి దేవతా గోబ్రాహ్మణ హరిహర గురుచరణ సన్నిధౌ`,
  },
  {
    key: "arikesha",
    title: "ఋషీకేష్  ",
    content: `


అద్యబ్రహ్మణఃమేరోః దక్షిణ దిగ్భాగే వింధ్యస్యోత్తర దిగ్భాగే ఆర్యావర్తాంతర్గత హిమాలయ దేశే కేదారఖండే సరనారాయణ క్షేత్రే మాయాపుర్యాం గంగాతీరే ఆస్మిస్వర్తమానేన శాలివాహనశకే.
`,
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
  // your filtering logic here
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
      setSelectedText(`${section.title}\n${section.content}`);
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
    setSelectedText(`${title}\n${content}`);
  };

  React.useEffect(() => {
    if (selectedKey) {
      const el = document.getElementById(`section-${selectedKey}`);
      el?.scrollIntoView({ behavior: "smooth", block: "center" });
    }
  }, [selectedKey]);

  return (
    <section className="kshetra-section">
      <div className="kshetra-container">
        <h1 className="kshetra-main-title">క్షేత్రసంకల్పాః</h1>

        <div className="kshetra-controls">
          <div className="search-wrapper">
            <FiSearch className="search-icon" aria-hidden="true" />
            <input
              type="search"
              className="kshetra-search"
              placeholder="శోధించండి"
              value={searchTerm}
              onChange={onSearchChange}
              aria-label="క్షేత్రసంకల్పాః శోధన"
            />
            {searchTerm && (
              <button
                aria-label="Clear search"
                className="clear-btn"
                onClick={clearSearch}
              >
                <FiX />
              </button>
            )}
          </div>

          <select
            className="kshetra-select"
            value={selectedKey}
            onChange={onDropdownChange}
            aria-label="క్షేత్రం ఎంపిక"
          >
            <option value="">క్షేత్రం ఎంచుకోండి</option>
            {SECTIONS.map((sec) => (
              <option key={sec.key} value={sec.key}>
                {sec.title}
              </option>
            ))}
          </select>
        </div>

        <div className="kshetra-list" role="list" tabIndex={-1}>
          {displayedSections.length === 0 ? (
            <p className="kshetra-no-results">ఫలితాలు కనబడలేదు</p>
          ) : (
            displayedSections.map((sec) => (
              <article
                key={sec.key}
                id={`section-${sec.key}`}
                className={`kshetra-item ${
                  selectedKey === sec.key ? "selected" : ""
                }`}
                role="listitem"
                tabIndex={0}
                aria-selected={selectedKey === sec.key}
                onClick={() => onSectionClick(sec.key, sec.title, sec.content)}
                onKeyDown={(e) => {
                  if (e.key === "Enter" || e.key === " ") {
                    onSectionClick(sec.key, sec.title, sec.content);
                  }
                }}
              >
                <h2 className="kshetra-subtitle">{sec.title}</h2>
                <p className="kshetra-text">{sec.content}</p>
              </article>
            ))
          )}
        </div>

        {selectedKey && (
          <button
            className="kshetra-whatsapp-btn"
            type="button"
            aria-label="WhatsAppలో పంచుకోండి"
            onClick={() => shareOnWhatsApp(selectedText)}
          >
            <FiShare2 aria-hidden="true" />
            <span>WhatsAppలో పంచుకోండి</span>
          </button>
        )}
      </div>
    </section>
  );
}
