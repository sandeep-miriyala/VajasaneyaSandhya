"use client";

/**
 * PravarForm.tsx
 *
 * WCAG 2.1 AA standards applied:
 *  - All inputs have unique id + htmlFor label association
 *  - aria-required, aria-invalid, aria-describedby on inputs
 *  - aria-live="polite" region for dynamic status messages
 *  - aria-live="assertive" for errors
 *  - role="alert" on error messages
 *  - Minimum 4.5:1 colour contrast on all text
 *  - Minimum 44×44px tap targets (py-3 = 48px+)
 *  - focus-visible ring on all interactive elements
 *  - Disabled state communicated via aria-disabled + visual
 *  - Delete confirmation: focus managed, ESC closes, role="dialog"
 *  - MUI icons only (no Lucide)
 *  - aria-label on icon-only buttons
 */

import React, { useState, useEffect, useRef } from "react";
import {
  PersonOutlined,
  PlaceOutlined,
  FormatListBulletedOutlined,
  ContentCopyOutlined,
  FileDownloadOutlined,
  ShareOutlined,
  VolumeUpOutlined,
  StopCircleOutlined,
  DeleteOutlineOutlined,
  CheckCircleOutlined,
  ErrorOutlineOutlined,
  HourglassEmptyOutlined,
} from "@mui/icons-material";
import { GOTRA_GANA_MAP } from "./GotraData";
import { usePravarAgent } from "@/lib/agents/usePravarAgent";

export default function PravarForm() {
  const agent = usePravarAgent();

  const [name,  setName]  = useState("");
  const [gotra, setGotra] = useState("");

  const gana = GOTRA_GANA_MAP.find(i => i.gotra.trim() === gotra.trim())?.gana ?? "";

  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);
  const [audioPlaying,      setAudioPlaying]      = useState(false);
  const [copied,            setCopied]            = useState(false);
  const [errors,            setErrors]            = useState({ name: "", gotra: "" });

  // For managing focus when delete dialog opens
  const deleteConfirmRef = useRef<HTMLDivElement>(null);
  const deleteTriggerRef = useRef<HTMLButtonElement>(null);

  // Load saved profile on mount
  useEffect(() => {
    const saved = agent.load();
    if (saved?.status === "success") {
      setName(saved.name);
      setGotra(saved.gotra);
    }
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Focus delete dialog when it opens
  useEffect(() => {
    if (showDeleteConfirm) {
      deleteConfirmRef.current?.focus();
    }
  }, [showDeleteConfirm]);

  // ESC closes delete dialog
  useEffect(() => {
    const handler = (e: KeyboardEvent) => {
      if (e.key === "Escape" && showDeleteConfirm) {
        setShowDeleteConfirm(false);
        deleteTriggerRef.current?.focus();
      }
    };
    window.addEventListener("keydown", handler);
    return () => window.removeEventListener("keydown", handler);
  }, [showDeleteConfirm]);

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

  const copyText = async () => {
    if (!agent.result.pravarText) return;
    await navigator.clipboard.writeText(agent.result.pravarText);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const downloadText = () => {
    const blob = new Blob([agent.result.pravarText], { type: "text/plain;charset=utf-8" });
    const url  = URL.createObjectURL(blob);
    const a    = document.createElement("a");
    a.href = url; a.download = `${name}_pravar.txt`; a.click();
    URL.revokeObjectURL(url);
  };

  const shareWhatsApp = () => {
    window.open(`https://wa.me/?text=${encodeURIComponent(agent.result.pravarText)}`, "_blank", "noopener,noreferrer");
  };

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

  const confirmReset = () => {
    agent.reset();
    setName(""); setGotra("");
    setErrors({ name: "", gotra: "" });
    setAudioPlaying(false);
    setShowDeleteConfirm(false);
    // Return focus to top of form
    document.getElementById("pravar-name")?.focus();
  };

  const hasResult = agent.result.status === "success";
  const isRunning = agent.result.status === "running";
  const hasError  = agent.result.status === "error";

  return (
    <div className="max-w-lg mx-auto w-full">

      {/* ── HEADER ── */}
      <div
        className="rounded-3xl px-6 pt-6 pb-5 mb-4"
        style={{ background: "linear-gradient(135deg,#4e342e,#6d4c41)" }}
        role="banner"
      >
        <p className="text-amber-300/80 text-xs font-medium mb-1">
          శ్రీ యాజ్ఞవల్క్య గురుభ్యో నమః
        </p>
        <h1 className="text-white font-bold text-2xl">ప్రవర వివరాలు</h1>
        <p className="text-amber-200/70 text-sm mt-1">
          మీ గోత్రం &amp; ప్రవర తెలుసుకోండి
        </p>

        {/* WCAG: aria-live for dynamic welcome */}
        <div aria-live="polite" aria-atomic="true">
          {hasResult && (
            <div className="mt-3 flex items-center gap-2 bg-green-800/40 rounded-2xl px-3 py-2">
              <CheckCircleOutlined
                fontSize="small"
                className="text-green-300 flex-shrink-0"
                aria-hidden="true"
              />
              <p className="text-green-200 text-sm font-medium">
                {agent.result.name} గారి వివరాలు సిద్ధంగా ఉన్నాయి
              </p>
            </div>
          )}
        </div>
      </div>

      {/* ── INFO PARAGRAPH ── */}
      <p className="text-center text-[#5d4037] text-sm leading-relaxed px-2 mb-4">
        ఈ పేజీలో మీ పేరు మరియు గోత్రం నమోదు చేయండి. గణము ఆటోమేటిక్‌గా వస్తుంది.{" "}
        <strong className="text-[#3e2723]">&ldquo;ప్రవర వివరాలు చూపించు&rdquo;</strong>{" "}
        క్లిక్ చేసి వివరాలు చూడండి.{" "}
        మీ డేటా పూర్తిగా{" "}
        <strong className="text-[#3e2723]">మీ బ్రౌజర్‌లోనే</strong>{" "}
        భద్రపరచబడుతుంది — మా సర్వర్‌లో ఎక్కడా నిల్వ చేయబడదు.{" "}
        కాపీ, TXT డౌన్‌లోడ్, ఆడియో వినికిడి, WhatsApp షేర్ వంటి సౌకర్యాలు అందుబాటులో ఉన్నాయి.
      </p>

      {/* ── FORM ── */}
      {/* WCAG: role=form + aria-label */}
      <div
        className="bg-white rounded-3xl border border-amber-100 shadow-sm px-5 py-6 mb-4"
        role="form"
        aria-label="ప్రవర వివరాల ఫారమ్"
      >

        {/* WCAG: assertive live region for agent errors */}
        <div aria-live="assertive" aria-atomic="true">
          {hasError && (
            <div
              role="alert"
              className="flex items-center gap-2 bg-red-50 border border-red-300 rounded-2xl px-4 py-3 mb-5"
            >
              <ErrorOutlineOutlined
                fontSize="small"
                className="text-red-600 flex-shrink-0"
                aria-hidden="true"
              />
              <p className="text-red-700 text-sm font-semibold">{agent.result.error}</p>
            </div>
          )}
        </div>

        {/* NAME */}
        <div className="mb-5">
          {/* WCAG: label linked via htmlFor */}
          <label
            htmlFor="pravar-name"
            className="flex items-center gap-2 text-[#4e342e] font-semibold text-sm mb-2"
          >
            <PersonOutlined fontSize="small" className="text-[#8d6e63]" aria-hidden="true" />
            పేరు
            {/* WCAG: visible required marker + aria-required on input */}
            <span className="text-red-600" aria-hidden="true">*</span>
          </label>
          <input
            id="pravar-name"
            value={name}
            onChange={e => { setName(e.target.value); setErrors(p => ({ ...p, name: "" })); }}
            placeholder="మీ పేరు ఇక్కడ రాయండి"
            data-testid="pravar-name-input"
            aria-required="true"
            aria-invalid={!!errors.name}
            aria-describedby={errors.name ? "name-error" : undefined}
            autoComplete="given-name"
            className={`
              w-full px-4 py-3 rounded-2xl border text-base text-[#3e2723]
              placeholder:text-gray-400 transition-colors
              focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#4e342e] focus-visible:ring-offset-2
              ${errors.name
                ? "border-red-400 bg-red-50"
                : "border-amber-200 bg-amber-50/30 focus:border-amber-500"
              }
            `}
          />
          {/* WCAG: error linked by aria-describedby */}
          {errors.name && (
            <p
              id="name-error"
              role="alert"
              className="text-red-600 text-xs mt-1.5 flex items-center gap-1 font-medium"
            >
              <ErrorOutlineOutlined style={{ fontSize: 14 }} aria-hidden="true" />
              {errors.name}
            </p>
          )}
        </div>

        {/* GOTRA */}
        <div className="mb-5">
          <label
            htmlFor="pravar-gotra"
            className="flex items-center gap-2 text-[#4e342e] font-semibold text-sm mb-2"
          >
            <PlaceOutlined fontSize="small" className="text-[#8d6e63]" aria-hidden="true" />
            గోత్రం
            <span className="text-red-600" aria-hidden="true">*</span>
          </label>
          <select
            id="pravar-gotra"
            value={gotra}
            onChange={e => { setGotra(e.target.value); setErrors(p => ({ ...p, gotra: "" })); }}
            aria-required="true"
            aria-invalid={!!errors.gotra}
            aria-describedby={errors.gotra ? "gotra-error" : undefined}
            className={`
              w-full px-4 py-3 rounded-2xl border text-base text-[#3e2723]
              transition-colors cursor-pointer
              focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#4e342e] focus-visible:ring-offset-2
              ${errors.gotra
                ? "border-red-400 bg-red-50"
                : "border-amber-200 bg-amber-50/30 focus:border-amber-500"
              }
            `}
          >
            <option value="">గోత్రం ఎంచుకోండి</option>
            {[...new Set(GOTRA_GANA_MAP.map(i => i.gotra))].map(g => (
              <option key={g} value={g}>{g.trim()}</option>
            ))}
          </select>
          {errors.gotra && (
            <p
              id="gotra-error"
              role="alert"
              className="text-red-600 text-xs mt-1.5 flex items-center gap-1 font-medium"
            >
              <ErrorOutlineOutlined style={{ fontSize: 14 }} aria-hidden="true" />
              {errors.gotra}
            </p>
          )}
        </div>

        {/* GANA — read only, auto filled */}
        {gana && (
          <div className="mb-6">
            <p
              className="flex items-center gap-2 text-[#4e342e] font-semibold text-sm mb-2"
              id="gana-label"
            >
              <FormatListBulletedOutlined fontSize="small" className="text-[#8d6e63]" aria-hidden="true" />
              గణము
              <span className="text-xs text-green-700 font-normal ml-1">
                (స్వయంచాలకంగా నిండింది)
              </span>
            </p>
            {/* WCAG: readonly field described by label id */}
            <div
              aria-labelledby="gana-label"
              aria-readonly="true"
              className="px-4 py-3 rounded-2xl bg-green-50 border border-green-300 text-green-800 font-semibold text-base"
            >
              {gana.trim()}
            </div>
          </div>
        )}

        {/* GENERATE BUTTON */}
        <button
          type="button"
          onClick={handleGenerate}
          disabled={isRunning}
          aria-disabled={isRunning}
          aria-busy={isRunning}
          className={`
            w-full flex items-center justify-center gap-2
            py-4 rounded-2xl font-bold text-base
            transition-all duration-200
            focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#4e342e] focus-visible:ring-offset-2
            ${isRunning
              ? "bg-amber-200 text-amber-800/60 cursor-not-allowed"
              : "bg-[#4e342e] hover:bg-[#3e2723] active:scale-[0.98] text-amber-200 shadow-md"
            }
          `}
        >
          {isRunning
            ? (
              <>
                <HourglassEmptyOutlined fontSize="small" aria-hidden="true" />
                తయారవుతోంది...
              </>
            ) : "ప్రవర వివరాలు చూపించు"
          }
        </button>
      </div>

      {/* ── RESULT CARD ── */}
      {/* WCAG: aria-live so screen reader announces when result appears */}
      <div aria-live="polite" aria-atomic="false">
        {hasResult && (
          <div
            className="bg-white rounded-3xl border border-amber-100 shadow-sm overflow-hidden mb-4"
            role="region"
            aria-label="ప్రవర వివరాల ఫలితం"
          >
            {/* Result header */}
            <div className="bg-amber-50 border-b border-amber-100 px-5 py-4">
              <p className="text-[#5d4037] font-bold text-base">
                ✦ ప్రవర వివరాలు
              </p>
              <p className="text-[#8d6e63] text-xs mt-0.5">
                {agent.result.gotra} గోత్రం · {agent.result.gana} గణం
              </p>
            </div>

            {/* Pravar text — WCAG: lang attribute for Telugu */}
            <pre
              lang="te"
              className="whitespace-pre-wrap text-[#4e342e] text-sm leading-relaxed px-5 py-5 font-medium"
            >
              {agent.result.pravarText}
            </pre>

            {/* Action buttons */}
            <div className="border-t border-amber-50 px-5 py-4">
              <p className="text-xs text-[#8d6e63] font-semibold mb-3" id="share-label">
                Share చేయండి
              </p>
              <div
                className="grid grid-cols-2 gap-2"
                role="group"
                aria-labelledby="share-label"
              >
                {/* COPY */}
                <button
                  type="button"
                  onClick={copyText}
                  aria-label={copied ? "కాపీ అయింది" : "ప్రవర వివరాలు కాపీ చేయి"}
                  aria-live="polite"
                  className="flex items-center justify-center gap-2 px-3 py-3 rounded-2xl border text-sm font-semibold transition-all active:scale-95 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 focus-visible:ring-offset-1 bg-blue-50 text-blue-800 border-blue-200 hover:bg-blue-100"
                >
                  <ContentCopyOutlined style={{ fontSize: 18 }} aria-hidden="true" />
                  {copied ? "కాపీ అయింది!" : "కాపీ"}
                </button>

                {/* DOWNLOAD */}
                <button
                  type="button"
                  onClick={downloadText}
                  aria-label="ప్రవర వివరాలు TXT గా డౌన్‌లోడ్ చేయి"
                  className="flex items-center justify-center gap-2 px-3 py-3 rounded-2xl border text-sm font-semibold transition-all active:scale-95 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-green-500 focus-visible:ring-offset-1 bg-green-50 text-green-800 border-green-200 hover:bg-green-100"
                >
                  <FileDownloadOutlined style={{ fontSize: 18 }} aria-hidden="true" />
                  డౌన్‌లోడ్
                </button>

                {/* AUDIO */}
                <button
                  type="button"
                  onClick={audioPlaying ? stopAudio : playAudio}
                  aria-label={audioPlaying ? "ఆడియో ఆపు" : "ప్రవర వివరాలు తెలుగులో వినండి"}
                  aria-pressed={audioPlaying}
                  className={`flex items-center justify-center gap-2 px-3 py-3 rounded-2xl border text-sm font-semibold transition-all active:scale-95 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-1 ${
                    audioPlaying
                      ? "bg-gray-100 text-gray-700 border-gray-300 hover:bg-gray-200 focus-visible:ring-gray-500"
                      : "bg-purple-50 text-purple-800 border-purple-200 hover:bg-purple-100 focus-visible:ring-purple-500"
                  }`}
                >
                  {audioPlaying
                    ? <StopCircleOutlined style={{ fontSize: 18 }} aria-hidden="true" />
                    : <VolumeUpOutlined style={{ fontSize: 18 }} aria-hidden="true" />
                  }
                  {audioPlaying ? "ఆపు" : "వినండి"}
                </button>

                {/* WHATSAPP */}
                <button
                  type="button"
                  onClick={shareWhatsApp}
                  aria-label="WhatsApp ద్వారా ప్రవర వివరాలు పంపు"
                  className="flex items-center justify-center gap-2 px-3 py-3 rounded-2xl border text-sm font-semibold transition-all active:scale-95 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500 focus-visible:ring-offset-1 bg-emerald-50 text-emerald-800 border-emerald-200 hover:bg-emerald-100"
                >
                  <ShareOutlined style={{ fontSize: 18 }} aria-hidden="true" />
                  WhatsApp
                </button>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* ── DELETE BUTTON + INLINE DIALOG ── */}
      {(hasResult || name || gotra) && (
        <div className="mb-8">
          {!showDeleteConfirm ? (
            <button
              ref={deleteTriggerRef}
              type="button"
              onClick={() => setShowDeleteConfirm(true)}
              aria-label="నా ప్రవర డేటా తొలగించు"
              aria-expanded={showDeleteConfirm}
              aria-controls="delete-confirm-dialog"
              className="w-full flex items-center justify-center gap-2 py-3.5 rounded-2xl border border-red-300 text-red-700 text-sm font-semibold hover:bg-red-50 transition-colors active:scale-[0.98] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-red-500 focus-visible:ring-offset-2"
            >
              <DeleteOutlineOutlined fontSize="small" aria-hidden="true" />
              డేటా తొలగించు
            </button>
          ) : (
            /* WCAG: role=dialog, aria-modal, aria-labelledby, aria-describedby, tabIndex for focus */
            <div
              id="delete-confirm-dialog"
              ref={deleteConfirmRef}
              role="dialog"
              aria-modal="true"
              aria-labelledby="dialog-title"
              aria-describedby="dialog-desc"
              tabIndex={-1}
              className="rounded-2xl border border-red-300 bg-red-50 overflow-hidden focus-visible:outline-none"
            >
              <div className="px-5 py-5">
                <div className="flex items-start gap-3 mb-5">
                  <div
                    className="w-10 h-10 rounded-full bg-red-100 flex items-center justify-center flex-shrink-0"
                    aria-hidden="true"
                  >
                    <DeleteOutlineOutlined className="text-red-700" />
                  </div>
                  <div>
                    <p
                      id="dialog-title"
                      className="text-red-800 font-bold text-base"
                    >
                      మీ డేటా తొలగించాలా?
                    </p>
                    <p
                      id="dialog-desc"
                      className="text-red-700 text-sm mt-1 leading-relaxed"
                    >
                      మీ పేరు, గోత్రం, ప్రవర వివరాలు అన్నీ తొలగిపోతాయి.
                      ఈ చర్య మళ్ళీ చేయలేరు.
                    </p>
                  </div>
                </div>
                <div className="grid grid-cols-2 gap-3">
                  {/* Cancel — first, so Tab order reaches it first */}
                  <button
                    type="button"
                    onClick={() => {
                      setShowDeleteConfirm(false);
                      deleteTriggerRef.current?.focus();
                    }}
                    className="py-3 rounded-xl border border-gray-300 bg-white text-gray-700 text-sm font-semibold hover:bg-gray-50 transition active:scale-95 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gray-400 focus-visible:ring-offset-1"
                  >
                    వద్దు, ఉంచు
                  </button>
                  {/* Confirm delete */}
                  <button
                    type="button"
                    onClick={confirmReset}
                    className="py-3 rounded-xl bg-red-600 hover:bg-red-700 text-white text-sm font-bold transition active:scale-95 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-red-700 focus-visible:ring-offset-1"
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