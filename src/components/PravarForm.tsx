"use client";

import React, { useState, useEffect, useRef, useMemo } from "react";
import { PersonOutlined, PlaceOutlined, FormatListBulletedOutlined, ContentCopyOutlined, FileDownloadOutlined, ShareOutlined, VolumeUpOutlined, StopCircleOutlined, CheckCircleOutlined, ErrorOutlineOutlined, AddOutlined, CloseOutlined, GroupsOutlined, ChevronLeftOutlined, SearchOutlined } from "../lib/yuktai-icons";
import { HourglassEmptyOutlined, Person4Outlined } from "../lib/yuktai-icons";
import { DeleteOutlineOutlined } from "../lib/yuktai-icons";
import { GOTRA_GANA_MAP } from "./GotraData";
import { usePravarAgent } from "@/lib/agents/usePravarAgent";

/* ================= TYPES ================= */

type Mode = "single" | "family";

type FamilyMember = {
  id: string;
  name: string;
  gotra: string; // used only when useIndividualGotras is true
};

type MemberResult = {
  id: string;
  name: string;
  gotra: string;
  gana: string;
  pravarText: string;
  status: "running" | "success" | "error";
  error?: string;
};

const GOTRA_OPTIONS = [...new Set(GOTRA_GANA_MAP.map((i) => i.gotra))];

const gotraToGana = (gotra: string) =>
  GOTRA_GANA_MAP.find((i) => i.gotra.trim() === gotra.trim())?.gana?.trim() ?? "";

const makeId = () => Math.random().toString(36).slice(2, 10);

const initialOf = (name: string) => (name.trim()[0] || "?").toUpperCase();

export default function PravarForm() {
  const agent = usePravarAgent();

  const [mode, setMode] = useState<Mode>("single");

  /* ── single-person state (unchanged behaviour) ── */
  const [name, setName] = useState("");
  const [gotra, setGotra] = useState("");
  const gana = gotraToGana(gotra);

  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);
  const [audioPlaying, setAudioPlaying] = useState(false);
  const [copied, setCopied] = useState(false);
  const [errors, setErrors] = useState({ name: "", gotra: "" });

  const deleteConfirmRef = useRef<HTMLDivElement>(null);
  const deleteTriggerRef = useRef<HTMLButtonElement>(null);

  /* ── family/batch state ── */
  const [sharedGotra, setSharedGotra] = useState("");
  const [useIndividualGotras, setUseIndividualGotras] = useState(false);
  const [members, setMembers] = useState<FamilyMember[]>([
    { id: makeId(), name: "", gotra: "" },
    { id: makeId(), name: "", gotra: "" },
  ]);
  const [familyErrors, setFamilyErrors] = useState<Record<string, string>>({});
  const [familyResults, setFamilyResults] = useState<MemberResult[]>([]);
  const [isBatchRunning, setIsBatchRunning] = useState(false);
  const [batchProgress, setBatchProgress] = useState({ done: 0, total: 0 });
  const [playingMemberId, setPlayingMemberId] = useState<string | null>(null);
  const [copiedMemberId, setCopiedMemberId] = useState<string | null>(null);

  // ── family delete confirm ──
  const [showFamilyDeleteConfirm, setShowFamilyDeleteConfirm] = useState(false);
  const familyDeleteConfirmRef = useRef<HTMLDivElement>(null);
  const familyDeleteTriggerRef = useRef<HTMLButtonElement>(null);

  // ── grid / drill-down state (new) ──
  const [selectedMemberId, setSelectedMemberId] = useState<string | null>(null);
  const [memberSearch, setMemberSearch] = useState("");
  const [showFailedOnly, setShowFailedOnly] = useState(false);
  const gridTopRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const saved = agent.load();
    if (saved?.status === "success") {
      setName(saved.name);
      setGotra(saved.gotra);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    if (showDeleteConfirm) deleteConfirmRef.current?.focus();
  }, [showDeleteConfirm]);

  useEffect(() => {
    if (showFamilyDeleteConfirm) familyDeleteConfirmRef.current?.focus();
  }, [showFamilyDeleteConfirm]);

  useEffect(() => {
    const handler = (e: KeyboardEvent) => {
      if (e.key === "Escape" && showDeleteConfirm) {
        setShowDeleteConfirm(false);
        deleteTriggerRef.current?.focus();
      }
      if (e.key === "Escape" && showFamilyDeleteConfirm) {
        setShowFamilyDeleteConfirm(false);
        familyDeleteTriggerRef.current?.focus();
      }
      // Escape also backs out of the drill-down detail view
      if (e.key === "Escape" && selectedMemberId) {
        setSelectedMemberId(null);
      }
    };
    window.addEventListener("keydown", handler);
    return () => window.removeEventListener("keydown", handler);
  }, [showDeleteConfirm, showFamilyDeleteConfirm, selectedMemberId]);

  /* ── single-person handlers (unchanged) ── */

  const validate = (): boolean => {
    const e = {
      name: name.trim().length < 2 ? "పేరు కనీసం 2 అక్షరాలు ఉండాలి" : "",
      gotra: !gotra ? "గోత్రం ఎంచుకోండి" : "",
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
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `${name}_pravar.txt`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const shareWhatsApp = () => {
    window.open(`https://wa.me/?text=${encodeURIComponent(agent.result.pravarText)}`, "_blank", "noopener,noreferrer");
  };

  const playAudio = () => {
    if (!agent.result.pravarText) return;
    const u = new SpeechSynthesisUtterance(agent.result.pravarText);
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

  const confirmReset = () => {
    agent.reset();
    setName("");
    setGotra("");
    setErrors({ name: "", gotra: "" });
    setAudioPlaying(false);
    setShowDeleteConfirm(false);
    document.getElementById("pravar-name")?.focus();
  };

  /* ── family/batch handlers ── */

  const addMember = () => {
    setMembers((m) => [...m, { id: makeId(), name: "", gotra: "" }]);
  };

  const removeMember = (id: string) => {
    setMembers((m) => (m.length > 1 ? m.filter((x) => x.id !== id) : m));
  };

  const updateMemberName = (id: string, value: string) => {
    setMembers((m) => m.map((x) => (x.id === id ? { ...x, name: value } : x)));
    setFamilyErrors((e) => ({ ...e, [`name-${id}`]: "" }));
  };

  const updateMemberGotra = (id: string, value: string) => {
    setMembers((m) => m.map((x) => (x.id === id ? { ...x, gotra: value } : x)));
    setFamilyErrors((e) => ({ ...e, [`gotra-${id}`]: "" }));
  };

  const validateFamily = (): boolean => {
    const e: Record<string, string> = {};
    if (!useIndividualGotras && !sharedGotra) {
      e.sharedGotra = "గోత్రం ఎంచుకోండి";
    }
    members.forEach((m) => {
      if (m.name.trim().length < 2) e[`name-${m.id}`] = "పేరు కనీసం 2 అక్షరాలు ఉండాలి";
      if (useIndividualGotras && !m.gotra) e[`gotra-${m.id}`] = "గోత్రం ఎంచుకోండి";
    });
    setFamilyErrors(e);
    return Object.keys(e).length === 0;
  };

  const runFamilyBatch = async () => {
    if (!validateFamily()) return;

    setIsBatchRunning(true);
    setFamilyResults([]);
    setSelectedMemberId(null);
    setMemberSearch("");
    setShowFailedOnly(false);
    setBatchProgress({ done: 0, total: members.length });

    // Sequential, not Promise.all — keeps the shared agent state (and any
    // rate-limited backend) from having members race each other, and lets
    // results appear one by one for a "mass calculation in progress" feel.
    for (const m of members) {
      const effectiveGotra = useIndividualGotras ? m.gotra : sharedGotra;
      try {
        // NOTE: assumes agent.run resolves with the result object directly.
        // If it currently only updates hook state, this needs that change
        // in usePravarAgent for batch mode to capture each result correctly.
        const result = await agent.run({ name: m.name, gotra: effectiveGotra });
        setFamilyResults((prev) => [
          ...prev,
          {
            id: m.id,
            name: m.name,
            gotra: effectiveGotra,
            gana: gotraToGana(effectiveGotra),
            pravarText: result?.pravarText ?? "",
            status: result?.status === "error" ? "error" : "success",
            error: result?.error,
          },
        ]);
      } catch (err) {
        setFamilyResults((prev) => [
          ...prev,
          {
            id: m.id,
            name: m.name,
            gotra: effectiveGotra,
            gana: gotraToGana(effectiveGotra),
            pravarText: "",
            status: "error",
            error: "వివరాలు తయారు చేయడంలో సమస్య వచ్చింది",
          },
        ]);
      }
      setBatchProgress((p) => ({ ...p, done: p.done + 1 }));
    }

    setIsBatchRunning(false);
  };

  const copyMemberText = async (r: MemberResult) => {
    await navigator.clipboard.writeText(r.pravarText);
    setCopiedMemberId(r.id);
    setTimeout(() => setCopiedMemberId(null), 2000);
  };

  const downloadMemberText = (r: MemberResult) => {
    const blob = new Blob([r.pravarText], { type: "text/plain;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `${r.name}_pravar.txt`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const shareMemberWhatsApp = (r: MemberResult) => {
    window.open(`https://wa.me/?text=${encodeURIComponent(r.pravarText)}`, "_blank", "noopener,noreferrer");
  };

  const toggleMemberAudio = (r: MemberResult) => {
    if (playingMemberId === r.id) {
      window.speechSynthesis.cancel();
      setPlayingMemberId(null);
      return;
    }
    window.speechSynthesis.cancel();
    const u = new SpeechSynthesisUtterance(r.pravarText);
    u.lang = "te-IN";
    u.rate = 0.9;
    u.pitch = 0.9;
    u.onend = () => setPlayingMemberId(null);
    u.onerror = () => setPlayingMemberId(null);
    setPlayingMemberId(r.id);
    window.speechSynthesis.speak(u);
  };

  const downloadAllFamily = () => {
    const combined = familyResults
      .filter((r) => r.status === "success")
      .map((r) => `── ${r.name} (${r.gotra} గోత్రం) ──\n\n${r.pravarText}`)
      .join("\n\n════════════════════\n\n");
    const blob = new Blob([combined], { type: "text/plain;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "కుటుంబం_pravar.txt";
    a.click();
    URL.revokeObjectURL(url);
  };

  const confirmFamilyReset = () => {
    setSharedGotra("");
    setUseIndividualGotras(false);
    setMembers([
      { id: makeId(), name: "", gotra: "" },
      { id: makeId(), name: "", gotra: "" },
    ]);
    setFamilyErrors({});
    setFamilyResults([]);
    setBatchProgress({ done: 0, total: 0 });
    window.speechSynthesis.cancel();
    setPlayingMemberId(null);
    setSelectedMemberId(null);
    setMemberSearch("");
    setShowFailedOnly(false);
    setShowFamilyDeleteConfirm(false);
  };

  const hasResult = agent.result.status === "success";
  const isRunning = agent.result.status === "running";
  const hasError = agent.result.status === "error";

  const successCount = familyResults.filter((r) => r.status === "success").length;
  const failedCount = familyResults.filter((r) => r.status === "error").length;

  const hasFamilyData =
    familyResults.length > 0 ||
    sharedGotra !== "" ||
    members.some((m) => m.name.trim() !== "" || m.gotra !== "");

  // ── grid filtering (new) ──
  const visibleResults = useMemo(() => {
    const q = memberSearch.trim().toLowerCase();
    return familyResults.filter((r) => {
      if (showFailedOnly && r.status !== "error") return false;
      if (q && !r.name.toLowerCase().includes(q)) return false;
      return true;
    });
  }, [familyResults, memberSearch, showFailedOnly]);

  const selectedMember = familyResults.find((r) => r.id === selectedMemberId) ?? null;

  const openMember = (id: string) => {
    setSelectedMemberId(id);
    gridTopRef.current?.scrollIntoView({ block: "start", behavior: "smooth" });
  };

  const closeMember = () => {
    setSelectedMemberId(null);
  };

  return (
    <div className="max-w-lg mx-auto w-full">

      {/* ── HEADER ── */}
      <div
        className="rounded-3xl px-6 pt-6 pb-5 mb-4"
        /* గమనిక: ఇంతకు ముందు రెండవ gradient-stop గా `--link-hover` వాడేవారు — అది dark mode లో
           ప్రకాశవంతమైన బంగారు రంగు (#f6d580) accent టోకెన్, bg టోకెన్ కాదు. దాని వల్ల dark mode లో
           ఈ హెడర్ gradient ముదురు నుంచి ప్రకాశవంతమైన బంగారానికి మారి, దాని మీద తెలుపు/లేత అక్షరాలు
           (1:1 కాంట్రాస్ట్ దాకా) కనిపించకుండా పోయేవి. బదులుగా `--nav-border` (రెండు మోడ్‌లలోనూ
           ముదురు "chrome" టోకెన్) వాడితే rich-indigo gradient అలాగే కనిపిస్తుంది, కానీ WCAG సురక్షితం
           (dark mode లో 8.6:1+, light mode లో 10.5:1+). */
        style={{ background: "linear-gradient(135deg, var(--nav-bg), var(--nav-border))" }}
        role="banner"
      >
          <p className="text-xs font-medium mb-1" style={{ color: "#f2d488" }}>
          శ్రీ యాజ్ఞవల్క్య గురుభ్యో నమః
        </p>
        <h1 className="text-white font-bold text-2xl">ప్రవర వివరాలు</h1>
        <p className="text-sm mt-1" style={{ color: "#dcd9f2" }}>
          మీ గోత్రం &amp; ప్రవర తెలుసుకోండి
        </p>

        <div aria-live="polite" aria-atomic="true">
          {mode === "single" && hasResult && (
            <div className="mt-3 flex items-center gap-2 bg-[var(--success-bg)] rounded-2xl px-3 py-2">
              <CheckCircleOutlined fontSize="small" className="text-green-300 flex-shrink-0" aria-hidden="true" />
              <p className="text-[var(--success)] text-sm font-medium">
                {agent.result.name} గారి వివరాలు సిద్ధంగా ఉన్నాయి
              </p>
            </div>
          )}
          {mode === "family" && successCount > 0 && (
            <div className="mt-3 flex items-center gap-2 bg-[var(--success-bg)] rounded-2xl px-3 py-2">
              <CheckCircleOutlined fontSize="small" className="text-green-300 flex-shrink-0" aria-hidden="true" />
              <p className="text-[var(--success)] text-sm font-medium">
                {successCount} మంది వివరాలు సిద్ధంగా ఉన్నాయి
              </p>
            </div>
          )}
        </div>
      </div>

      {/* ── MODE TOGGLE ── */}
      <div className="flex gap-1 mb-4 bg-[var(--bg-subtle)] rounded-2xl p-1" role="radiogroup" aria-label="ఒకరు లేదా కుటుంబం ఎంచుకోండి">
        <button
          type="button"
          role="radio"
          aria-checked={mode === "single"}
          onClick={() => setMode("single")}
          className={`flex-1 flex items-center justify-center gap-1.5 rounded-xl py-2.5 text-sm font-semibold transition ${
            mode === "single" ? "bg-white text-[#4e342e] shadow-sm" : "text-[#8d6e63]"
          }`}
        >
          <Person4Outlined fontSize="small" aria-hidden="true" />
          ఒకరు
        </button>
        <button
          type="button"
          role="radio"
          aria-checked={mode === "family"}
          onClick={() => setMode("family")}
          className={`flex-1 flex items-center justify-center gap-1.5 rounded-xl py-2.5 text-sm font-semibold transition ${
            mode === "family" ? "bg-white text-[#4e342e] shadow-sm" : "text-[#8d6e63]"
          }`}
        >
          <GroupsOutlined fontSize="small" aria-hidden="true" />
          కుటుంబం
        </button>
      </div>

      {/* ══════════════════ SINGLE MODE (unchanged) ══════════════════ */}
      {mode === "single" && (
        <>
          <p className="text-center text-[var(--text-muted)] text-sm leading-relaxed px-2 mb-4">
            ఈ పేజీలో మీ పేరు మరియు గోత్రం నమోదు చేయండి. గణము ఆటోమేటిక్‌గా వస్తుంది.{" "}
            <strong className="text-[var(--text-main)]">&ldquo;ప్రవర వివరాలు చూపించు&rdquo;</strong>{" "}
            క్లిక్ చేసి వివరాలు చూడండి.{" "}
            మీ డేటా పూర్తిగా <strong className="text-[var(--text-main)]">మీ బ్రౌజర్‌లోనే</strong> భద్రపరచబడుతుంది — మా సర్వర్‌లో ఎక్కడా నిల్వ చేయబడదు.{" "}
            కాపీ, TXT డౌన్‌లోడ్, ఆడియో వినికిడి, WhatsApp షేర్ వంటి సౌకర్యాలు అందుబాటులో ఉన్నాయి.
          </p>

          <div className="bg-white rounded-3xl border border-amber-100 shadow-sm px-5 py-6 mb-4" role="form" aria-label="ప్రవర వివరాల ఫారమ్">
            <div aria-live="assertive" aria-atomic="true">
              {hasError && (
                <div role="alert" className="flex items-center gap-2 bg-red-50 border border-red-300 rounded-2xl px-4 py-3 mb-5">
                  <ErrorOutlineOutlined fontSize="small" className="text-red-600 flex-shrink-0" aria-hidden="true" />
                  <p className="text-red-700 text-sm font-semibold">{agent.result.error}</p>
                </div>
              )}
            </div>

            <div className="mb-5">
              <label htmlFor="pravar-name" className="flex items-center gap-2 text-[#4e342e] font-semibold text-sm mb-2">
                <PersonOutlined fontSize="small" className="text-[#8d6e63]" aria-hidden="true" />
                పేరు
                <span className="text-red-600" aria-hidden="true">*</span>
              </label>
              <input
                id="pravar-name"
                value={name}
                onChange={(e) => { setName(e.target.value); setErrors((p) => ({ ...p, name: "" })); }}
                placeholder="మీ పేరు ఇక్కడ రాయండి"
                data-testid="pravar-name-input"
                aria-required="true"
                aria-invalid={!!errors.name}
                aria-describedby={errors.name ? "name-error" : undefined}
                autoComplete="given-name"
                className={`w-full px-4 py-3 rounded-2xl border text-base text-[#3e2723] placeholder:text-gray-400 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#4e342e] focus-visible:ring-offset-2 ${
                  errors.name ? "border-red-400 bg-red-50" : "border-amber-200 bg-amber-50/30 focus:border-amber-500"
                }`}
              />
              {errors.name && (
                <p id="name-error" role="alert" className="text-red-600 text-xs mt-1.5 flex items-center gap-1 font-medium">
                  <ErrorOutlineOutlined style={{ fontSize: 14 }} aria-hidden="true" />
                  {errors.name}
                </p>
              )}
            </div>

            <div className="mb-5">
              <label htmlFor="pravar-gotra" className="flex items-center gap-2 text-[#4e342e] font-semibold text-sm mb-2">
                <PlaceOutlined fontSize="small" className="text-[#8d6e63]" aria-hidden="true" />
                గోత్రం
                <span className="text-red-600" aria-hidden="true">*</span>
              </label>
              <select
                id="pravar-gotra"
                value={gotra}
                onChange={(e) => { setGotra(e.target.value); setErrors((p) => ({ ...p, gotra: "" })); }}
                aria-required="true"
                aria-invalid={!!errors.gotra}
                aria-describedby={errors.gotra ? "gotra-error" : undefined}
                className={`w-full px-4 py-3 rounded-2xl border text-base text-[#3e2723] transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#4e342e] focus-visible:ring-offset-2 ${
                  errors.gotra ? "border-red-400 bg-red-50" : "border-amber-200 bg-amber-50/30 focus:border-amber-500"
                }`}
              >
                <option value="">గోత్రం ఎంచుకోండి</option>
                {GOTRA_OPTIONS.map((g) => (
                  <option key={g} value={g}>{g.trim()}</option>
                ))}
              </select>
              {errors.gotra && (
                <p id="gotra-error" role="alert" className="text-red-600 text-xs mt-1.5 flex items-center gap-1 font-medium">
                  <ErrorOutlineOutlined style={{ fontSize: 14 }} aria-hidden="true" />
                  {errors.gotra}
                </p>
              )}
            </div>

            {gana && (
              <div className="mb-6">
                <p className="flex items-center gap-2 text-[#4e342e] font-semibold text-sm mb-2" id="gana-label">
                  <FormatListBulletedOutlined fontSize="small" className="text-[#8d6e63]" aria-hidden="true" />
                  గణము
                  <span className="text-xs text-green-700 font-normal ml-1">(స్వయంచాలకంగా నిండింది)</span>
                </p>
                <div aria-labelledby="gana-label" aria-readonly="true" className="px-4 py-3 rounded-2xl bg-green-50 border border-green-300 text-green-800 font-semibold text-base">
                  {gana}
                </div>
              </div>
            )}

            <button
              type="button"
              onClick={handleGenerate}
              disabled={isRunning}
              aria-disabled={isRunning}
              aria-busy={isRunning}
              className={`w-full flex items-center justify-center gap-2 py-4 rounded-2xl font-bold text-base transition-all duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#4e342e] focus-visible:ring-offset-2 ${
                isRunning ? "bg-amber-200 text-amber-800/60 cursor-not-allowed" : "bg-[#4e342e] hover:bg-[#3e2723] active:scale-[0.98] text-amber-200 shadow-md"
              }`}
            >
              {isRunning ? (
                <>
                  <HourglassEmptyOutlined fontSize="small" aria-hidden="true" />
                  తయారవుతోంది...
                </>
              ) : "ప్రవర వివరాలు చూపించు"}
            </button>
          </div>

          <div aria-live="polite" aria-atomic="false">
            {hasResult && (
              <div className="bg-white rounded-3xl border border-amber-100 shadow-sm overflow-hidden mb-4" role="region" aria-label="ప్రవర వివరాల ఫలితం">
                <div className="bg-amber-50 border-b border-amber-100 px-5 py-4">
                  <p className="text-[#5d4037] font-bold text-base">✦ ప్రవర వివరాలు</p>
                  <p className="text-[#8d6e63] text-xs mt-0.5">
                    {agent.result.gotra} గోత్రం · {agent.result.gana} గణం
                  </p>
                </div>

                <pre lang="te" className="whitespace-pre-wrap text-[#4e342e] text-sm leading-relaxed px-5 py-5 font-medium">
                  {agent.result.pravarText}
                </pre>

                <div className="border-t border-amber-50 px-5 py-4">
                  <p className="text-xs text-[#8d6e63] font-semibold mb-3" id="share-label">Share చేయండి</p>
                  <div className="grid grid-cols-2 gap-2" role="group" aria-labelledby="share-label">
                    <button type="button" onClick={copyText} aria-label={copied ? "కాపీ అయింది" : "ప్రవర వివరాలు కాపీ చేయి"} aria-live="polite"
                      className="flex items-center justify-center gap-2 px-3 py-3 rounded-2xl border text-sm font-semibold transition-all active:scale-95 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 focus-visible:ring-offset-1 bg-blue-50 text-blue-800 border-blue-200 hover:bg-blue-100">
                      <ContentCopyOutlined style={{ fontSize: 18 }} aria-hidden="true" />
                      {copied ? "కాపీ అయింది!" : "కాపీ"}
                    </button>

                    <button type="button" onClick={downloadText} aria-label="ప్రవర వివరాలు TXT గా డౌన్‌లోడ్ చేయి"
                      className="flex items-center justify-center gap-2 px-3 py-3 rounded-2xl border text-sm font-semibold transition-all active:scale-95 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-green-500 focus-visible:ring-offset-1 bg-green-50 text-green-800 border-green-200 hover:bg-green-100">
                      <FileDownloadOutlined style={{ fontSize: 18 }} aria-hidden="true" />
                      డౌన్‌లోడ్
                    </button>

                    <button type="button" onClick={audioPlaying ? stopAudio : playAudio} aria-label={audioPlaying ? "ఆడియో ఆపు" : "ప్రవర వివరాలు తెలుగులో వినండి"} aria-pressed={audioPlaying}
                      className={`flex items-center justify-center gap-2 px-3 py-3 rounded-2xl border text-sm font-semibold transition-all active:scale-95 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-1 ${
                        audioPlaying ? "bg-gray-100 text-gray-700 border-gray-300 hover:bg-gray-200 focus-visible:ring-gray-500" : "bg-purple-50 text-purple-800 border-purple-200 hover:bg-purple-100 focus-visible:ring-purple-500"
                      }`}>
                      {audioPlaying ? <StopCircleOutlined style={{ fontSize: 18 }} aria-hidden="true" /> : <VolumeUpOutlined style={{ fontSize: 18 }} aria-hidden="true" />}
                      {audioPlaying ? "ఆపు" : "వినండి"}
                    </button>

                    <button type="button" onClick={shareWhatsApp} aria-label="WhatsApp ద్వారా ప్రవర వివరాలు పంపు"
                      className="flex items-center justify-center gap-2 px-3 py-3 rounded-2xl border text-sm font-semibold transition-all active:scale-95 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500 focus-visible:ring-offset-1 bg-emerald-50 text-emerald-800 border-emerald-200 hover:bg-emerald-100">
                      <ShareOutlined style={{ fontSize: 18 }} aria-hidden="true" />
                      WhatsApp
                    </button>
                  </div>
                </div>
              </div>
            )}
          </div>

          {(hasResult || name || gotra) && (
            <div className="mb-8">
              {!showDeleteConfirm ? (
                <button ref={deleteTriggerRef} type="button" onClick={() => setShowDeleteConfirm(true)}
                  aria-label="నా ప్రవర డేటా తొలగించు" aria-expanded={showDeleteConfirm} aria-controls="delete-confirm-dialog"
                  className="w-full flex items-center justify-center gap-2 py-3.5 rounded-2xl border border-red-300 text-red-700 text-sm font-semibold hover:bg-red-50 transition-colors active:scale-[0.98] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-red-500 focus-visible:ring-offset-2">
                  <DeleteOutlineOutlined fontSize="small" aria-hidden="true" />
                  డేటా తొలగించు
                </button>
              ) : (
                <div id="delete-confirm-dialog" ref={deleteConfirmRef} role="dialog" aria-modal="true" aria-labelledby="dialog-title" aria-describedby="dialog-desc" tabIndex={-1}
                  className="rounded-2xl border border-red-300 bg-red-50 overflow-hidden focus-visible:outline-none">
                  <div className="px-5 py-5">
                    <div className="flex items-start gap-3 mb-5">
                      <div className="w-10 h-10 rounded-full bg-red-100 flex items-center justify-center flex-shrink-0" aria-hidden="true">
                        <DeleteOutlineOutlined className="text-red-700" />
                      </div>
                      <div>
                        <p id="dialog-title" className="text-red-800 font-bold text-base">మీ డేటా తొలగించాలా?</p>
                        <p id="dialog-desc" className="text-red-700 text-sm mt-1 leading-relaxed">
                          మీ పేరు, గోత్రం, ప్రవర వివరాలు అన్నీ తొలగిపోతాయి. ఈ చర్య మళ్ళీ చేయలేరు.
                        </p>
                      </div>
                    </div>
                    <div className="grid grid-cols-2 gap-3">
                      <button type="button" onClick={() => { setShowDeleteConfirm(false); deleteTriggerRef.current?.focus(); }}
                        className="py-3 rounded-xl border border-gray-300 bg-white text-gray-700 text-sm font-semibold hover:bg-gray-50 transition active:scale-95 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gray-400 focus-visible:ring-offset-1">
                        వద్దు, ఉంచు
                      </button>
                      <button type="button" onClick={confirmReset}
                        className="py-3 rounded-xl bg-red-600 hover:bg-red-700 text-white text-sm font-bold transition active:scale-95 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-red-700 focus-visible:ring-offset-1">
                        అవును, తొలగించు
                      </button>
                    </div>
                  </div>
                </div>
              )}
            </div>
          )}
        </>
      )}

      {/* ══════════════════ FAMILY / BATCH MODE ══════════════════ */}
      {mode === "family" && (
        <>
          <p className="text-center text-[#5d4037] text-sm leading-relaxed px-2 mb-4">
            కుటుంబంలో ఎంతమంది పేర్లు అయినా ఒకేసారి చేర్చి, అందరి ప్రవర వివరాలు ఒకేసారి చూడవచ్చు.
            సాధారణంగా కుటుంబం అంతటికీ ఒకే గోత్రం ఉంటుంది — వేరే గోత్రం ఉన్నవారు ఉంటే కింద మార్చుకోవచ్చు.
          </p>

          <div className="bg-white rounded-3xl border border-amber-100 shadow-sm px-5 py-6 mb-4">

            {/* Shared gotra + toggle for individual gotras */}
            <div className="mb-5">
              <div className="flex items-center justify-between mb-2">
                <label htmlFor="shared-gotra" className="flex items-center gap-2 text-[#4e342e] font-semibold text-sm">
                  <PlaceOutlined fontSize="small" className="text-[#8d6e63]" aria-hidden="true" />
                  కుటుంబ గోత్రం
                  {!useIndividualGotras && <span className="text-red-600" aria-hidden="true">*</span>}
                </label>
                <label className="flex items-center gap-1.5 text-xs font-semibold text-[#8d6e63] cursor-pointer">
                  <input
                    type="checkbox"
                    checked={useIndividualGotras}
                    onChange={(e) => setUseIndividualGotras(e.target.checked)}
                    className="w-4 h-4 rounded accent-[#4e342e]"
                  />
                  వేర్వేరు గోత్రాలు
                </label>
              </div>

              {!useIndividualGotras && (
                <>
                  <select
                    id="shared-gotra"
                    value={sharedGotra}
                    onChange={(e) => { setSharedGotra(e.target.value); setFamilyErrors((p) => ({ ...p, sharedGotra: "" })); }}
                    aria-required="true"
                    aria-invalid={!!familyErrors.sharedGotra}
                    className={`w-full px-4 py-3 rounded-2xl border text-base text-[#3e2723] transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#4e342e] focus-visible:ring-offset-2 ${
                      familyErrors.sharedGotra ? "border-red-400 bg-red-50" : "border-amber-200 bg-amber-50/30 focus:border-amber-500"
                    }`}
                  >
                    <option value="">గోత్రం ఎంచుకోండి</option>
                    {GOTRA_OPTIONS.map((g) => (
                      <option key={g} value={g}>{g.trim()}</option>
                    ))}
                  </select>
                  {sharedGotra && (
                    <p className="text-xs text-green-700 font-medium mt-1.5">
                      గణము: {gotraToGana(sharedGotra)} (అందరికీ వర్తిస్తుంది)
                    </p>
                  )}
                  {familyErrors.sharedGotra && (
                    <p role="alert" className="text-red-600 text-xs mt-1.5 flex items-center gap-1 font-medium">
                      <ErrorOutlineOutlined style={{ fontSize: 14 }} aria-hidden="true" />
                      {familyErrors.sharedGotra}
                    </p>
                  )}
                </>
              )}
            </div>

            {/* Member rows */}
            <div className="mb-4">
              <p className="flex items-center gap-2 text-[#4e342e] font-semibold text-sm mb-3">
                <PersonOutlined fontSize="small" className="text-[#8d6e63]" aria-hidden="true" />
                సభ్యుల పేర్లు
              </p>

              <div className="space-y-3">
                {members.map((m, idx) => (
                  <div key={m.id} className="rounded-2xl border border-amber-100 bg-amber-50/30 p-3">
                    <div className="flex items-center gap-2">
                      <input
                        value={m.name}
                        onChange={(e) => updateMemberName(m.id, e.target.value)}
                        placeholder={`సభ్యుడు ${idx + 1} పేరు`}
                        aria-label={`సభ్యుడు ${idx + 1} పేరు`}
                        aria-invalid={!!familyErrors[`name-${m.id}`]}
                        className={`flex-1 px-4 py-2.5 rounded-xl border text-base text-[#3e2723] placeholder:text-gray-400 bg-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#4e342e] focus-visible:ring-offset-1 ${
                          familyErrors[`name-${m.id}`] ? "border-red-400" : "border-amber-200"
                        }`}
                      />
                      {members.length > 1 && (
                        <button
                          type="button"
                          onClick={() => removeMember(m.id)}
                          aria-label={`సభ్యుడు ${idx + 1} తీసివేయి`}
                          className="w-9 h-9 flex-shrink-0 rounded-xl border border-red-200 text-red-600 flex items-center justify-center hover:bg-red-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-red-500"
                        >
                          <CloseOutlined style={{ fontSize: 16 }} />
                        </button>
                      )}
                    </div>

                    {familyErrors[`name-${m.id}`] && (
                      <p role="alert" className="text-red-600 text-xs mt-1.5 ml-1">{familyErrors[`name-${m.id}`]}</p>
                    )}

                    {useIndividualGotras && (
                      <div className="mt-2">
                        <select
                          value={m.gotra}
                          onChange={(e) => updateMemberGotra(m.id, e.target.value)}
                          aria-label={`సభ్యుడు ${idx + 1} గోత్రం`}
                          aria-invalid={!!familyErrors[`gotra-${m.id}`]}
                          className={`w-full px-4 py-2.5 rounded-xl border text-sm text-[#3e2723] bg-white cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#4e342e] focus-visible:ring-offset-1 ${
                            familyErrors[`gotra-${m.id}`] ? "border-red-400" : "border-amber-200"
                          }`}
                        >
                          <option value="">గోత్రం ఎంచుకోండి</option>
                          {GOTRA_OPTIONS.map((g) => (
                            <option key={g} value={g}>{g.trim()}</option>
                          ))}
                        </select>
                        {m.gotra && (
                          <p className="text-xs text-green-700 font-medium mt-1">గణము: {gotraToGana(m.gotra)}</p>
                        )}
                        {familyErrors[`gotra-${m.id}`] && (
                          <p role="alert" className="text-red-600 text-xs mt-1">{familyErrors[`gotra-${m.id}`]}</p>
                        )}
                      </div>
                    )}
                  </div>
                ))}
              </div>

              <button
                type="button"
                onClick={addMember}
                className="mt-3 w-full flex items-center justify-center gap-1.5 py-2.5 rounded-xl border border-dashed border-amber-300 text-[#8d6e63] text-sm font-semibold hover:bg-amber-50 transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#4e342e] focus-visible:ring-offset-1"
              >
                <AddOutlined fontSize="small" aria-hidden="true" />
                సభ్యుడిని చేర్చు
              </button>
            </div>

            <button
              type="button"
              onClick={runFamilyBatch}
              disabled={isBatchRunning}
              aria-busy={isBatchRunning}
              className={`w-full flex items-center justify-center gap-2 py-4 rounded-2xl font-bold text-base transition-all duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#4e342e] focus-visible:ring-offset-2 ${
                isBatchRunning ? "bg-amber-200 text-amber-800/60 cursor-not-allowed" : "bg-[#4e342e] hover:bg-[#3e2723] active:scale-[0.98] text-amber-200 shadow-md"
              }`}
            >
              {isBatchRunning ? (
                <>
                  <HourglassEmptyOutlined fontSize="small" aria-hidden="true" />
                  తయారవుతోంది... ({batchProgress.done}/{batchProgress.total})
                </>
              ) : `అందరి వివరాలు చూపించు (${members.length})`}
            </button>
          </div>

          {/* ══════════════ RESULTS: grid → drill-down (new) ══════════════ */}
          {familyResults.length > 0 && (
            <div className="mb-8" aria-live="polite" ref={gridTopRef}>

              {successCount > 1 && !selectedMember && (
                <button
                  type="button"
                  onClick={downloadAllFamily}
                  className="w-full mb-3 flex items-center justify-center gap-2 py-3 rounded-2xl border border-green-300 bg-green-50 text-green-800 text-sm font-semibold hover:bg-green-100 transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-green-500 focus-visible:ring-offset-1"
                >
                  <FileDownloadOutlined style={{ fontSize: 18 }} aria-hidden="true" />
                  అందరి వివరాలు ఒకే ఫైల్‌గా డౌన్‌లోడ్ చేయి
                </button>
              )}

              {!selectedMember ? (
                <>
                  {/* search + failed-only filter, only worth showing once there's enough to filter */}
                  {familyResults.length > 4 && (
                    <div className="flex gap-2 mb-3">
                      <div className="relative flex-1">
                        <SearchOutlined
                          style={{ fontSize: 18 }}
                          className="absolute left-3 top-1/2 -translate-y-1/2 text-[#8d6e63]"
                          aria-hidden="true"
                        />
                        <input
                          value={memberSearch}
                          onChange={(e) => setMemberSearch(e.target.value)}
                          placeholder="పేరు వెతకండి"
                          aria-label="పేరు వెతకండి"
                          className="w-full pl-9 pr-3 py-2.5 rounded-xl border border-amber-200 bg-white text-sm text-[#3e2723] placeholder:text-gray-400 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#4e342e] focus-visible:ring-offset-1"
                        />
                      </div>
                      {failedCount > 0 && (
                        <button
                          type="button"
                          onClick={() => setShowFailedOnly((v) => !v)}
                          aria-pressed={showFailedOnly}
                          className={`flex-shrink-0 px-3 py-2.5 rounded-xl border text-xs font-semibold transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-red-500 ${
                            showFailedOnly
                              ? "bg-red-600 text-white border-red-600"
                              : "bg-white text-red-700 border-red-200 hover:bg-red-50"
                          }`}
                        >
                          విఫలమైనవి ({failedCount})
                        </button>
                      )}
                    </div>
                  )}

                  {/* GRID */}
                  {visibleResults.length === 0 ? (
                    <p className="text-center text-sm text-[#8d6e63] py-8">ఫలితాలు కనిపించలేదు</p>
                  ) : (
                    <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                      {visibleResults.map((r) => (
                        <button
                          key={r.id}
                          type="button"
                          onClick={() => openMember(r.id)}
                          aria-label={`${r.name} వివరాలు చూడండి`}
                          className="relative flex flex-col items-center gap-2 rounded-2xl bg-white border border-amber-100 shadow-sm p-4 text-center transition hover:border-amber-300 hover:shadow focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#4e342e] focus-visible:ring-offset-1"
                        >
                          {/* status marker */}
                          <span className="absolute top-2 right-2" aria-hidden="true">
                            {r.status === "error" ? (
                              <ErrorOutlineOutlined style={{ fontSize: 16 }} className="text-red-500" />
                            ) : (
                              <CheckCircleOutlined style={{ fontSize: 16 }} className="text-green-500" />
                            )}
                          </span>

                          {/* initial avatar */}
                          <div
                            className={`w-11 h-11 rounded-full flex items-center justify-center font-bold text-base ${
                              r.status === "error" ? "bg-red-100 text-red-700" : "bg-amber-100 text-[#4e342e]"
                            }`}
                          >
                            {initialOf(r.name)}
                          </div>

                          <div className="min-w-0 w-full">
                            <p className="text-sm font-semibold text-[#3e2723] truncate">{r.name}</p>
                            <p className="text-xs text-[#8d6e63] truncate">
                              {r.status === "error" ? "విఫలమైంది" : `${r.gotra} గోత్రం`}
                            </p>
                          </div>
                        </button>
                      ))}
                    </div>
                  )}
                </>
              ) : (
                /* ── DRILL-DOWN: single member detail, same actions as before ── */
                <div className="bg-white rounded-3xl border border-amber-100 shadow-sm overflow-hidden" role="region" aria-label={`${selectedMember.name} ప్రవర వివరాలు`}>
                  <button
                    type="button"
                    onClick={closeMember}
                    className="flex items-center gap-1 px-5 pt-4 text-sm font-semibold text-[#4e342e] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#4e342e] focus-visible:ring-offset-1 rounded"
                  >
                    <ChevronLeftOutlined fontSize="small" aria-hidden="true" />
                    అందరూ
                  </button>

                  {selectedMember.status === "error" ? (
                    <div role="alert" className="flex items-center gap-2 bg-red-50 mx-5 my-4 rounded-2xl px-4 py-3">
                      <ErrorOutlineOutlined fontSize="small" className="text-red-600 flex-shrink-0" aria-hidden="true" />
                      <p className="text-red-700 text-sm font-semibold">
                        {selectedMember.name}: {selectedMember.error ?? "వివరాలు రాలేదు"}
                      </p>
                    </div>
                  ) : (
                    <>
                      <div className="bg-amber-50 border-b border-amber-100 px-5 py-4 mt-4">
                        <p className="text-[#5d4037] font-bold text-base">{selectedMember.name}</p>
                        <p className="text-[#8d6e63] text-xs mt-0.5">
                          {selectedMember.gotra} గోత్రం · {selectedMember.gana} గణం
                        </p>
                      </div>

                      <pre lang="te" className="whitespace-pre-wrap text-[#4e342e] text-sm leading-relaxed px-5 py-5 font-medium">
                        {selectedMember.pravarText}
                      </pre>

                      <div className="border-t border-amber-50 px-5 py-4">
                        <p className="text-xs text-[#8d6e63] font-semibold mb-3">Share చేయండి</p>
                        <div className="grid grid-cols-2 gap-2">
                          <button type="button" onClick={() => copyMemberText(selectedMember)}
                            aria-label={copiedMemberId === selectedMember.id ? "కాపీ అయింది" : `${selectedMember.name} వివరాలు కాపీ చేయి`}
                            aria-live="polite"
                            className="flex items-center justify-center gap-2 px-3 py-3 rounded-2xl border text-sm font-semibold transition-all active:scale-95 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 focus-visible:ring-offset-1 bg-blue-50 text-blue-800 border-blue-200 hover:bg-blue-100">
                            <ContentCopyOutlined style={{ fontSize: 18 }} aria-hidden="true" />
                            {copiedMemberId === selectedMember.id ? "కాపీ అయింది!" : "కాపీ"}
                          </button>

                          <button type="button" onClick={() => downloadMemberText(selectedMember)}
                            aria-label={`${selectedMember.name} వివరాలు TXT గా డౌన్‌లోడ్ చేయి`}
                            className="flex items-center justify-center gap-2 px-3 py-3 rounded-2xl border text-sm font-semibold transition-all active:scale-95 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-green-500 focus-visible:ring-offset-1 bg-green-50 text-green-800 border-green-200 hover:bg-green-100">
                            <FileDownloadOutlined style={{ fontSize: 18 }} aria-hidden="true" />
                            డౌన్‌లోడ్
                          </button>

                          <button type="button" onClick={() => toggleMemberAudio(selectedMember)}
                            aria-label={playingMemberId === selectedMember.id ? "ఆడియో ఆపు" : `${selectedMember.name} వివరాలు వినండి`}
                            aria-pressed={playingMemberId === selectedMember.id}
                            className={`flex items-center justify-center gap-2 px-3 py-3 rounded-2xl border text-sm font-semibold transition-all active:scale-95 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-1 ${
                              playingMemberId === selectedMember.id
                                ? "bg-gray-100 text-gray-700 border-gray-300 hover:bg-gray-200 focus-visible:ring-gray-500"
                                : "bg-purple-50 text-purple-800 border-purple-200 hover:bg-purple-100 focus-visible:ring-purple-500"
                            }`}>
                            {playingMemberId === selectedMember.id
                              ? <StopCircleOutlined style={{ fontSize: 18 }} aria-hidden="true" />
                              : <VolumeUpOutlined style={{ fontSize: 18 }} aria-hidden="true" />}
                            {playingMemberId === selectedMember.id ? "ఆపు" : "వినండి"}
                          </button>

                          <button type="button" onClick={() => shareMemberWhatsApp(selectedMember)}
                            aria-label={`${selectedMember.name} వివరాలు WhatsApp ద్వారా పంపు`}
                            className="flex items-center justify-center gap-2 px-3 py-3 rounded-2xl border text-sm font-semibold transition-all active:scale-95 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500 focus-visible:ring-offset-1 bg-emerald-50 text-emerald-800 border-emerald-200 hover:bg-emerald-100">
                            <ShareOutlined style={{ fontSize: 18 }} aria-hidden="true" />
                            WhatsApp
                          </button>
                        </div>
                      </div>
                    </>
                  )}
                </div>
              )}
            </div>
          )}

          {/* ── Delete family data — same pattern as single mode ── */}
          {hasFamilyData && (
            <div className="mb-8">
              {!showFamilyDeleteConfirm ? (
                <button
                  ref={familyDeleteTriggerRef}
                  type="button"
                  onClick={() => setShowFamilyDeleteConfirm(true)}
                  aria-label="కుటుంబ డేటా తొలగించు"
                  aria-expanded={showFamilyDeleteConfirm}
                  aria-controls="family-delete-confirm-dialog"
                  className="w-full flex items-center justify-center gap-2 py-3.5 rounded-2xl border border-red-300 text-red-700 text-sm font-semibold hover:bg-red-50 transition-colors active:scale-[0.98] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-red-500 focus-visible:ring-offset-2"
                >
                  <DeleteOutlineOutlined fontSize="small" aria-hidden="true" />
                  డేటా తొలగించు
                </button>
              ) : (
                <div
                  id="family-delete-confirm-dialog"
                  ref={familyDeleteConfirmRef}
                  role="dialog"
                  aria-modal="true"
                  aria-labelledby="family-dialog-title"
                  aria-describedby="family-dialog-desc"
                  tabIndex={-1}
                  className="rounded-2xl border border-red-300 bg-red-50 overflow-hidden focus-visible:outline-none"
                >
                  <div className="px-5 py-5">
                    <div className="flex items-start gap-3 mb-5">
                      <div className="w-10 h-10 rounded-full bg-red-100 flex items-center justify-center flex-shrink-0" aria-hidden="true">
                        <DeleteOutlineOutlined className="text-red-700" />
                      </div>
                      <div>
                        <p id="family-dialog-title" className="text-red-800 font-bold text-base">కుటుంబ డేటా తొలగించాలా?</p>
                        <p id="family-dialog-desc" className="text-red-700 text-sm mt-1 leading-relaxed">
                          సభ్యుల పేర్లు, గోత్రం, అందరి ప్రవర వివరాలు తొలగిపోతాయి. ఈ చర్య మళ్ళీ చేయలేరు.
                        </p>
                      </div>
                    </div>
                    <div className="grid grid-cols-2 gap-3">
                      <button
                        type="button"
                        onClick={() => { setShowFamilyDeleteConfirm(false); familyDeleteTriggerRef.current?.focus(); }}
                        className="py-3 rounded-xl border border-gray-300 bg-white text-gray-700 text-sm font-semibold hover:bg-gray-50 transition active:scale-95 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gray-400 focus-visible:ring-offset-1"
                      >
                        వద్దు, ఉంచు
                      </button>
                      <button
                        type="button"
                        onClick={confirmFamilyReset}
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
        </>
      )}

    </div>
  );
}