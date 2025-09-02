"use client";
import React, { useState, useEffect } from "react";
import {
  FiUser,
  FiMapPin,
  FiList,
  FiXCircle,
  FiCopy,
  FiDownload,
  FiShare2,
  FiVolume2,
  FiStopCircle,
  FiStar,
} from "react-icons/fi";
import { GotraData, GOTRA_GANA_MAP } from "./GotraData";

export default function PravarForm() {
  const [name, setName] = useState("");
  const [gotra, setGotra] = useState("");
  const [gana, setGana] = useState("");
  const [finalMessage, setFinalMessage] = useState<React.ReactNode>(null);
  const [welcomeText, setWelcomeText] = useState<React.ReactNode>(null);

  const [errorName, setErrorName] = useState("");
  const [errorGotra, setErrorGotra] = useState("");
  const [errorGana, setErrorGana] = useState("");

  const [audioPlaying, setAudioPlaying] = useState(false);

  useEffect(() => {
    const match = GOTRA_GANA_MAP.find((item) => item.gotra === gotra);
    if (match) setGana(match.gana);
    else setGana("");
  }, [gotra]);

  useEffect(() => {
    if (typeof window === "undefined") return;
    const saved = localStorage.getItem("veda_pravar_profile");
    if (saved) {
      const data = JSON.parse(saved);
      setName(data.name || "");
      setGotra(data.gotra || "");
      setGana(data.gana || "");
      if (data.name) {
        setWelcomeText(
          <p className="mb-4 p-3 bg-green-100 text-green-800 rounded max-w-lg mx-auto text-center font-medium">
            {data.name} గారు, ప్రవర వివరాలు లోడ్ అయ్యాయి.
          </p>
        );
      }
      if (data.finalMessageDetails) {
        buildMessage(data.name, data.gotra, data.gana, data.finalMessageDetails);
      }
    }
  }, []);

  const clearErrors = () => {
    setErrorName("");
    setErrorGotra("");
    setErrorGana("");
  };

  const getPravarText = (name: string, gotra: string, gana: string, details: string): string => {
    return `
    
నమస్కారము ${name} గారికి ,
పేరు : ${name}
గోత్రః: ${gotra}
గణః: ${gana}
చతుస్సాగర పర్యంతం గోబ్రాహ్మణేభ్యః శుభం భవతు ।${details} ప్రవరాన్విత ${gotra} గోత్రః: శుక్ల యజుర్వేదాంతర్గత కాణ్వ శాఖాధ్యాయీ కాత్యాయన సూత్రః ${name} శర్మాఽహం భో అభివాదయే ॥
    
ధన్యవాదాలు,
ఇది వాజసనేయీ సంధ్యావందనం ప్రోగ్రామ్ ద్వారా స్వయంచాలకంగా రూపొందించబడింది.
    `.trim();
  };

  const buildMessage = (name: string, gotra: string, gana: string, details: string) => {
    const pravarText = getPravarText(name, gotra, gana, details);
    setFinalMessage(
      <pre className="whitespace-pre-wrap bg-yellow-100 p-4 rounded text-[#4e342e] font-semibold max-w-xl mx-auto">
        {pravarText}
      </pre>
    );
  };

  const handleGenerate = () => {
    clearErrors();
    let hasError = false;

    if (name.trim().length < 3) {
      setErrorName("పేరు తప్పనిసరి, కనీసం 3 అక్షరాలు ఉండాలి");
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
    if (hasError) return;

    const match = GOTRA_GANA_MAP.find((item) => item.gotra === gotra && item.gana === gana);
    if (!match) {
      setErrorGotra("తప్పు గొత్రము లేదా గణము");
      return;
    }

    buildMessage(name, gotra, gana, match.details);

    setWelcomeText(
      <p className="mb-4 p-3 bg-green-100 rounded max-w-lg mx-auto text-center font-medium text-green-800">
        {name} గారి ప్రవర  వివరాలు సృష్టించబడ్డాయి.
      </p>
    );

    localStorage.setItem(
      "veda_pravar_profile",
      JSON.stringify({ name, gotra, gana, finalMessageDetails: match.details })
    );
  };

  const handleCopy = async () => {
    if (!finalMessage) return;
    const detailsObj = GOTRA_GANA_MAP.find((i) => i.gotra === gotra);
    if (!detailsObj) return;
    const text = getPravarText(name, gotra, gana, detailsObj.details);
    try {
      await navigator.clipboard.writeText(text);
      alert("ప్రవర వివరాలు కాపీ అయ్యాయి");
    } catch {
      alert("కాపీ విఫలమైంది, దయచేసి మళ్లీ ప్రయత్నించండి");
    }
  };

  const handleDownload = () => {
    if (!finalMessage) return;
    const detailsObj = GOTRA_GANA_MAP.find((i) => i.gotra === gotra);
    if (!detailsObj) return;
    const text = getPravarText(name, gotra, gana, detailsObj.details);
    const blob = new Blob([text], { type: "text/plain;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `${name}_pravar.txt`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleWhatsAppShare = () => {
    if (!finalMessage) {
      alert("దయచేసి ముందుగా వివరాలన్ని పూర్తి చేయండి.");
      return;
    }
    const detailsObj = GOTRA_GANA_MAP.find((i) => i.gotra === gotra);
    if (!detailsObj) return;
    const text = getPravarText(name, gotra, gana, detailsObj.details);
    const url = `https://wa.me/?text=${encodeURIComponent(text)}`;
    window.open(url, "_blank");
  };

  const handlePlayAudio = () => {
    if (audioPlaying || !finalMessage) return;
    const detailsObj = GOTRA_GANA_MAP.find((i) => i.gotra === gotra);
    if (!detailsObj) return;
    const textToSpeak = getPravarText(name, gotra, gana, detailsObj.details);
    const utterance = new SpeechSynthesisUtterance(textToSpeak);
    utterance.lang = "te-IN";
    utterance.pitch = 0.8;
    utterance.rate = 0.9;
    utterance.onend = () => setAudioPlaying(false);
    utterance.onerror = () => {
      setAudioPlaying(false);
      alert("ఆడియో ప్లేబ్యాక్ లో లోపం. దయచేసి తిరిగి ప్రయత్నించండి.");
    };
    window.speechSynthesis.speak(utterance);
    setAudioPlaying(true);
  };

  const handleStopAudio = () => {
    window.speechSynthesis.cancel();
    setAudioPlaying(false);
  };

  const handleReset = () => {
    if (confirm("మీ వివరాలను పూర్తిగా తొలగించాలా?")) {
      setName("");
      setGotra("");
      setGana("");
      setFinalMessage(null);
      setWelcomeText(null);
      setErrorName("");
      setErrorGotra("");
      setErrorGana("");
      setAudioPlaying(false);
      localStorage.removeItem("veda_pravar_profile");
    }
  };

  return (
    <div className="max-w-lg mx-auto p-6 bg-yellow-50 rounded shadow text-[#4e342e] font-sans w-full">
      {welcomeText}
      <h2 className="text-2xl font-bold mb-6 text-center">ప్రవర వివరాలు</h2>

      {(errorName || errorGotra || errorGana) && (
        <div className="mb-4 space-y-1 text-red-700 font-semibold">
          {errorName && (
            <p className="flex items-center gap-2">
              <FiXCircle /> {errorName}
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

      <label className="block mb-4" htmlFor="gotra">
        <div className="flex items-center gap-2 mb-1 font-semibold">
          <FiMapPin /> గొత్రం <span className="text-red-600">*</span>
        </div>
        <select
          id="gotra"
          value={gotra}
          onChange={(e) => setGotra(e.target.value)}
          className="w-full p-2 border border-gray-400 rounded max-h-40 overflow-y-auto"
        >
          <option value="">ఎంచుకోండి</option>
          {[...new Set(GOTRA_GANA_MAP.map((item) => item.gotra))].map((g, idx) => (
            <option key={idx} value={g}>
              {g}
            </option>
          ))}
        </select>
      </label>

      <label className="block mb-6" htmlFor="gana">
        <div className="flex items-center gap-2 mb-1 font-semibold">
          <FiList /> గణము <span className="text-red-600">*</span>
        </div>
        <input
          id="gana"
          value={gana}
          readOnly
          disabled
          className="w-full p-2 border border-gray-400 rounded bg-gray-200 cursor-not-allowed"
        />
      </label>

      <button
        onClick={handleGenerate}
        className="w-full bg-yellow-400 text-[#4e342e] font-semibold py-2 rounded hover:bg-yellow-500 transition"
      >
        ప్రవర వివరాలు చూపించు
      </button>

      {finalMessage && (
        <div className="mt-6 p-4 bg-yellow-100 rounded text-[#4e342e] leading-relaxed whitespace-pre-wrap">
          <div className="flex items-center gap-2 mb-2 text-yellow-800">
            <FiStar size={24} />
            <span className="font-semibold text-lg">ప్రవర వివరాలు:</span>
          </div>
          {finalMessage}
          <div className="flex flex-wrap gap-3 mt-4">
            <button
              type="button"
              onClick={handleCopy}
              className="flex-grow sm:flex-grow-0 bg-blue-600 hover:bg-blue-700 transition text-white py-2 px-4 rounded"
              aria-label="కాపీ చేయి"
            >
              📋 కాపీ చేయి
            </button>
            <button
              type="button"
              onClick={handleDownload}
              className="flex-grow sm:flex-grow-0 bg-green-600 hover:bg-green-700 transition text-white py-2 px-4 rounded"
              aria-label="TXT డౌన్లోడ్"
            >
              ⬇️ TXT డౌన్లోడ్
            </button>
            {!audioPlaying ? (
              <button
                type="button"
                onClick={handlePlayAudio}
                className="flex-grow sm:flex-grow-0 bg-purple-600 hover:bg-purple-700 transition text-white py-2 px-4 rounded"
                aria-label="ఆడియో ప్లే"
              >
                🔊 ఆడియో
              </button>
            ) : (
              <button
                type="button"
                onClick={handleStopAudio}
                className="flex-grow sm:flex-grow-0 bg-gray-700 hover:bg-gray-800 transition text-white py-2 px-4 rounded"
                aria-label="ఆడియో ఆపు"
              >
                ⏹ ఆడియో ఆపు
              </button>
            )}
            <button
              type="button"
              onClick={handleWhatsAppShare}
              className="flex-grow sm:flex-grow-0 bg-teal-600 hover:bg-teal-700 transition text-white py-2 px-4 rounded"
              aria-label="WhatsAppలో పంచుకోండి"
            >
              📲 WhatsAppలో పంచుకోండి
            </button>
          </div>
        </div>
      )}

      <button
        onClick={handleReset}
        className="mt-6 w-full bg-red-600 hover:bg-red-700 transition text-white py-2 rounded"
        aria-label="డాటా తొలగించు / రీసెట్"
      >
        డాటా తొలగించు / రీసెట్
      </button>
    </div>
  );
}
