"use client";

import React, { useState, useEffect } from "react";
import {
  Person,
  Place,
  List,
  Cancel,
  ContentCopy,
  Download,
  Share,
  VolumeUp,
  StopCircle,
  Star,
} from "@mui/icons-material";

import { GOTRA_GANA_MAP } from "./GotraData";

export default function PravarForm() {
  const [name, setName] = useState("");
  const [gotra, setGotra] = useState("");
  const [gana, setGana] = useState("");
  const [finalText, setFinalText] = useState("");
  const [welcomeText, setWelcomeText] = useState("");
  const [audioPlaying, setAudioPlaying] = useState(false);

  const [errors, setErrors] = useState({
    name: "",
    gotra: "",
    gana: "",
  });

  // Load From LocalStorage
  useEffect(() => {
    if (typeof window === "undefined") return;

    const saved = localStorage.getItem("veda_pravar_profile");
    if (!saved) return;

    const data = JSON.parse(saved);
    setName(data.name || "");
    setGotra(data.gotra || "");
    setGana(data.gana || "");
    setFinalText(data.finalText || "");

    if (data.name) {
      setWelcomeText(`${data.name} గారి వివరాలు లోడ్ అయ్యాయి.`);
    }
  }, []);

  // Auto update Gana
  useEffect(() => {
    const match = GOTRA_GANA_MAP.find((i) => i.gotra === gotra);
    setGana(match ? match.gana : "");
  }, [gotra]);

  // Build Final Text
  const getPravarText = (
    name: string,
    gotra: string,
    gana: string,
    details: string
  ): string => {
    return `
నమస్కారము ${name} గారికి,

పేరు  : ${name}
గోత్రః : ${gotra}
గణః   : ${gana}

చతుస్సాగర పర్యంతం గోబ్రాహ్మణేభ్యః శుభం భవతు । 

${details}

ప్రవరాన్విత ${gotra} గోత్రః — శుక్ల యజుర్వేదాంతర్గత కాణ్వ శాఖాధ్యాయీ,
కాత్యాయన సూత్రః ${name} శర్మాఽహం భో అభివాదయే ॥

ధన్యవాదాలు.

ఇది వాజసనేయీ సంధ్యావందనం ప్రోగ్రామ్ ద్వారా
స్వయంచాలకంగా రూపొందించబడింది.
    `.trim();
  };

  // Validate
  const validate = () => {
    const newErrors = {
      name: name.trim().length < 3 ? "పేరు కనీసం 3 అక్షరాలు ఉండాలి" : "",
      gotra: !gotra ? "గోత్రం తప్పనిసరి" : "",
      gana: !gana ? "గణము తప్పనిసరి" : "",
    };

    setErrors(newErrors);
    return !Object.values(newErrors).some(Boolean);
  };

  const handleGenerate = () => {
    if (!validate()) return;

    const match = GOTRA_GANA_MAP.find((i) => i.gotra === gotra);
    if (!match) {
      setErrors((prev) => ({ ...prev, gotra: "గోత్రం సరైనది కాదు" }));
      return;
    }

    const text = getPravarText(name, gotra, gana, match.details);
    setFinalText(text);
    setWelcomeText(`${name} గారి ప్రవర వివరాలు సిద్ధమయ్యాయి.`);

    localStorage.setItem(
      "veda_pravar_profile",
      JSON.stringify({
        name,
        gotra,
        gana,
        finalText: text,
      })
    );
  };

  // Copy
  const copyText = async () => {
    if (!finalText) return;
    await navigator.clipboard.writeText(finalText);
    alert("కాపీ అయింది!");
  };

  // Download
  const downloadText = () => {
    const blob = new Blob([finalText], { type: "text/plain;charset=utf-8" });
    const url = URL.createObjectURL(blob);

    const a = document.createElement("a");
    a.href = url;
    a.download = `${name}_pravar.txt`;
    a.click();

    URL.revokeObjectURL(url);
  };

  // WhatsApp
  const shareWhatsApp = () => {
    const url = `https://wa.me/?text=${encodeURIComponent(finalText)}`;
    window.open(url, "_blank");
  };

  // Audio
  const playAudio = () => {
    if (!finalText) return;
    const u = new SpeechSynthesisUtterance(finalText);
    u.lang = "te-IN";
    u.rate = 0.9;
    u.pitch = 0.9;

    u.onend = () => setAudioPlaying(false);
    u.onerror = () => setAudioPlaying(false);

    setAudioPlaying(true);
    window.speechSynthesis.speak(u);
  };

  const stopAudio = () => {
    window.speechSynthesis.cancel();
    setAudioPlaying(false);
  };

  // Reset
  const resetForm = () => {
    if (!confirm("మీ మొత్తం డేటా తొలగించబడుతుంది. కొనసాగాలా?")) return;

    setName("");
    setGotra("");
    setGana("");
    setFinalText("");
    setWelcomeText("");

    setErrors({ name: "", gotra: "", gana: "" });
    localStorage.removeItem("veda_pravar_profile");
  };

  // Responsive UI
  return (
    <div className="max-w-lg mx-auto p-4 sm:p-6 bg-white rounded-lg border shadow-sm text-[#4e342e] w-full">

      {welcomeText && (
        <p className="mb-4 p-3 bg-green-100 text-green-800 rounded text-center text-sm sm:text-base font-medium">
          {welcomeText}
        </p>
      )}

      <h2 className="text-xl sm:text-2xl font-bold mb-6 text-center">
        ప్రవర వివరాలు
      </h2>

      {/* ERRORS */}
      {Object.values(errors).some(Boolean) && (
        <div className="mb-4 space-y-1 text-red-700 font-semibold text-sm sm:text-base">
          {errors.name && <p><Cancel /> {errors.name}</p>}
          {errors.gotra && <p><Cancel /> {errors.gotra}</p>}
          {errors.gana && <p><Cancel /> {errors.gana}</p>}
        </div>
      )}

      {/* NAME */}
      <label className="block mb-4">
        <span className="flex items-center gap-2 font-semibold mb-1 text-sm sm:text-base">
          <Person /> పేరు <span className="text-red-600">*</span>
        </span>
        <input
          value={name}
          onChange={(e) => setName(e.target.value)}
          placeholder="మీ పేరు"
          className="w-full p-2 border rounded text-sm sm:text-base" 
         data-testid="pravar-name-input"
        />
      </label>

      {/* GOTRA */}
      <label className="block mb-4">
        <span className="flex items-center gap-2 font-semibold mb-1 text-sm sm:text-base">
          <Place /> గోత్రం <span className="text-red-600">*</span>
        </span>

        <select
          value={gotra}
          onChange={(e) => setGotra(e.target.value)}
          className="w-full p-2 border rounded text-sm sm:text-base"
        >
          <option value="">ఎంచుకోండి</option>
          {[...new Set(GOTRA_GANA_MAP.map((i) => i.gotra))].map((g) => (
            <option key={g} value={g}>{g}</option>
          ))}
        </select>
      </label>

      {/* GANA */}
      <label className="block mb-6">
        <span className="flex items-center gap-2 font-semibold mb-1 text-sm sm:text-base">
          <List /> గణము
        </span>
        <input
          value={gana}
          readOnly
          className="w-full p-2 border rounded bg-gray-200 text-sm sm:text-base"
        />
      </label>

      {/* GENERATE BUTTON */}
      <button
        onClick={handleGenerate}
        className="w-full bg-yellow-500 hover:bg-yellow-600 text-[#4e342e] font-semibold py-2 rounded text-sm sm:text-base"
      >
        ప్రవర వివరాలు చూపించు
      </button>

      {/* FINAL OUTPUT */}
      {finalText && (
        <div className="mt-6 bg-yellow-100 p-4 rounded">

          <div className="flex items-center gap-2 text-yellow-800 mb-3">
            <Star /> <span className="font-semibold text-base sm:text-lg">ప్రవర వివరాలు:</span>
          </div>

          <pre className="whitespace-pre-wrap text-[#4e342e] font-semibold text-sm sm:text-base">
            {finalText}
          </pre>

          {/* ACTION BUTTONS */}
          <div className="flex flex-wrap gap-3 mt-4">

            <button className="btn-blue flex items-center gap-2 text-sm sm:text-base" onClick={copyText}>
              <ContentCopy /> కాపీ
            </button>

            <button className="btn-green flex items-center gap-2 text-sm sm:text-base" onClick={downloadText}>
              <Download /> డౌన్లోడ్
            </button>

            {!audioPlaying ? (
              <button className="btn-purple flex items-center gap-2 text-sm sm:text-base" onClick={playAudio}>
                <VolumeUp /> ఆడియో
              </button>
            ) : (
              <button className="btn-gray flex items-center gap-2 text-sm sm:text-base" onClick={stopAudio}>
                <StopCircle /> ఆపు
              </button>
            )}

            <button className="btn-teal flex items-center gap-2 text-sm sm:text-base" onClick={shareWhatsApp}>
              <Share /> WhatsApp
            </button>
          </div>
        </div>
      )}

      {/* RESET BUTTON */}
      <button
        className="w-full bg-red-600 hover:bg-red-700 text-white py-2 rounded mt-6 text-sm sm:text-base"
        onClick={resetForm}
      >
        డాటా రీసెట్ చేయి
      </button>
    </div>
  );
}
