"use client";

import React, { useState } from "react";

type CheckResult = {
  id: string;
  label: string;
  ok: boolean;
  message: string;
};

export default function SelfTestPage() {
  const [running, setRunning] = useState(false);
  const [results, setResults] = useState<CheckResult[] | null>(null);

  async function runSelfTest() {
    setRunning(true);
    setResults(null);

    const base = window.location.origin;

    // Simple checks similar to your Playwright scenarios
    const checks: Array<Promise<CheckResult>> = [
      // Home
      fetch(base + "/")
        .then(async (res) => ({
          id: "home",
          label: "హోమ్ పేజీ లోడ్ అవుతుందా?",
          ok: res.ok,
          message: res.ok ? "200 OK" : `HTTP ${res.status}`,
        }))
        .catch((err) => ({
          id: "home",
          label: "హోమ్ పేజీ లోడ్ అవుతుందా?",
          ok: false,
          message: String(err),
        })),

      // Pravar form
      fetch(base + "/pravarform")
        .then(async (res) => ({
          id: "pravarform",
          label: "ప్రవర ఫారం పేజీ లోడ్ అవుతుందా?",
          ok: res.ok,
          message: res.ok ? "200 OK" : `HTTP ${res.status}`,
        }))
        .catch((err) => ({
          id: "pravarform",
          label: "ప్రవర ఫారం పేజీ లోడ్ అవుతుందా?",
          ok: false,
          message: String(err),
        })),

      // Panchangamu
      fetch(base + "/panchangamu")
        .then(async (res) => ({
          id: "panchangamu",
          label: "పంచాంగము పేజీ లోడ్ అవుతుందా?",
          ok: res.ok,
          message: res.ok ? "200 OK" : `HTTP ${res.status}`,
        }))
        .catch((err) => ({
          id: "panchangamu",
          label: "పంచాంగము పేజీ లోడ్ అవుతుందా?",
          ok: false,
          message: String(err),
        })),

      // Kshetra
      fetch(base + "/kshetrasankalpa")
        .then(async (res) => ({
          id: "kshetra",
          label: "క్షేత్రాలు పేజీ లోడ్ అవుతుందా?",
          ok: res.ok,
          message: res.ok ? "200 OK" : `HTTP ${res.status}`,
        }))
        .catch((err) => ({
          id: "kshetra",
          label: "క్షేత్రాలు పేజీ లోడ్ అవుతుందా?",
          ok: false,
          message: String(err),
        })),
    ];

    const all = await Promise.all(checks);
    setResults(all);
    setRunning(false);
  }

  const allOk = results && results.every((r) => r.ok);

  return (
    <main className="min-h-screen bg-yellow-50 flex flex-col items-center px-4 py-10">
      <h1 className="text-2xl font-bold mb-4">సైట్ స్వీయ పరీక్ష</h1>

      <button
        onClick={runSelfTest}
        disabled={running}
        className="px-4 py-2 rounded bg-green-600 text-white disabled:opacity-60"
        data-testid="selftest-run-all-button"
      >
        {running ? "పరీక్ష జరుగుతోంది..." : "అన్ని పరీక్షలు నడుపు"}
      </button>

      {results && (
        <div className="mt-6 w-full max-w-xl space-y-3">
          <div
            className={`p-3 rounded font-semibold ${
              allOk ? "bg-green-100 text-green-800" : "bg-red-100 text-red-800"
            }`}
          >
            {allOk ? "అన్ని పేజీలు సక్రమంగా పనిచేస్తున్నాయి." : "కొన్ని పేజీల్లో సమస్యలు ఉన్నాయి."}
          </div>

          {results.map((r) => (
            <div
              key={r.id}
              className={`p-3 rounded border text-sm ${
                r.ok ? "border-green-300 bg-green-50" : "border-red-300 bg-red-50"
              }`}
            >
              <div className="font-semibold">{r.label}</div>
              <div className="mt-1">
                స్థితి:{" "}
                <span className={r.ok ? "text-green-700" : "text-red-700"}>
                  {r.ok ? "సక్సెస్" : "విఫలం"}
                </span>
              </div>
              <div className="text-xs text-gray-600 mt-1">{r.message}</div>
            </div>
          ))}
        </div>
      )}
    </main>
  );
}
