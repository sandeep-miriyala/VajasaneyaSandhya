"use client";

/**
 * PravarForm.tsx — REDESIGNED
 *
 * Changes from old version:
 * 1. usePravarAgent() — one agent replaces 4 separate functions
 * 2. No MUI imports — Lucide icons + Tailwind only
 * 3. No confirm() dialog — inline slide-down confirmation UI
 * 4. Warm temple aesthetic matching app design
 * 5. Large text for 60+ users
 */

import React, { useState, useEffect } from "react";
import {
  User, MapPin, List, Copy, Download,
  MessageCircle, Volume2, Square,
  Trash2, CheckCircle, AlertCircle, Loader2,
} from "lucide-react";
import { GOTRA_GANA_MAP } from "./GotraData";
import { usePravarAgent } from "../lib/agents/usePravarAgent";

export default function PravarForm() {
  const agent = usePravarAgent();

  const [name,  setName]  = useState("");
  const [gotra, setGotra] = useState("");

  // Gana — auto from gotra (no agent needed, just UI state)
  const gana = GOTRA_GANA_MAP.find(i => i.gotra.trim() === gotra.trim())?.gana ?? "";

  // Inline delete confirmation state
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);

  // Audio state
  const [audioPlaying, setAudioPlaying] = useState(false);

  // Field-level errors
  const [errors, setErrors] = useState({ name: "", gotra: "" });

  // Load saved on mount
  useEffect(() => {
    const saved = agent.load();
    if (saved?.status === "success") {
      setName(saved.name);
      setGotra(saved.gotra);
    }
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Validate before running agent
  const validate = (): boolean => {
    const e = {
      name:  name.trim().length < 2 ? "పేరు కనీసం 2 అక్షరాలు ఉండాలి" : "",
      gotra: !gotra                  ? "గోత్రం ఎంచుకోండి" : "",
    };
    setErrors(e);
    return !e.name && !e.gotra;
  };

  const handleGenerate = () => {
    if (!validate()) return;
    agent.run({ name, gotra });
  };

  // Copy
  const copyText = async () => {
    if (!agent.result.pravarText) return;
    await navigator.clipboard.writeText(agent.result.pravarText);
  };

  // Download
  const downloadText = () => {
    const blob = new Blob([agent.result.pravarText], { type: "text/plain;charset=utf-8" });
    const url  = URL.createObjectURL(blob);
    const a    = document.createElement("a");
    a.href = url; a.download = `${name}_pravar.txt`; a.click();
    URL.revokeObjectURL(url);
  };

  // WhatsApp
  const shareWhatsApp = () => {
    window.open(`https://wa.me/?text=${encodeURIComponent(agent.result.pravarText)}`, "_blank");
  };

  // Audio
  const playAudio = () => {
    if (!agent.result.pravarText) return;
    const u   = new SpeechSynthesisUtterance(agent.result.pravarText);
    u.lang    = "te-IN"; u.rate = 0.9; u.pitch = 0.9;
    u.onend   = () => setAudioPlaying(false);
    u.onerror = () => setAudioPlaying(false);
    setAudioPlaying(true);
    window.speechSynthesis.speak(u);
  };

  const stopAudio = () => {
    window.speechSynthesis.cancel();
    setAudioPlaying(false);
  };

  // Reset — uses inline confirm instead of browser confirm()
  const handleReset = () => {
    setShowDeleteConfirm(true);
  };
  const confirmReset = () => {
    agent.reset();
    setName(""); setGotra("");
    setErrors({ name: "", gotra: "" });
    setAudioPlaying(false);
    setShowDeleteConfirm(false);
  };

  const hasResult = agent.result.status === "success";
  const isRunning = agent.result.status === "running";

  return (
    <div className="max-w-lg mx-auto w-full">

      {/* ── HEADER CARD ── */}
      <div
        className="rounded-3xl px-6 pt-6 pb-5 mb-4"
        style={{ background: "linear-gradient(135deg,#4e342e,#6d4c41)" }}
      >
        <p className="text-amber-300/70 text-xs font-medium mb-1">
          శ్రీ యాజ్ఞవల్క్య గురుభ్యో నమః
        </p>
        <h1 className="text-white font-bold text-2xl">ప్రవర వివరాలు</h1>
        <p className="text-amber-200/60 text-sm mt-1">
          మీ గోత్రం & ప్రవర తెలుసుకోండి
        </p>

        {/* Saved profile welcome */}
        {hasResult && (
          <div className="mt-3 flex items-center gap-2 bg-green-800/40 rounded-2xl px-3 py-2">
            <CheckCircle size={16} className="text-green-300 flex-shrink-0" />
            <p className="text-green-200 text-sm font-medium">
              {agent.result.name} గారి వివరాలు సిద్ధంగా ఉన్నాయి.
            </p>
          </div>
        )}
      </div>

      {/* ── FORM CARD ── */}
      <div className="bg-white rounded-3xl border border-amber-100 shadow-sm px-5 py-6 mb-4">

        {/* Agent error */}
        {agent.result.status === "error" && (
          <div className="flex items-center gap-2 bg-red-50 border border-red-200 rounded-2xl px-4 py-3 mb-5">
            <AlertCircle size={16} className="text-red-500 flex-shrink-0" />
            <p className="text-red-700 text-sm font-medium">{agent.result.error}</p>
          </div>
        )}

        {/* NAME */}
        <div className="mb-5">
          <label className="flex items-center gap-2 text-[#4e342e] font-semibold text-sm mb-2">
            <User size={16} className="text-[#8d6e63]" />
            పేరు <span className="text-red-500">*</span>
          </label>
          <input
            value={name}
            onChange={e => { setName(e.target.value); setErrors(p => ({ ...p, name: "" })); }}
            placeholder="మీ పేరు ఇక్కడ రాయండి"
            data-testid="pravar-name-input"
            className={`
              w-full px-4 py-3 rounded-2xl border text-base text-[#3e2723]
              placeholder:text-gray-300 outline-none transition-colors
              ${errors.name
                ? "border-red-300 bg-red-50 focus:border-red-400"
                : "border-amber-200 bg-amber-50/30 focus:border-amber-400"
              }
            `}
          />
          {errors.name && (
            <p className="text-red-500 text-xs mt-1.5 flex items-center gap-1">
              <AlertCircle size={12} /> {errors.name}
            </p>
          )}
        </div>

        {/* GOTRA */}
        <div className="mb-5">
          <label className="flex items-center gap-2 text-[#4e342e] font-semibold text-sm mb-2">
            <MapPin size={16} className="text-[#8d6e63]" />
            గోత్రం <span className="text-red-500">*</span>
          </label>
          <select
            value={gotra}
            onChange={e => { setGotra(e.target.value); setErrors(p => ({ ...p, gotra: "" })); }}
            className={`
              w-full px-4 py-3 rounded-2xl border text-base text-[#3e2723]
              outline-none transition-colors appearance-none cursor-pointer
              ${errors.gotra
                ? "border-red-300 bg-red-50"
                : "border-amber-200 bg-amber-50/30 focus:border-amber-400"
              }
            `}
          >
            <option value="">గోత్రం ఎంచుకోండి</option>
            {[...new Set(GOTRA_GANA_MAP.map(i => i.gotra))].map(g => (
              <option key={g} value={g}>{g.trim()}</option>
            ))}
          </select>
          {errors.gotra && (
            <p className="text-red-500 text-xs mt-1.5 flex items-center gap-1">
              <AlertCircle size={12} /> {errors.gotra}
            </p>
          )}
        </div>

        {/* GANA — auto filled, read only */}
        {gana && (
          <div className="mb-6">
            <label className="flex items-center gap-2 text-[#4e342e] font-semibold text-sm mb-2">
              <List size={16} className="text-[#8d6e63]" />
              గణము
              <span className="text-xs text-green-600 font-normal ml-1">
                (స్వయంచాలకంగా నిండింది)
              </span>
            </label>
            <div className="px-4 py-3 rounded-2xl bg-green-50 border border-green-200 text-[#1b5e20] font-semibold text-base">
              {gana.trim()}
            </div>
          </div>
        )}

        {/* GENERATE BUTTON */}
        <button
          onClick={handleGenerate}
          disabled={isRunning}
          className={`
            w-full flex items-center justify-center gap-2
            py-4 rounded-2xl font-bold text-base
            transition-all duration-200 active:scale-[0.98]
            shadow-md shadow-amber-900/15
            ${isRunning
              ? "bg-amber-300/60 text-amber-900/60 cursor-not-allowed"
              : "bg-[#4e342e] hover:bg-[#3e2723] text-amber-200"
            }
          `}
        >
          {isRunning
            ? <><Loader2 size={18} className="animate-spin" /> తయారవుతోంది...</>
            : "ప్రవర వివరాలు చూపించు"
          }
        </button>
      </div>

      {/* ── RESULT CARD ── */}
      {hasResult && (
        <div className="bg-white rounded-3xl border border-amber-100 shadow-sm overflow-hidden mb-4">

          {/* Result header */}
          <div className="bg-amber-50 border-b border-amber-100 px-5 py-4">
            <p className="text-[#6d4c41] font-bold text-base">
              ✦ ప్రవర వివరాలు
            </p>
            <p className="text-[#8d6e63] text-xs mt-0.5">
              {agent.result.gotra} గోత్రం · {agent.result.gana} గణం
            </p>
          </div>

          {/* Pravar text */}
          <pre className="whitespace-pre-wrap text-[#4e342e] text-sm leading-relaxed px-5 py-5 font-medium">
            {agent.result.pravarText}
          </pre>

          {/* Action buttons */}
          <div className="border-t border-amber-50 px-5 py-4">
            <p className="text-xs text-[#8d6e63] font-medium mb-3">Share చేయండి</p>
            <div className="grid grid-cols-2 gap-2">
              {[
                {
                  icon: <Copy size={16} />,
                  label: "కాపీ",
                  onClick: copyText,
                  style: "bg-blue-50 text-blue-700 border-blue-200 hover:bg-blue-100",
                },
                {
                  icon: <Download size={16} />,
                  label: "డౌన్లోడ్",
                  onClick: downloadText,
                  style: "bg-green-50 text-green-700 border-green-200 hover:bg-green-100",
                },
                {
                  icon: audioPlaying ? <Square size={16} /> : <Volume2 size={16} />,
                  label: audioPlaying ? "ఆపు" : "వినండి",
                  onClick: audioPlaying ? stopAudio : playAudio,
                  style: audioPlaying
                    ? "bg-gray-100 text-gray-600 border-gray-200 hover:bg-gray-200"
                    : "bg-purple-50 text-purple-700 border-purple-200 hover:bg-purple-100",
                },
                {
                  icon: <MessageCircle size={16} />,
                  label: "WhatsApp",
                  onClick: shareWhatsApp,
                  style: "bg-emerald-50 text-emerald-700 border-emerald-200 hover:bg-emerald-100",
                },
              ].map(btn => (
                <button
                  key={btn.label}
                  onClick={btn.onClick}
                  className={`
                    flex items-center justify-center gap-2
                    px-3 py-3 rounded-2xl border text-sm font-semibold
                    transition-all active:scale-95
                    ${btn.style}
                  `}
                >
                  {btn.icon} {btn.label}
                </button>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* ── DELETE — inline confirmation, no browser confirm() ── */}
      {(hasResult || name || gotra) && (
        <div className="mb-8">
          {!showDeleteConfirm ? (
            <button
              onClick={handleReset}
              className="w-full flex items-center justify-center gap-2 py-3.5 rounded-2xl border border-red-200 text-red-600 text-sm font-semibold hover:bg-red-50 transition-colors active:scale-[0.98]"
            >
              <Trash2 size={16} /> డేటా తొలగించు
            </button>
          ) : (
            /* Inline slide-down confirmation — no browser confirm() */
            <div className="rounded-2xl border border-red-200 bg-red-50 overflow-hidden">
              <div className="px-5 py-4">
                <div className="flex items-start gap-3 mb-4">
                  <div className="w-9 h-9 rounded-full bg-red-100 flex items-center justify-center flex-shrink-0 mt-0.5">
                    <Trash2 size={18} className="text-red-600" />
                  </div>
                  <div>
                    <p className="text-red-800 font-bold text-sm">
                      మీ డేటా తొలగించాలా?
                    </p>
                    <p className="text-red-600 text-xs mt-0.5 leading-relaxed">
                      మీ పేరు, గోత్రం, ప్రవర వివరాలు అన్నీ తొలగిపోతాయి.
                      ఇది మళ్ళీ చేయలేరు.
                    </p>
                  </div>
                </div>
                <div className="grid grid-cols-2 gap-2">
                  <button
                    onClick={() => setShowDeleteConfirm(false)}
                    className="py-3 rounded-xl border border-gray-200 bg-white text-gray-600 text-sm font-semibold hover:bg-gray-50 transition active:scale-95"
                  >
                    వద్దు, ఉంచు
                  </button>
                  <button
                    onClick={confirmReset}
                    className="py-3 rounded-xl bg-red-600 hover:bg-red-700 text-white text-sm font-bold transition active:scale-95"
                  >
                    అవును, తొలగించు
                  </button>
                </div>
              </div>
            </div>
          )}
        </div>
      )}

    </div>
  );
}