"use client";

/**
 * SandhyaBanner.tsx — FULL DETAIL VERSION
 * Matches the poster: all 5 limbs, rashis, sunrise/sunset,
 * shubha muhurtas, ashubha kaalaalu, kaalamaanam
 */

import React, { useEffect, useState } from "react";
import type { AgentResult } from "@/lib/agents/usePanchangaAgent";

const SPECIAL_DAY_CONFIG = {
  ekadasi:  { bg: "var(--success-bg)", accent: "var(--success)", label: "ఏకాదశి",  sub: "ఉపవాసం & విష్ణు పూజ శుభకరం" },
  pournami: { bg: "var(--link)", accent: "var(--text-onNav)", label: "పౌర్ణమి", sub: "చంద్రుడు పూర్ణంగా ఉన్నాడు" },
  amavasya: { bg: "var(--nav-bg)", accent: "var(--text-muted)", label: "అమావాస్య", sub: "పితృ తర్పణానికి శుభదినం" },
  ugadi:    { bg: "var(--focus-ring)", accent: "var(--nav-active-fg)", label: "ఉగాది!",   sub: "తెలుగు నూతన సంవత్సర శుభాకాంక్షలు" },
};

function Row({ label, value, sub }: { label: string; value: string; sub?: string }) {
  return (
    <div className="flex items-start justify-between py-2 border-b border-gray-100 last:border-0">
      <span className="text-sm text-gray-500 flex-shrink-0 w-32">{label}</span>
      <div className="text-right">
        <span className="text-sm font-semibold text-gray-800">{value}</span>
        {sub && <p className="text-xs text-amber-600 mt-0.5">తదుపరి: {sub}</p>}
      </div>
    </div>
  );
}

function Section({ title }: { title: string }) {
  return (
    <div className="px-4 py-1.5 bg-gray-50 border-y border-gray-100">
      <p className="text-xs font-semibold text-gray-400 uppercase tracking-wide">{title}</p>
    </div>
  );
}

function MinutesLeft({ minutes }: { minutes: number }) {
  return (
    <span className="font-mono font-black text-lg" style={{ color: minutes <= 10 ? "var(--warning)" : "var(--text-onNav)" }}>
      {minutes}
    </span>
  );
}

export default function SandhyaBanner({ agent }: { agent: AgentResult }) {
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    if (agent.status === "success") {
      const t = setTimeout(() => setVisible(true), 100);
      return () => clearTimeout(t);
    }
  }, [agent.status]);

  if (agent.status === "loading") {
    return (
      <div className="w-full animate-pulse bg-[var(--nav-bg)] px-4 py-3 rounded-2xl" aria-hidden="true">
        <div className="h-3 bg-white/10 rounded w-48 mb-2" />
        <div className="h-2.5 bg-white/10 rounded w-64" />
      </div>
    );
  }

  if (agent.status === "error") return null;

  const special = agent.specialDay
    ? SPECIAL_DAY_CONFIG[agent.specialDay as keyof typeof SPECIAL_DAY_CONFIG]
    : null;

  const now = new Date();
  const dateStr = now.toLocaleDateString("te-IN", {
    day: "numeric", month: "long", year: "numeric",
  });
  const enDateStr = now.toLocaleDateString("en-IN", {
    day: "2-digit", month: "short", year: "numeric",
  });

  return (
    <div
      className="w-full transition-all duration-500 bg-white rounded-2xl overflow-hidden border border-gray-100"
      style={{ opacity: visible ? 1 : 0, transform: visible ? "translateY(0)" : "translateY(-6px)" }}
    >
      {/* Special day */}
      {special && (
        <div className="w-full px-4 py-2 text-center text-sm font-semibold"
          style={{ background: special.bg, color: special.accent }}>
          {special.label} — {special.sub}
        </div>
      )}

      {/* Rahukaal warning */}
      {agent.isRahuKaal && (
        <div className="w-full px-4 py-1.5 text-center text-xs font-bold bg-red-800 text-red-100">
          రాహుకాలం నడుస్తుంది ({agent.rahuKaal})
        </div>
      )}

      {/* Sandhya active banner */}
      {agent.displayMode === "sandhya_active" && (
        <div className="w-full px-4 py-2.5 flex items-center gap-3"
          /* గమనిక: `--link-hover` dark mode లో ప్రకాశవంతమైన బంగారు accent టోకెన్ (bg టోకెన్ కాదు) —
             gradient-stop గా వాడితే dark mode లో ఈ బ్యానర్‌పై తెలుపు అక్షరం కనిపించకుండా పోతుంది
             (1:1 కాంట్రాస్ట్ దాకా). `--nav-border` కు మార్చాం — ఇది రెండు మోడ్‌లలోనూ ముదురుగా
             ఉండే chrome టోకెన్ (8.6:1+ dark, 10.5:1+ light). */
          style={{ background: "linear-gradient(135deg, var(--nav-bg), var(--nav-border))" }}>
          <div className="flex-1 min-w-0">
            <div className="flex items-baseline gap-2">
              <span className="text-white font-bold text-sm">{agent.label} సంధ్యావందనం</span>
              <span className="text-amber-300 text-xs">ఇప్పుడే సమయం</span>
            </div>
          </div>
          <div className="text-right flex-shrink-0">
            <div className="flex items-baseline gap-1">
              <MinutesLeft minutes={agent.minutesLeft} />
              <span className="text-amber-200/60 text-xs">నిమిషాలు</span>
            </div>
            <div className="text-amber-200/40 text-xs">{agent.windowEnd} వరకు</div>
          </div>
        </div>
      )}

      {/* Waiting mode */}
      {(agent.displayMode === "waiting" || agent.displayMode === "countdown") && (
        <div className="w-full px-4 py-2 flex items-center gap-3"
          style={{ background: "var(--nav-bg)" }}>
          <div className="flex-1 min-w-0">
            <div className="text-amber-200/80 text-xs">{agent.tithi} · {agent.vara} · {agent.nakshatra}</div>
            <div className="text-amber-200/50 text-xs mt-0.5">{agent.nextWindow}</div>
          </div>
          <div className="text-amber-200/40 text-xs flex-shrink-0">
            ↑ {agent.sunrise} &nbsp; ↓ {agent.sunset}
          </div>
        </div>
      )}

      {/* ── HEADER ── */}
      <div className="px-4 pt-4 pb-3" style={{ background: "var(--nav-bg)" }}>
        <p className="text-amber-300/70 text-xs mb-0.5">శ్రీ యాజ్ఞవల్క్య గురుభ్యో నమః</p>
        <div className="flex items-start justify-between">
          <div>
            <h2 className="text-white font-bold text-xl leading-tight">{dateStr}</h2>
            <p className="text-amber-200/70 text-xs mt-0.5">{agent.vara} — {agent.ritu}</p>
          </div>
          <div className="text-right">
            <p className="text-amber-200/60 text-xs">{enDateStr}</p>
            <p className="text-amber-200 text-sm font-semibold mt-0.5">{agent.ayana}</p>
            <p className="text-amber-200/60 text-xs mt-0.5">{agent.samvatsara}</p>
          </div>
        </div>
      </div>

      {/* ── PANCHANGA ANGAALU ── */}
      <Section title="పంచాంగం అంగాలు" />
      <div className="px-4">
        <Row label="తిధి"     value={agent.tithi}     sub={agent.tithiNext} />
        <Row label="నక్షత్రం"  value={agent.nakshatra} sub={agent.nakNext}   />
        <Row label="యోగం"     value={agent.yoga}       sub={agent.yogaNext}  />
        <Row label="కరణం"     value={`${agent.karana} → ${agent.karana2}`}   />
        <Row label="మాసం"     value={agent.masa}       />
        <Row label="పక్షం"     value={agent.paksha}    />
      </div>

      {/* ── RASHIS & SUNRISE ── */}
      <Section title="రాశులు & సూర్యోదయం" />
      <div className="px-4 py-3">
        <div className="grid grid-cols-2 gap-2 mb-3">
          {[
            { label: "సూర్యరాశి",  value: agent.sunRashi  },
            { label: "చంద్రరాశి",  value: agent.moonRashi },
          ].map(r => (
            <div key={r.label} className="bg-gray-50 rounded-xl p-2.5 text-center border border-gray-100">
              <p className="text-xs text-gray-400 mb-0.5">{r.label}</p>
              <p className="text-sm font-bold text-gray-800">{r.value}</p>
            </div>
          ))}
        </div>
        <div className="grid grid-cols-2 gap-2 mb-3">
          {[
            { label: "సూర్యోదయం",   value: agent.sunrise },
            { label: "సూర్యాస్తమయం", value: agent.sunset  },
          ].map(r => (
            <div key={r.label} className="rounded-xl p-2.5 text-center" style={{ background: "#3e2723" }}>
              <p className="text-xs text-amber-300/60 mb-0.5">{r.label}</p>
              <p className="text-base font-black text-white font-mono">{r.value}</p>
            </div>
          ))}
        </div>
        <p className="text-xs font-semibold text-gray-400 mb-1">శుభ ముహూర్తాలు</p>
        <Row label="వర్జ్యము"     value={agent.varjyam}     />
        <Row label="అమృతకాలం"    value={agent.amritakalam} />
        <Row label="దుర్ముహూర్తం" value={agent.durmuhurtam} />
      </div>

      {/* ── ASHUBHA KAALAALU ── */}
      <Section title="అశుభ కాలాలు" />
      <div className="px-4 py-2">
        {[
          { label: "రాహుకాలము",  value: agent.rahuKaal,  cls: "bg-red-50 border-red-200 text-red-700" },
          { label: "యమగండము",   value: agent.yamaGanda, cls: "bg-orange-50 border-orange-200 text-orange-700" },
          { label: "గుళికకాలము", value: agent.guliKaal,  cls: "bg-yellow-50 border-yellow-200 text-yellow-700" },
        ].map(k => (
          <div key={k.label} className={`flex items-center justify-between rounded-xl px-3 py-2 border mb-1.5 text-sm ${k.cls}`}>
            <span className="font-semibold">{k.label}</span>
            <span className="font-mono text-xs">{k.value}</span>
          </div>
        ))}
      </div>

      {/* ── KAALAMAANAM ── */}
      <Section title="కాలమానం" />
      <div className="px-4">
        <Row label="సంవత్సరం" value={agent.samvatsara} />
        <Row label="మాసం"     value={agent.masa}       />
        <Row label="పక్షం"     value={agent.paksha}    />
        <Row label="ఋతువు"    value={agent.ritu}       />
        <Row label="అయనం"     value={agent.ayana}      />
        <Row label="వారం"      value={agent.vara}       />
      </div>

     
    </div>
  );
}