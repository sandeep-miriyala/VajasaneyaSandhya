/**
 * usePravarAgent.ts
 *
 * ── WHAT IS THIS AGENT? ──────────────────────────────────────────────────────
 *
 * I identified this as an agent because it does 4 things automatically
 * from a single trigger — no extra human steps needed:
 *
 *   1. OBSERVE  → reads name + gotra from user input
 *   2. DECIDE   → looks up GOTRA_GANA_MAP → finds gana + pravar details
 *   3. ACT      → generates complete personalized pravar text
 *   4. PROPAGATE → saves to localStorage so Sankalpa mantra auto-fills
 *                  in the ritual page without user doing anything extra
 *
 * Step 4 is what makes it an AGENT not just a function.
 * A function stops at step 3. An agent propagates the result
 * to other parts of the app automatically.
 *
 * ── HOW TO IDENTIFY AN AGENT IN ANY FORM ────────────────────────────────────
 *
 * Ask: "After the user submits, does data need to go somewhere else
 * automatically without another user action?"
 *
 * PravarForm → YES → Sankalpa mantra needs this data → AGENT
 * Login form → NO  → just authenticate → plain function
 *
 * ── USAGE ────────────────────────────────────────────────────────────────────
 *
 *   const agent = usePravarAgent();
 *   agent.run({ name, gotra });          // triggers all 4 steps
 *   agent.result.pravarText             // generated text
 *   agent.result.gana                   // auto-filled gana
 *   agent.result.status                 // 'idle'|'success'|'error'
 */

"use client";

import { useState, useCallback } from "react";
import { GOTRA_GANA_MAP } from "../../components/GotraData";

// ─── Types ────────────────────────────────────────────────────────────────────

export interface PravarInput {
  name:  string;
  gotra: string;
}

export interface PravarResult {
  name:       string;
  gotra:      string;
  gana:       string;
  details:    string;
  pravarText: string;
  status:     "idle" | "running" | "success" | "error";
  error?:     string;
}

const STORAGE_KEY = "veda_pravar_profile";

// ─── Text builder ─────────────────────────────────────────────────────────────

function buildPravarText(
  name: string, gotra: string, gana: string, details: string
): string {
  return `నమస్కారము ${name} గారికి,

పేరు  : ${name}
గోత్రః : ${gotra}
గణః   : ${gana}

చతుస్సాగర పర్యంతం గోబ్రాహ్మణేభ్యః శుభం భవతు । 

${details}

ప్రవరాన్విత ${gotra} గోత్రః — శుక్ల యజుర్వేదాంతర్గత కాణ్వ శాఖాధ్యాయీ,
కాత్యాయన సూత్రః ${name} శర్మాఽహం భో అభివాదయే ॥

ధన్యవాదాలు.

ఇది వాజసనేయీ సంధ్యావందనం ప్రోగ్రామ్ ద్వారా
స్వయంచాలకంగా రూపొందించబడింది.`.trim();
}

// ─── The Agent Hook ───────────────────────────────────────────────────────────

export function usePravarAgent() {
  const [result, setResult] = useState<PravarResult>({
    name: "", gotra: "", gana: "", details: "", pravarText: "",
    status: "idle",
  });

  // Load saved profile from localStorage
  const load = useCallback((): PravarResult | null => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (!saved) return null;
      return JSON.parse(saved) as PravarResult;
    } catch { return null; }
  }, []);

  // Run the agent — 4 steps
  const run = useCallback((input: PravarInput): PravarResult => {
    setResult(prev => ({ ...prev, status: "running" }));

    try {
      // ── Step 1: OBSERVE — validate input ─────────────────────────────
      if (!input.name.trim() || input.name.trim().length < 2) {
        const err = { ...result, status: "error" as const, error: "పేరు కనీసం 2 అక్షరాలు ఉండాలి" };
        setResult(err);
        return err;
      }

      // ── Step 2: DECIDE — lookup GOTRA_GANA_MAP ───────────────────────
      const match = GOTRA_GANA_MAP.find(i => i.gotra.trim() === input.gotra.trim());
      if (!match) {
        const err = { ...result, status: "error" as const, error: "గోత్రం సరైనది కాదు" };
        setResult(err);
        return err;
      }

      // ── Step 3: ACT — generate personalized pravar text ──────────────
      const pravarText = buildPravarText(
        input.name.trim(), match.gotra.trim(), match.gana.trim(), match.details
      );

      const success: PravarResult = {
        name:       input.name.trim(),
        gotra:      match.gotra.trim(),
        gana:       match.gana.trim(),
        details:    match.details,
        pravarText,
        status:     "success",
      };

      // ── Step 4: PROPAGATE — save so Sankalpa auto-fills ──────────────
      // Any component reading STORAGE_KEY will get the personalized data
      // ritualsMantras Sankalpa page reads this to fill ___ blanks
      localStorage.setItem(STORAGE_KEY, JSON.stringify(success));

      setResult(success);
      return success;

    } catch (e) {
      const err = { ...result, status: "error" as const, error: String(e) };
      setResult(err);
      return err;
    }
  }, [result]);

  // Reset — clears agent state + localStorage
  const reset = useCallback(() => {
    localStorage.removeItem(STORAGE_KEY);
    setResult({ name: "", gotra: "", gana: "", details: "", pravarText: "", status: "idle" });
  }, []);

  return { run, load, reset, result };
}

// ─── Helper: read pravar from anywhere in the app ────────────────────────────
// Use this in Sankalpa mantra page to auto-fill blanks

export function getPravarProfile(): PravarResult | null {
  try {
    const saved = localStorage.getItem(STORAGE_KEY);
    return saved ? JSON.parse(saved) as PravarResult : null;
  } catch { return null; }
}