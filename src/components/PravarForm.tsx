"use client";

import React, { useState, useEffect } from "react";
import {
  FiUser,
  FiHome,
  FiMapPin,
  FiList,
  FiInfo,
  FiXCircle,
} from "react-icons/fi";

// Type describing Gotra with its Gana and Details
type GotraData = {
  gotra: string;
  gana: string;
  details: string;
};

// Data: list of Gotra and related Gana and details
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

export default function PravarForm() {
  // Form input states
  const [name, setName] = useState("");
  const [surname, setSurname] = useState("");
  const [gotra, setGotra] = useState("");
  const [gana, setGana] = useState("");
  const [maritalStatus, setMaritalStatus] = useState("");
  // UI states
  const [finalMessage, setFinalMessage] = useState<React.ReactNode>(null);
  const [welcomeText, setWelcomeText] = useState<React.ReactNode>(null);
  const [audioPlaying, setAudioPlaying] = useState(false);
  // Validation error messages for each input
  const [errorName, setErrorName] = useState("");
  const [errorSurname, setErrorSurname] = useState("");
  const [errorGotra, setErrorGotra] = useState("");
  const [errorGana, setErrorGana] = useState("");
  const [errorMaritalStatus, setErrorMaritalStatus] = useState("");

  // Automatically update gana when gotra changes
  React.useEffect(() => {
    const matched = GOTRA_GANA_MAP.find((item) => item.gotra === gotra);
    if (matched) setGana(matched.gana);
    else setGana("");
  }, [gotra]);

  // Load saved profile from localStorage on mount
  React.useEffect(() => {
    if (typeof window === "undefined") return;

    const saved = localStorage.getItem("veda_pravar_profile");
    if (saved) {
      const data = JSON.parse(saved);
      setName(data.name || "");
      setSurname(data.surname || "");
      setGotra(data.gotra || "");
      setGana(data.gana || "");
      setMaritalStatus(data.maritalStatus || "");
      if (data.name && data.surname) {
        setWelcomeText(
          <p className="mb-4 p-3 bg-green-100 text-green-800 rounded max-w-lg mx-auto text-center font-medium">
            {data.surname} {data.name} గారి ప్రవర్ వివరాలు ఫైల్ నుండి లోడ్ అయ్యాయి.
          </p>
        );
      }
      if (data.finalMessageDetails !== undefined && data.spousePhrase !== undefined) {
        buildMessage(
          data.name,
          data.surname,
          data.gotra,
          data.gana,
          data.finalMessageDetails,
          data.spousePhrase
        );
      }
    }
  }, []);

  // Clear all validation errors before new validation
  const clearErrors = () => {
    setErrorName("");
    setErrorSurname("");
    setErrorGotra("");
    setErrorGana("");
    setErrorMaritalStatus("");
  };

  // Validate inputs, build message and save profile
  const handleGenerate = () => {
    clearErrors();
    let hasError = false;

    if (name.trim().length < 3) {
      setErrorName("పేరు తప్పనిసరి, కనీసం 3 అక్షరాలు ఉండాలి");
      hasError = true;
    }
    if (!surname.trim()) {
      setErrorSurname("ఇంటి పేరు తప్పనిసరి");
      hasError = true;
    }
    if (!gotra) {
      setErrorGotra("గోత్రం తప్పనిసరి");
      hasError = true;
    }
    if (!gana) {
      setErrorGana("గణము తప్పనిసరి");
      hasError = true;
    }
    if (!maritalStatus) {
      setErrorMaritalStatus("పెళ్లి పరిస్థితి తప్పనిసరి");
      hasError = true;
    }
    if (hasError) return;

    const match = GOTRA_GANA_MAP.find(
      (item) => item.gotra === gotra && item.gana === gana
    );
    if (!match) {
      setErrorGotra("తప్పు గోత్రం లేదా గణము");
      return;
    }

    // Only add spouse phrase if unmarried
    const spousePhrase = maritalStatus === "married" ? "" : "ధర్మపత్నీ సమేతస్య";

    buildMessage(name, surname, gotra, gana, match.details, spousePhrase);

    setWelcomeText(
      <p className="mb-4 p-3 bg-green-100 text-green-800 rounded max-w-lg mx-auto text-center font-medium">
        {surname} {name} గారి ప్రవర్ వివరాలు సృష్టించబడ్డాయి.
      </p>
    );

    // Save profile data with details for persistence
    localStorage.setItem(
      "veda_pravar_profile",
      JSON.stringify({
        name,
        surname,
        gotra,
        gana,
        maritalStatus,
        finalMessageDetails: match.details,
        spousePhrase,
      })
    );
  };

  // Compose final message JSX with highlights
  const buildMessage = (
    name: string,
    surname: string,
    gotra: string,
    gana: string,
    details: string,
    spousePhrase: string
  ) => {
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
          <strong className="text-[#4e342e]">గోత్రం:</strong> {gotra} &nbsp;&nbsp;
          <strong className="text-[#4e342e]">గణము:</strong> {gana}
        </p>
        <br />
        <p>
          <strong className="text-[#4e342e]">ప్రవర వివరాలు:</strong>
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
  };

  // Copy message text to clipboard
  const handleCopy = async () => {
    if (!finalMessage) return;
    try {
      const details = GOTRA_GANA_MAP.find((i) => i.gotra === gotra)?.details || "";

      const text = `
నమస్కారం ${name} ${surname} గారికి

గోత్రం: ${gotra}
గణము: ${gana}

ప్రవర వివరాలు:
చతుస్సాగరపర్యంతం, గోబ్రాణేభ్యః, శుభంభవతు. ప్రవరాన్విత ${details},
శుక్లయజుర్వేద, అంతర్జత, కాణ్వశాఢ్యాయీ, కాత్యయనీ సూత్ర: ${surname} ${name} శర్మ నామధేయస్య,
${maritalStatus === "married" ? "" : "ధర్మపత్నీ సమేతస్య"}
అహంభో, అభివాదయే, అభివాదయామి.
      `.trim();

      await navigator.clipboard.writeText(text);
      alert("ప్రవర వివరాలు కాపీ అయ్యాయి");
    } catch {
      alert("కాపీ విఫలమైంది, దయచేసి మళ్లీ ప్రయత్నించండి");
    }
  };

  // Download message as TXT file
  const handleDownload = () => {
    if (!finalMessage) return;
    const details = GOTRA_GANA_MAP.find((i) => i.gotra === gotra)?.details || "";

    const text = `
నమస్కారం ${name} ${surname} గారికి

గోత్రం: ${gotra}
గణము: ${gana}

ప్రవర వివరాలు:
చతుస్సాగరపర్యంతం, గోబ్రాణేభ్యః, శుభంభవతు. ప్రవరాన్విత ${details},
శుక్లయజుర్వేద, అంతర్జత, కాణ్వశాఢ్యాయీ, కాత్యయనీ సూత్ర: ${surname} ${name} శర్మ నామధేయస్య,
${maritalStatus === "married" ? "" : "ధర్మపత్నీ సమేతస్య"}
అహంభో, అభివాదయే, అభివాదయామి.
    `.trim();

    const blob = new Blob([text], { type: "text/plain;charset=utf-8" });
    const url = URL.createObjectURL(blob);

    const a = document.createElement("a");
    a.href = url;
    a.download = "pravar_details.txt";
    a.click();

    URL.revokeObjectURL(url);
  };

  // Play audio readout using Web Speech API with male Telugu voice
  const handlePlay = () => {
    if (!finalMessage || audioPlaying) return;

    window.speechSynthesis.cancel();

    const details = GOTRA_GANA_MAP.find((i) => i.gotra === gotra)?.details || "";

    const textToSpeak = `
నమస్కారం ${name} ${surname} గారికి,
గోత్రం: ${gotra}, గణము: ${gana}.
ప్రవర వివరాలు:
చతుస్సాగరపర్యంతం, గోబ్రాణేభ్యః, శుభంభవతు. ప్రవరాన్విత ${details},
శుక్లయజుర్వేద, అంతర్జత, కాణ్వశాఢ్యాయీ, కాత్యయనీ సూత్ర: ${surname} ${name} శర్మ నామధేయస్య,
${maritalStatus === "married" ? "" : "ధర్మపత్నీ సమేతస్య"}
అహంభో, అభివాదయే, అభివాదయామి.
    `.trim();

    const utterance = new SpeechSynthesisUtterance(textToSpeak);
    utterance.lang = "te-IN";
    utterance.pitch = 0.8;
    utterance.rate = 0.9;

    const voices = window.speechSynthesis.getVoices();
    const maleVoice = voices.find(
      (v) => v.lang.startsWith("te") && /male|man|raj|chakrapani/i.test(v.name)
    );

    if (maleVoice) utterance.voice = maleVoice;

    utterance.onend = () => setAudioPlaying(false);
    utterance.onerror = () => {
      setAudioPlaying(false);
      alert("ఆడియో ప్లేబ్యాక్ లో లోపం, దయచేసి మళ్లీ ప్రయత్నించండి");
    };

    window.speechSynthesis.speak(utterance);
    setAudioPlaying(true);
  };

  // Stop audio playback
  const handleStop = () => {
    window.speechSynthesis.cancel();
    setAudioPlaying(false);
  };

  // Reset form inputs & local storage
  const handleReset = () => {
    if (confirm("మీ డేటాను రద్దు చేయాలనుకుంటున్నారా?")) {
      setName("");
      setSurname("");
      setGotra("");
      setGana("");
      setMaritalStatus("");
      setFinalMessage(null);
      clearErrors();
      setAudioPlaying(false);
      setWelcomeText(null);
      localStorage.removeItem("veda_pravar_profile");
    }
  };

  // Share details on WhatsApp
  const handleWhatsAppShare = () => {
    if (!finalMessage) {
      alert("దయచేసి ముందుగా వివరాలన్ని పూర్తి చేయండి.");
      return;
    }
    const details = GOTRA_GANA_MAP.find((i) => i.gotra === gotra)?.details || "";
    const message = `
నమస్కారం ${name} ${surname},

గోత్రం: ${gotra}
గణము: ${gana}

ప్రవర వివరాలు:
చతుస్సాగరపర్యంతం, గోబ్రాణేభ్యః, శుభoభవతు. ప్రవరాన్విత ${details},
శుక్లవేద, అంతర్జత, కాణాధ, కాత్యనీస్: ${surname} ${name},
${maritalStatus === "married" ? "" : "ధర్మపత్నీ సమేతస్య"} సమేత.
    `.trim();

    const url = `https://wa.me/?text=${encodeURIComponent(message)}`;
    window.open(url, "_blank");
  };

  return (
    <div className="max-w-lg mx-auto p-6 bg-yellow-50 rounded shadow text-[#4e342e] font-sans w-full">
      {welcomeText}
      <h2 className="text-2xl font-bold mb-6 text-center">ప్రవర వివరాలు</h2>

      {(errorName || errorSurname || errorGotra || errorGana || errorMaritalStatus) && (
        <div className="mb-4 space-y-1 text-red-700 font-semibold">
          {errorName && (
            <p className="flex items-center gap-2">
              <FiXCircle /> {errorName}
            </p>
          )}
          {errorSurname && (
            <p className="flex items-center gap-2">
              <FiXCircle /> {errorSurname}
            </p>
          )}
          {errorGotra && (
            <p className="flex items-center gap-2">
              <FiXCircle /> {errorGotra}
            </p>
          )}
          {errorGana && (
            <p className="flex items-center gap-2">
              <FiXCircle /> {errorGana}
            </p>
          )}
          {errorMaritalStatus && (
            <p className="flex items-center gap-2">
              <FiXCircle /> {errorMaritalStatus}
            </p>
          )}
        </div>
      )}

      <label className="block mb-4" htmlFor="name">
        <div className="flex items-center gap-2 mb-1 font-semibold">
          <FiUser /> పేరు <span className="text-red-600">*</span>
        </div>
        <input
          id="name"
          type="text"
          value={name}
          onChange={(e) => setName(e.target.value)}
          placeholder="మీ పేరు నమోదు చేయండి"
          className="w-full p-2 border border-gray-400 rounded"
          maxLength={30}
        />
      </label>

      <label className="block mb-4" htmlFor="surname">
        <div className="flex items-center gap-2 mb-1 font-semibold">
          <FiHome /> మీ ఇంటి పేరు <span className="text-red-600">*</span>
        </div>
        <input
          id="surname"
          type="text"
          value={surname}
          onChange={(e) => setSurname(e.target.value)}
          placeholder="మీ ఇంటి పేరు నమోదు చేయండి"
          className="w-full p-2 border border-gray-400 rounded"
          maxLength={30}
        />
      </label>

      <label className="block mb-4" htmlFor="gotra">
        <div className="flex items-center gap-2 mb-1 font-semibold">
          <FiMapPin /> గొత్రం <span className="text-red-600">*</span>
        </div>
        <select
          id="gotra"
          value={gotra}
          onChange={(e) => setGotra(e.target.value)}
          className="w-full p-2 border border-gray-400 rounded"
        >
          <option value="">ఎంచుకోండి</option>
          {[...new Set(GOTRA_GANA_MAP.map((item) => item.gotra))].map(
            (g, idx) => (
              <option key={idx} value={g}>
                {g}
              </option>
            )
          )}
        </select>
      </label>

      <label className="block mb-4" htmlFor="gana">
        <div className="flex items-center gap-2 mb-1 font-semibold">
          <FiList /> గణము <span className="text-red-600">*</span>
        </div>
        <select
          id="gana"
          value={gana}
          disabled
          className="w-full p-2 border border-gray-400 rounded bg-gray-200 cursor-not-allowed"
        >
          <option value="">ఎంచుకోండి</option>
          {gotra &&
            GOTRA_GANA_MAP.filter((item) => item.gotra === gotra).map(
              (item, idx) => (
                <option key={idx} value={item.gana}>
                  {item.gana}
                </option>
              )
            )}
        </select>
      </label>

      <label className="block mb-6" htmlFor="maritalStatus">
        <div className="flex items-center gap-2 mb-1 font-semibold">
          <FiInfo /> పెళ్లి స్థితి <span className="text-red-600">*</span>
        </div>
        <select
          id="maritalStatus"
          value={maritalStatus}
          onChange={(e) => setMaritalStatus(e.target.value)}
          className="w-full p-2 border border-gray-400 rounded"
        >
          <option value="">ఎంచుకోండి</option>
          <option value="unmarried">అవివాహిత</option>
          <option value="married">వివాహితం</option>
        </select>
      </label>

      <button
        onClick={handleGenerate}
        className="w-full bg-yellow-400 text-[#4e342e] font-semibold py-2 rounded hover:bg-yellow-500 transition"
      >
        ప్రవర్ వివరాలు చూపించు
      </button>

      {finalMessage && (
        <div className="mt-6 p-4 bg-yellow-100 rounded text-[#4e342e] leading-relaxed whitespace-pre-wrap">
          {finalMessage}
          <div className="flex flex-wrap gap-3 mt-4">
            <button
              type="button"
              onClick={handleCopy}
              className="flex-grow sm:flex-grow-0 bg-blue-500 hover:bg-blue-600 transition text-white py-2 px-4 rounded"
              aria-label="కాపీ చేయి"
            >
              📋 కాపీ చేయి
            </button>
            <button
              type="button"
              onClick={handleDownload}
              className="flex-grow sm:flex-grow-0 bg-green-500 hover:bg-green-600 transition text-white py-2 px-4 rounded"
              aria-label="TXT డౌన్లోడ్"
            >
              ⬇️ TXT డౌన్లోడ్
            </button>
            <button
              type="button"
              onClick={handlePlay}
              disabled={audioPlaying}
              className="flex-grow sm:flex-grow-0 bg-purple-600 disabled:bg-purple-400 hover:bg-purple-700 transition text-white py-2 px-4 rounded"
              aria-label="ఆడియో ప్లే"
            >
              🔊 ఆడియో
            </button>
            <button
              type="button"
              onClick={handleStop}
              disabled={!audioPlaying}
              className="flex-grow sm:flex-grow-0 bg-gray-700 disabled:bg-gray-500 hover:bg-gray-800 transition text-white py-2 px-4 rounded"
              aria-label="ఆడియో ఆపు"
            >
              ⏹ ఆడియో ఆపు
            </button>
            <button
              type="button"
              onClick={handleWhatsAppShare}
              className="flex-grow sm:flex-grow-0 bg-green-700 hover:bg-green-800 transition text-white py-2 px-4 rounded"
              aria-label="WhatsAppలో పంచుకోండి"
            >
              📲 WhatsAppలో పంచుకోండి
            </button>
          </div>
        </div>
      )}

      <button
        type="button"
        onClick={handleReset}
        className="mt-6 w-full bg-red-600 hover:bg-red-700 transition text-white py-2 rounded"
        aria-label="డేటా తొలగించు / రీసెట్"
      >
        డాటా తొలగించు / రీసెట్
      </button>
    </div>
  );
}
