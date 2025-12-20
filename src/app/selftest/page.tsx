"use client";

import React, { useState } from "react";

type CheckResult = {
  id: string;
  label: string;
  ok: boolean;
  message: string;
};

type E2eTest = {
  title: string;
  status: string;
};

export default function SelfTestPage() {
  const [runningChecks, setRunningChecks] = useState(false);
  const [checks, setChecks] = useState<CheckResult[] | null>(null);

  const [triggeringE2E, setTriggeringE2E] = useState(false);
  const [e2eMessage, setE2eMessage] = useState<string | null>(null);
  const [e2eTests, setE2eTests] = useState<E2eTest[] | null>(null);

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

  // simple E2E: one API that returns tests[]
  async function triggerE2EWorkflow() {
    try {
      setTriggeringE2E(true);
      setE2eMessage(null);
      setE2eTests(null);

      const res = await fetch("/api/e2e", { method: "POST" });
      const data = await res.json().catch(() => ({} as any));

      if (!res.ok || data.error) {
        setE2eMessage(
          "Trigger failed: " + (data.error || res.statusText || res.status)
        );
        return;
      }

      setE2eTests(data.tests || []);
      setE2eMessage("E2E పూర్తైంది. క్రింద scenarios.spec.ts టెస్ట్ ఫలితాలు చూడండి.");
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

      {/* Button to trigger Playwright scenarios.spec.ts and show results */}
      <div className="mt-8 w-full max-w-xl border-t pt-6">
        <h2 className="font-semibold mb-2">Playwright – scenarios.spec.ts</h2>
        <p className="text-sm text-gray-700 mb-3">
          ఈ బటన్ GitHub Actions లో Playwright టెస్టులు నడిపి,
          scenarios.spec.ts లోని టెస్ట్ కేసుల ఫలితాలను కింద టేబుల్ లో చూపిస్తుంది.
        </p>

        <button
          onClick={triggerE2EWorkflow}
          disabled={triggeringE2E}
          className="px-4 py-2 rounded bg-blue-600 text-white disabled:opacity-60"
        >
          {triggeringE2E ? "E2E నడుస్తోంది..." : "scenarios.spec.ts టెస్ట్ నడుపు"}
        </button>

        {e2eMessage && (
          <div className="mt-3 text-sm text-gray-800">{e2eMessage}</div>
        )}

        {e2eTests && e2eTests.length > 0 && (
          <table className="mt-4 w-full text-sm border border-gray-300">
            <thead>
              <tr className="bg-gray-100">
                <th className="border px-2 py-1 text-left">టెస్ట్ కేస్</th>
                <th className="border px-2 py-1 text-left">స్థితి</th>
              </tr>
            </thead>
            <tbody>
              {e2eTests.map((t) => (
                <tr key={t.title}>
                  <td className="border px-2 py-1">{t.title}</td>
                  <td
                    className={
                      "border px-2 py-1 " +
                      (t.status === "passed"
                        ? "text-green-700"
                        : "text-red-700")
                    }
                  >
                    {t.status === "passed" ? "Passed" : "Failed"}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}

        {e2eTests && e2eTests.length === 0 && (
          <div className="mt-3 text-xs text-gray-700">
            scenarios.spec.ts నుండి టెస్ట్ కేసులు దొరకలేదు.
          </div>
        )}
      </div>
    </main>
  );
}
