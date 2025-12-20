"use client";

import React, { useState } from "react";

type CheckResult = {
  id: string;
  label: string;
  ok: boolean;
  message: string;
};

export default function SelfTestPage() {
  const [runningChecks, setRunningChecks] = useState(false);
  const [checks, setChecks] = useState<CheckResult[] | null>(null);

  const [triggeringE2E, setTriggeringE2E] = useState(false);
  const [e2eMessage, setE2eMessage] = useState<string | null>(null);

  async function runSelfTest() {
    setRunningChecks(true);
    setChecks(null);

    const base = window.location.origin;

    const tasks: Array<Promise<CheckResult>> = [
      fetch(base + "/")
        .then((res) => ({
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

      fetch(base + "/pravarform")
        .then((res) => ({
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

      fetch(base + "/panchangamu")
        .then((res) => ({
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

      fetch(base + "/kshetrasankalpa")
        .then((res) => ({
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

    const all = await Promise.all(tasks);
    setChecks(all);
    setRunningChecks(false);
  }

  const allOk = checks && checks.every((r) => r.ok);

  async function triggerE2EWorkflow() {
    try {
      setTriggeringE2E(true);
      setE2eMessage(null);

      const res = await fetch("/api/run-e2e", { method: "POST" });

      if (res.ok) {
        setE2eMessage(
          "Playwright E2E workflow triggered. GitHub Actions → Playwright E2E లో ఫలితాలు చూడండి."
        );
      } else {
        const data = await res.json().catch(() => ({}));
        setE2eMessage(
          "Trigger failed: " + (data.error || res.statusText || res.status)
        );
      }
    } catch (err: any) {
      setE2eMessage("Trigger error: " + String(err));
    } finally {
      setTriggeringE2E(false);
    }
  }

  return (
    <main className="min-h-screen bg-yellow-50 flex flex-col items-center px-4 py-10 space-y-6">
      <h1 className="text-2xl font-bold">సైట్ స్వీయ పరీక్ష + E2E</h1>

      {/* Local HTTP self‑checks */}
      <div className="flex flex-col items-center space-y-3">
        <button
          onClick={runSelfTest}
          disabled={runningChecks}
          className="px-4 py-2 rounded bg-green-600 text-white disabled:opacity-60"
          data-testid="selftest-run-all-button"
        >
          {runningChecks ? "పరీక్ష జరుగుతోంది..." : "లోకల్ పేజీ చెక్స్ నడుపు"}
        </button>

        {checks && (
          <div className="mt-3 w-full max-w-xl space-y-3">
            <div
              className={`p-3 rounded font-semibold ${
                allOk
                  ? "bg-green-100 text-green-800"
                  : "bg-red-100 text-red-800"
              }`}
            >
              {allOk
                ? "అన్ని పేజీలు సక్రమంగా పనిచేస్తున్నాయి."
                : "కొన్ని పేజీల్లో సమస్యలు ఉన్నాయి."}
            </div>

            {checks.map((r) => (
              <div
                key={r.id}
                className={`p-3 rounded border text-sm ${
                  r.ok
                    ? "border-green-300 bg-green-50"
                    : "border-red-300 bg-red-50"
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
      </div>

      {/* Button to trigger GitHub Actions Playwright workflow */}
      <div className="mt-8 w-full max-w-xl border-t pt-6">
        <h2 className="font-semibold mb-2">GitHub Actions – Playwright E2E</h2>
        <p className="text-sm text-gray-700 mb-3">
          ఈ బటన్ ప్రొడక్షన్ URL మీద Playwright E2E workflow ని GitHub Actions లో
          నడుపుతుంది. ఫలితాలు Actions ట్యాబ్ లో కనిపిస్తాయి.
        </p>

        <button
          onClick={triggerE2EWorkflow}
          disabled={triggeringE2E}
          className="px-4 py-2 rounded bg-blue-600 text-white disabled:opacity-60"
        >
          {triggeringE2E ? "E2E workflow నడుస్తోంది..." : "E2E workflow నడుపు"}
        </button>

        {e2eMessage && (
          <div className="mt-3 text-sm text-gray-800">{e2eMessage}</div>
        )}
      </div>
    </main>
  );
}
