"use client";

import React, { useState, useEffect } from "react";

type GotraData = {
  gotra: string;
  gana: string;
  details: string;
};

const GOTRA_GANA_MAP: GotraData[] = [
  {
    gotra: "కాశ్యప",
    gana: "కాశ్యపగణము",
    details:
      "కాశ్యప, అవత్సార, వైధృవేతి, త్రయార్షేయం(గ్రంథస్థం) అనికొందరున్నూ, కాశ్యప, అవత్సార, నైధృవ, రేవరైభ, శల్య, శాండిల్యేతి సప్తార్షేయ",
  },
  {
    gotra: "భారద్వాజ ",
    gana: "ఆంగీరస గణము",
    details: "అంగీరస, బార్హస్పత్య, భారద్వాజేతి త్రయార్షేయం",
  },
  {
    gotra: "కౌండిన్య ",
    gana: "వశిష్టగణము",
    details: "వాశిష్ఠ, మైత్రావరుణ, కౌండిన్యేతి త్రయార్షేయం",
  },
  {
    gotra: "శ్రీవత్స ",
    gana: "భృగుగణము",
    details: "భార్గవ, చ్యావన, అమ్నవా, ఓర్వ, జామదగ్నేతి, పంచార్షేయం",
  },
  {
    gotra: "కౌశిక ",
    gana: "విశ్వామిత్రగణము",
    details:
      "విశ్వామిత్ర, అఘమర్షణ, కౌశికేతి త్రయార్షేయం (వైశ్వామిత్ర, దైవరాత, జౌడలేతి అని గ్రంథస్థం)",
  },
  {
    gotra: "ఆత్రేయ",
    gana: "అతిగణము",
    details: "ఆత్రేయ, అర్చనానన, శ్వావాన్వేతిత్రయార్షేయం",
  },
  {
    gotra: "హరీత",
    gana: "అగస్త్యగణము",
    details:
      "అగస్త్య, గార్గేయ, విద్యుత్తేతిత్రయార్షేయం (అని వాడుకలోకలదు) అగస్త్యోతి ఏకార్షేయమని ధర్మసింధువు నందు కలదు",
  },
  {
    gotra: "పరాశర",
    gana: "వశిష్టగణము",
    details: "వాశిష్ఠ, శాక్త్య, సారాశర్యేతి త్రయార్షేయం",
  },
  {
    gotra: "అశ్వలాయన",
    gana: "ఆంగీరసగణము",
    details: "ఆంగీరస, ఆయాస్య, గౌతమేతి త్రయార్షేయం",
  },
  {
    gotra: "కౌండిల్య ",
    gana: "కాశ్యపగణము",
    details: "కాశ్యప, అసిత, దైవలేతి త్రయార్షేయం",
  },
  {
    gotra: "వశిష్ఠ ",
    gana: "వశిష్టగణము",
    details: "వాశిష్ట, ఇన్ద్ర ప్రమద, ఆభరద్వనేతి త్రయార్షేయం",
  },
  {
    gotra: "శౌనక ",
    gana: "భృగుగణము",
    details: "భార్గవ, శౌనకూత్ర, గార్త్సమదేతి త్రయార్షేయం",
  },
  {
    gotra: "విశ్వామిత్ర ",
    gana: "విశ్వామిత్రగణము",
    details: "వైశ్వామిత్ర, అఘమర్షణ, కౌశికేతి త్రయార్షేయం",
  },
  {
    gotra: "ఋక్షా",
    gana: "ఆంగీరసగణము",
    details: "ఆంగీరస, బార్హస్పత్య, భారద్వాజ, వాన్దనమాతవదనేతి త్రయార్షేయం",
  },
  {
    gotra: "ముద్దల",
    gana: "ఆంగీరసగణము",
    details: "ఆంగీరస భార్మ్యస్వ, మౌన్గల్యేతి త్రయార్షేయం",
  },
  {
    gotra: "ధనంజయ",
    gana: "విశ్వామిత్రగణము",
    details: "వైశ్వామిత్ర, మాధుచ్ఛందన, ధానంజయేతి త్రయార్షేయం",
  },
  {
    gotra: "కణ్వ",
    gana: "ఆంగీరసగణము",
    details: "ఆంగీరస, ఆజామిళ్ళకాణ్వేతి త్రయార్షేయం",
  },
  {
    gotra: "సాంఖ్యామన ",
    gana: "వాశిష్టగణము",
    details: "వాశిష్ట, శక్తి, శాంక్యాయన త్రయార్షేయం",
  },
];



export default function PravarForm() {
  const [name, setName] = useState("");
  const [surname, setSurname] = useState("");
  const [gotra, setGotra] = useState("");
  const [gana, setGana] = useState("");
  const [maritalStatus, setMaritalStatus] = useState("unmarried");
  const [finalMessage, setFinalMessage] = useState<JSX.Element | null>(null);
  const [error, setError] = useState("");

  const filteredGana = GOTRA_GANA_MAP.filter((item) => item.gotra === gotra);

  useEffect(() => {
    const saved = localStorage.getItem("veda_pravar_profile");
    if (saved) {
      const data = JSON.parse(saved);
      setName(data.name);
      setSurname(data.surname || "");
      setGotra(data.gotra);
      setGana(data.gana);
      setMaritalStatus(data.maritalStatus || "unmarried");
      if (data.finalMessage) {
        buildMessage(data);
      }
    }
  }, []);

  const handleGenerate = () => {
    if (name.trim().length < 3) {
      setError("దయచేసి కనీసం 3 అక్షరాల పేరు నమోదు చేయండి");
      return;
    }
    if (surname.trim() === "") {
      setError("దయచేసి మీ ఇంటి పేరును నమోదు చేయండి");
      return;
    }
    if (!gotra) {
      setError("గోత్రం ఎంచుకోండి");
      return;
    }
    if (!gana) {
      setError("గణము ఎంచుకోండి");
      return;
    }

    setError("");

    const match = GOTRA_GANA_MAP.find(
      (item) => item.gotra === gotra && item.gana === gana
    );

    if (!match) {
      setError("తప్పు ఎంపిక");
      return;
    }

    const spousePhrase = maritalStatus === "married" ? "" : "ధర్మపత్నీ సమేతస్య,";

    buildMessage({ name, surname, gotra, gana, details: match.details, spousePhrase });
    
    localStorage.setItem(
      "veda_pravar_profile",
      JSON.stringify({ name, surname, gotra, gana, maritalStatus, finalMessage: "" })
    );
  };

  function buildMessage(data: { name: string; surname: string; gotra: string; gana: string; details: string; spousePhrase: string }) {
    setFinalMessage(
      <>
        నమస్కారం{" "}
        <strong>
          {data.name} {data.surname}
        </strong>{" "}
        గారికి,
        <br />
        <br />
        <strong>మీ గొత్రం: </strong> {data.gotra} &nbsp;&nbsp; <strong>గణము: </strong> {data.gana}
        <br />
         మీ  ప్రవర్ :<br />
        చతుస్సాగరపర్యంతం, గోబ్రాణేభ్యః, శుభంభవతు. ప్రవరాన్విత {data.details},
        <br />
        శుక్లయజుర్వేద, అంతర్జత, కాణ్వశాఢ్యాయీ, కాత్యయనీ సూత్ర:"   <strong>  {data.name} {data.surname}</strong>    నామధేయస్య, {data.spousePhrase} అహంభో, అభివాదయే, అభివాదయామి.
      </>
    );
  }

  const handleReset = () => {
    if (confirm("మీ ప్రవర్ సమాచారం తొలగించాలి?")) {
      localStorage.removeItem("veda_pravar_profile");
      setName("");
      setSurname("");
      setGotra("");
      setGana("");
      setMaritalStatus("unmarried");
      setFinalMessage(null);
      setError("");
    }
  };

  return (
    <div className="max-w-lg mx-auto p-6 bg-yellow-50 rounded shadow text-[#4e342e] font-sans">
      <h2 className="text-2xl font-bold mb-6 text-center">ప్రవర వివరాలు</h2>
      {error && <div className="text-red-700 mb-4 font-semibold">{error}</div>}

      <label className="block mb-2">
        పేరు<span className="text-red-600">*</span>:
        <input
          type="text"
          value={name}
          onChange={(e) => setName(e.target.value)}
          placeholder="మీ పేరు నమోదు చేయండి"
          className="w-full p-2 border border-gray-400 rounded mt-1"
        />
      </label>

      <label className="block mb-4">
       ఇంటి పేరు<span className="text-red-600">*</span>:
        <input
          type="text"
          value={surname}
          onChange={(e) => setSurname(e.target.value)}
          placeholder="మీ ఇంటి పేరు నమోదు చేయండి"
          className="w-full p-2 border border-gray-400 rounded mt-1"
        />
      </label>

      <label className="block mb-2">
        గొత్రం<span className="text-red-600">*</span>:
        <select
          value={gotra}
          onChange={(e) => {
            setGotra(e.target.value);
            setGana("");
            setFinalMessage(null);
          }}
          className="w-full p-2 border border-gray-400 rounded mt-1"
        >
          <option value="">ఎంచుకోండి</option>
          {[...new Set(GOTRA_GANA_MAP.map((item) => item.gotra))].map((g, i) => (
            <option key={i} value={g}>
              {g}
            </option>
          ))}
        </select>
      </label>

      <label className="block mb-4">
        గణము<span className="text-red-600">*</span>:
        <select
          value={gana}
          onChange={(e) => {
            setGana(e.target.value);
            setFinalMessage(null);
          }}
          disabled={!gotra}
          className="w-full p-2 border border-gray-400 rounded mt-1 disabled:bg-gray-200"
        >
          <option value="">ఎంచుకోండి</option>
          {filteredGana.map((item, i) => (
            <option key={i} value={item.gana}>
              {item.gana}
            </option>
          ))}
        </select>
      </label>

      <label className="block mb-4">
        పెళ్లయిందా?<span className="text-red-600">*</span>:
        <select
          value={maritalStatus}
          onChange={(e) => {
            setMaritalStatus(e.target.value);
            setFinalMessage(null);
          }}
          className="w-full p-2 border border-gray-400 rounded mt-1"
        >
          <option value="unmarried">కాదు</option>
          <option value="married">అవును</option>
        </select>
      </label>

      <button
        onClick={handleGenerate}
        className="w-full bg-yellow-400 text-[#4e342e] font-semibold py-2 rounded hover:bg-yellow-500"
      >
        ప్రవర్ వివరాలు చూపించు
      </button>

      {finalMessage && (
        <div className="mt-6 p-4 bg-yellow-100 rounded whitespace-pre-wrap">
          {finalMessage}
        </div>
      )}

      <button
        onClick={handleReset}
        className="mt-6 w-full bg-red-600 text-white font-semibold py-2 rounded hover:bg-red-700"
      >
        డాటా తొలగించు / రీసెట్
      </button>
    </div>
  );
}
