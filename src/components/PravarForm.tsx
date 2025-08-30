"use client";

import React, { useState, useEffect, useRef } from "react";

// Type defining each Gotra entry with related Gana and details
type GotraData = {
  gotra: string;
  gana: string;
  details: string;
};

// Static data map of Gotras and corresponding Ganas & details
const GOTRA_GANA_MAP: GotraData[] = [
  {
    gotra: "కాశ్యపగోత్రము",
    gana: "కాశ్యపగణము",
    details:
      "కాశ్యప, అవత్సార, వైధృవేతి, త్రయార్షేయం(గ్రంథస్థం) అనికొందరున్నూ, కాశ్యప, అవత్సార, నైధృవ, రేవరైభ, శల్య, శాండిల్యేతి సప్తార్షేయ",
  },
  {
    gotra: "భారద్వాజగోత్రం",
    gana: "ఆంగీరస గణము",
    details: "అంగీరస, బార్హస్పత్య, భారద్వాజేతి త్రయార్షేయం",
  },
  {
    gotra: "కౌండిన్య గోత్రము",
    gana: "వశిష్టగణము",
    details: "వాశిష్ఠ, మైత్రావరుణ, కౌండిన్యేతి త్రయార్షేయం",
  },
  {
    gotra: "శ్రీవత్స గోత్రము",
    gana: "భృగుగణము",
    details: "భార్గవ, చ్యావన, అమ్నవా, ఓర్వ, జామదగ్నేతి, పంచార్షేయం",
  },
  {
    gotra: "కౌశిక గోత్రము",
    gana: "విశ్వామిత్రగణము",
    details:
      "విశ్వామిత్ర, అఘమర్షణ, కౌశికేతి త్రయార్షేయం (వైశ్వామిత్ర, దైవరాత, జౌడలేతి అని గ్రంథస్థం)",
  },
  {
    gotra: "ఆత్రేయగోత్రము",
    gana: "అతిగణము",
    details: "ఆత్రేయ, అర్చనానన, శ్వావాన్వేతిత్రయార్షేయం",
  },
  {
    gotra: "హరీతగోత్రము",
    gana: "అగస్త్యగణము",
    details:
      "అగస్త్య, గార్గేయ, విద్యుత్తేతిత్రయార్షేయం (అని వాడుకలోకలదు) అగస్త్యోతి ఏకార్షేయమని ధర్మసింధువు నందు కలదు",
  },
  {
    gotra: "పరాశరగోత్రము",
    gana: "వశిష్టగణము",
    details: "వాశిష్ఠ, శాక్త్య, సారాశర్యేతి త్రయార్షేయం",
  },
  {
    gotra: "అశ్వలాయనగోత్రము",
    gana: "ఆంగీరసగణము",
    details: "ఆంగీరస, ఆయాస్య, గౌతమేతి త్రయార్షేయం",
  },
  {
    gotra: "కౌండిల్య గోత్రము",
    gana: "కాశ్యపగణము",
    details: "కాశ్యప, అసిత, దైవలేతి త్రయార్షేయం",
  },
  {
    gotra: "వశిష్ఠ గోత్రము",
    gana: "వశిష్టగణము",
    details: "వాశిష్ట, ఇన్ద్ర ప్రమద, ఆభరద్వనేతి త్రయార్షేయం",
  },
  {
    gotra: "శౌనక గోత్రము",
    gana: "భృగుగణము",
    details: "భార్గవ, శౌనకూత్ర, గార్త్సమదేతి త్రయార్షేయం",
  },
  {
    gotra: "విశ్వామిత్ర గోత్రము",
    gana: "విశ్వామిత్రగణము",
    details: "వైశ్వామిత్ర, అఘమర్షణ, కౌశికేతి త్రయార్షేయం",
  },
  {
    gotra: "ఋక్షాగోత్రము",
    gana: "ఆంగీరసగణము",
    details: "ఆంగీరస, బార్హస్పత్య, భారద్వాజ, వాన్దనమాతవదనేతి త్రయార్షేయం",
  },
  {
    gotra: "ముద్దలగోత్రము",
    gana: "ఆంగీరసగణము",
    details: "ఆంగీరస భార్మ్యస్వ, మౌన్గల్యేతి త్రయార్షేయం",
  },
  {
    gotra: "ధనంజయగోత్రము",
    gana: "విశ్వామిత్రగణము",
    details: "వైశ్వామిత్ర, మాధుచ్ఛందన, ధానంజయేతి త్రయార్షేయం",
  },
  {
    gotra: "కణ్వగోత్రము",
    gana: "ఆంగీరసగణము",
    details: "ఆంగీరస, ఆజామిళ్ళకాణ్వేతి త్రయార్షేయం",
  },
  {
    gotra: "సాంఖ్యామన గోత్రము",
    gana: "వాశిష్టగణము",
    details: "వాశిష్ట, శక్తి, శాంక్యాయన త్రయార్షేయం",
  },
];

// Main React functional component for Pravar Form
export default function PravarForm() {
  // States for user inputs and app behavior
  const [name, setName] = useState("");
  const [surname, setSurname] = useState("");
  const [gotra, setGotra] = useState("");
  const [gana, setGana] = useState("");
  const [maritalStatus, setMaritalStatus] = useState("unmarried");
  const [finalMessage, setFinalMessage] = useState<React.ReactNode>(null); // Formatted message JSX
  const [error, setError] = useState(""); // Error messages state
  const [audioPlaying, setAudioPlaying] = useState(false); // Flag for audio playing state
  const [welcomeText, setWelcomeText] = useState<React.ReactNode>(null); // Welcome message when data loads

  // Filter Ganas based on selected Gotra (for dynamic select options)
  const filteredGana = GOTRA_GANA_MAP.filter((item) => item.gotra === gotra);

  // Load saved profile data from localStorage on component mount
  useEffect(() => {
    if (typeof window === "undefined") return; // Ensure client side

    const saved = localStorage.getItem("veda_pravar_profile");
    if (saved) {
      const data = JSON.parse(saved);
      setName(data.name);
      setSurname(data.surname || "");
      setGotra(data.gotra);
      setGana(data.gana);
      setMaritalStatus(data.maritalStatus || "unmarried");
      if (data.name && data.surname) {
        setWelcomeText(
          <p className="mb-4 px-4 py-2 rounded bg-green-200 text-green-900 text-center font-semibold text-base sm:text-lg w-full max-w-lg">
            {data.surname} {data.name} గారి ప్రవర్ వివరాలు ఫైల్ నుండి లోడ్ అయ్యాయి.
          </p>
        );
      }
      if (data.finalMessage) {
        buildMessage(
          data.name,
          data.surname,
          data.gotra,
          data.gana,
          filteredGana.length > 0 ? filteredGana[0].details : "",
          data.spousePhrase || ""
        );
      }
    }
  }, []); // Runs once on mount

  // Validate inputs, build message, save to localStorage, and update state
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

    // Find matching gotra-gana details
    const match = GOTRA_GANA_MAP.find(
      (item) => item.gotra === gotra && item.gana === gana
    );
    if (!match) {
      setError("తప్పుడు ఎంపిక");
      return;
    }

    // Phrase for unmarried status
    const spousePhrase = maritalStatus === "married" ? "" : "ధర్మపత్నీ సమేతస్య,";

    // Build and display formatted message
    buildMessage(name, surname, gotra, gana, match.details, spousePhrase);

    // Show welcome confirmation message
    setWelcomeText(
      <p className="mb-4 px-4 py-2 rounded bg-green-200 text-green-900 text-center font-semibold text-base sm:text-lg w-full max-w-lg">
        {surname} {name} గారి ప్రవర్ వివరాలు సృష్టించబడ్డాయి.
      </p>
    );

    // Persist profile data locally
    localStorage.setItem(
      "veda_pravar_profile",
      JSON.stringify({ name, surname, gotra, gana, maritalStatus, finalMessage: "", spousePhrase })
    );
  };

  // Helper: builds JSX formatted message with highlighted name and surname
  function buildMessage(
    name: string,
    surname: string,
    gotra: string,
    gana: string,
    details: string,
    spousePhrase: string
  ) {
    setFinalMessage(
      <>
        <p>
          నమస్కారం{" "}
          <strong className="text-xl font-semibold text-[#4e342e]">
            {name} {surname}
          </strong>{" "}
          గారికి,
        </p>
        <br />
        <p>
          <strong className="text-[#4e342e]">మీ గొత్రం:</strong> {gotra} &nbsp;&nbsp;
          <strong className="text-[#4e342e]">గణము:</strong> {gana}
        </p>
        <br />
        <p>
          <strong className="text-[#4e342e]">మీ ప్రవర వివరాలు:</strong>
          <br />
          చతుస్సాగరపర్యంతం, గోబ్రాణేభ్యః, శుభంభవతు. ప్రవరాన్విత {details},
          <br />
          శుక్లయజుర్వేద, అంతర్జత, కాణ్వశాఢ్యాయీ, కాత్యయనీ సూత్ర:{" "}
          <strong className="text-xl font-semibold text-[#4e342e]">
            {surname} {name}
          </strong>{" "}
          శర్మ నామధేయస్య, {spousePhrase} అహంభో, అభివాదయే, అభివాదయామి.
        </p>
      </>
    );
  }

  // Copy plain text message to clipboard with alert
  const handleCopy = async () => {
    if (!finalMessage) return;
    try {
      const textToCopy = `
నమస్కారం ${name} ${surname} గారికి

మీ గొత్రం: ${gotra}   గణము: ${gana}

మీ ప్రవర వివరాలు:
చతుస్సాగరపర్యంతం, గోబ్రాణేభ్యః, శుభంభవతు. ప్రవరాన్విత ${
        filteredGana.length ? filteredGana[0].details : ""
      }
      , శుక్లయజుర్వేద, అంతర్జత, కాణ్వశాఢ్యాయీ, కాత్యయనీ సూత్ర: ${surname} ${name} శర్మ నామధేయస్య, ${
        maritalStatus === "married" ? "" : "ధర్మపత్నీ సమేతస్య,"
      } అహంభో, అభివాదయే, అభివాదయామి.
`;
      await navigator.clipboard.writeText(textToCopy.trim());
      alert("ప్రవర వివరాలు కాపీ అయ్యాయి!");
    } catch {
      setError("Copy failed. దయచేసి తిరిగి ప్రయత్నించండి.");
    }
  };

  // Download plain text message as .txt file
  const handleDownload = () => {
    if (!finalMessage) return;
    const textToSave = `
నమస్కారం ${name} ${surname} గారికి

మీ గొత్రం: ${gotra}   గణము: ${gana}

మీ ప్రవర వివరాలు:
చతుస్సాగరపర్యంతం, గోబ్రాణేభ్యః, శుభంభవతు. ప్రవరాన్విత ${
      filteredGana.length ? filteredGana[0].details : ""
    }
    , శుక్లయజుర్వేద, అంతర్జత, కాణ్వశాఢ్యాయీ, కాత్యయనీ సూత్ర: ${surname} ${name} శర్మ నామధేయస్య, ${
      maritalStatus === "married" ? "" : "ధర్మపత్నీ సమేతస్య,"
    } అహంభో, అభివాదయే, అభివాదయామి.
`;
    const blob = new Blob([textToSave.trim()], { type: "text/plain;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "pravar_details.txt";
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  // Play Pravar details using male Telugu voice with pitch and rate set
  const handlePlayAudio = () => {
    if (!finalMessage || audioPlaying) return;

    window.speechSynthesis.cancel();

    const plainAudioText = `
నమస్కారం ${name} ${surname} గారికి,
మీ గొత్రం: ${gotra} గణము: ${gana}.
మీ ప్రవర వివరాలు: చతుస్సాగరపర్యంతం, గోబ్రాణేభ్యః, శుభంభవతు. ప్రవరాన్విత ${
      filteredGana.length ? filteredGana[0].details : ""
    }, శుక్లయజుర్వేద, అంతర్జత, కాణ్వశాఢ్యాయీ, కాత్యయనీ సూత్ర: ${surname} ${name} శర్మ నామధేయస్య,${
      maritalStatus === "married" ? "" : "ధర్మపత్నీ సమేతస్య,"
    } అహంభో, అభివాదయే, అభివాదయామి.
    `.trim();

    const utter = new SpeechSynthesisUtterance(plainAudioText);

    utter.lang = "te-IN";
    utter.pitch = 0.8;
    utter.rate = 0.9;

    const voices = window.speechSynthesis.getVoices();
    const teluguVoices = voices.filter((v) => v.lang.startsWith("te"));
    let maleVoice = teluguVoices.find((v) =>
      /male|man|vijaya|chakra|raj/i.test(v.name)
    );
    if (!maleVoice && teluguVoices.length > 0) maleVoice = teluguVoices[0];
    if (maleVoice) utter.voice = maleVoice;

    utter.onend = () => setAudioPlaying(false);
    utter.onerror = () => {
      setAudioPlaying(false);
      setError("ఆడియో ప్లేబ్యాక్ లో పొరపాటు. దయచేసి తిరిగి ప్రయత్నించండి.");
    };

    window.speechSynthesis.speak(utter);
    setAudioPlaying(true);
  };

  // Stop audio playback
  const handleStopAudio = () => {
    window.speechSynthesis.cancel();
    setAudioPlaying(false);
  };

  // Reset form, clear localStorage and states
  const handleReset = () => {
    if (window.confirm("మీ ప్రవర్ సమాచారం తొలగించాలనుకుంటున్నారా?")) {
      setName("");
      setSurname("");
      setGotra("");
      setGana("");
      setMaritalStatus("unmarried");
      setFinalMessage(null);
      setError("");
      setAudioPlaying(false);
      setWelcomeText(null);
      localStorage.removeItem("veda_pravar_profile");
    }
  };

  // Share Pravar details via WhatsApp with encoded message
  const handleShareWhatsApp = () => {
    if (!finalMessage) {
      alert("దయచేసి ముందుగా మీ ప్రవర్ వివరాలు రూపొందించండి");
      return;
    }

    const textToShare = `
నమస్కారం ${name} ${surname} గారికి

మీ గొత్రం: ${gotra}   గణము: ${gana}

మీ ప్రవర వివరాలు:
చతుస్సాగరపర్యంతం, గోబ్రాణేభ్యః, శుభంభవతు. ప్రవరాన్విత ${
      filteredGana.length ? filteredGana[0].details : ""
    }
    , శుక్లయజుర్వేద, అంతర్జత, కాణ్వశాఢ్యాయీ, కాత్యయనీ సూత్ర: ${surname} ${name} శర్మ నామధేయస్య
    ${maritalStatus === "married" ? "" : "ధర్మపత్నీ సమేతస్య,"} అహంభో, అభివాదయే, అభివాదయామి.
    `.trim();

    const encodedText = encodeURIComponent(textToShare);
    const whatsappUrl = `https://wa.me/?text=${encodedText}`;

    window.open(whatsappUrl, "_blank");
  };

  return (
    <div className="max-w-lg mx-auto p-6 bg-yellow-50 rounded shadow text-[#4e342e] font-sans w-full">
      {welcomeText}
      <h2 className="text-2xl font-bold mb-6 text-center">ప్రవర వివరాలు</h2>
      {error && (
        <div className="text-red-700 mb-4 font-semibold whitespace-pre-wrap">{error}</div>
      )}

      <label className="block mb-2">
        పేరు<span className="text-red-600">*</span>:
        <input
          type="text"
          value={name}
          onChange={(e) => setName(e.target.value)}
          placeholder="మీ పేరు నమోదు చేయండి"
          className="w-full p-2 border border-gray-400 rounded mt-1"
          maxLength={30}
          autoComplete="off"
          aria-label="మీ పేరు నమోదు చేయండి"
        />
      </label>

      <label className="block mb-4">
        మీ ఇంటి పేరు<span className="text-red-600">*</span>:
        <input
          type="text"
          value={surname}
          onChange={(e) => setSurname(e.target.value)}
          placeholder="మీ ఇంటి పేరు నమోదు చేయండి"
          className="w-full p-2 border border-gray-400 rounded mt-1"
          maxLength={30}
          autoComplete="off"
          aria-label="మీ ఇంటి పేరు నమోదు చేయండి"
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
          aria-label="గోత్రం ఎంచుకోండి"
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
          aria-label="గణము ఎంచుకోండి"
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
          aria-label="పెళ్లయ్యిందా?"
        >
          <option value="unmarried">కాదు</option>
          <option value="married">అవును</option>
        </select>
      </label>

      <button
        onClick={handleGenerate}
        className="w-full bg-yellow-400 text-[#4e342e] font-semibold py-2 rounded hover:bg-yellow-500 transition"
        type="button"
        aria-label="ప్రవర వివరాలు చూపించు"
      >
        ప్రవర్ వివరాలు చూపించు
      </button>

      {finalMessage && (
        <div className="mt-6 p-4 bg-yellow-100 rounded whitespace-pre-wrap text-[#4e342e] leading-relaxed">
          {finalMessage}
          <div className="flex flex-col gap-2 mt-4 sm:flex-row sm:gap-4">
            <button
              onClick={handleCopy}
              className="flex-1 bg-blue-500 text-white py-2 rounded hover:bg-blue-600 transition"
              aria-label="కాపీ చేయి"
              title="కాపీ చేయి"
              type="button"
            >
              📋 కాపీ చేయి
            </button>
            <button
              onClick={handleDownload}
              className="flex-1 bg-green-500 text-white py-2 rounded hover:bg-green-600 transition"
              aria-label="TXT ఫైల్ డౌన్లోడ్"
              title="TXT ఫైల్ డౌన్లోడ్"
              type="button"
            >
              ⬇️ TXT డౌన్లోడ్
            </button>
            <button
              onClick={handlePlayAudio}
              disabled={audioPlaying}
              className="flex-1 bg-purple-600 text-white py-2 rounded disabled:bg-purple-400 hover:bg-purple-700 transition"
              aria-label="ఆడియో ప్లే"
              title="ఆడియో ప్లే"
              type="button"
            >
              🔊 ఆడియో
            </button>
            <button
              onClick={handleStopAudio}
              disabled={!audioPlaying}
              className="flex-1 bg-gray-700 text-white py-2 rounded disabled:bg-gray-500 hover:bg-gray-800 transition"
              aria-label="ఆడియో ఆపు"
              title="ఆడియో ఆపు"
              type="button"
            >
              ⏹ ఆడియో ఆపు
            </button>
            <button
              onClick={handleShareWhatsApp}
              className="flex-1 bg-green-700 text-white py-2 rounded hover:bg-green-800 transition"
              aria-label="WhatsAppలో పంచుకోండి"
              title="WhatsAppలో పంచుకోండి"
              type="button"
            >
              📲 WhatsAppలో పంచుకోండి
            </button>
          </div>
        </div>
      )}

      <button
        onClick={handleReset}
        className="mt-6 w-full bg-red-600 text-white font-semibold py-2 rounded hover:bg-red-700 transition"
        type="button"
        aria-label="డేటా తొలగించు / రీసెట్"
      >
        డేటా తొలగించు / రీసెట్
      </button>
    </div>
  );
}
