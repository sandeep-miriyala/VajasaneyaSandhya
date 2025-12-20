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

  // state for workflow run + tests
  const [runId, setRunId] = useState<string | null>(null);
  const [e2eStatus, setE2eStatus] = useState<string | null>(null);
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

  // polling helper
  async function pollE2EStatus(runId: string) {
    setE2eStatus("queued");
    setE2eTests(null);

    const interval = setInterval(async () => {
      try {
        const res = await fetch(`/api/e2e-status?runId=${runId}`);
        const data = await res.json();
        setE2eStatus(data.status || null);

        if (data.status === "completed") {
          clearInterval(interval);
          setE2eTests(data.tests || []);
          setE2eMessage("E2E పూర్తైంది. క్రింద టెస్ట్ ఫలితాలు చూడండి.");
        }
      } catch (err) {
        clearInterval(interval);
        setE2eMessage("E2E status error: " + String(err));
      }
    }, 5000);
  }

  async function triggerE2EWorkflow() {
    try {
      setTriggeringE2E(true);
      setE2eMessage(null);
      setE2eTests(null);
      setE2eStatus(null);
      setRunId(null);

      const res = await fetch("/api", { method: "POST" });
      const data = await res.json().catch(() => ({} as any));

      if (!res.ok || !data.ok) {
        setE2eMessage(
          "Trigger failed: " + (data.error || res.statusText || res.status)
        );
        return;
      }

      if (data.runId) {
        setRunId(String(data.runId));
        setE2eMessage(
          "E2E workflow ట్రిగర్ అయ్యింది. ఫలితాలు కోసం వేచి చూస్తున్నాము..."
        );
        await pollE2EStatus(String(data.runId));
      } else {
        setE2eMessage(
          "Workflow triggered, but runId దొరకలేదు. GitHub Actions లో చేతితో చూడండి."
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
          నడుపుతుంది. క్రింద టెస్ట్ ఫలితాలు టేబుల్ లో కనిపిస్తాయి.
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

        {/* Run details dropdown */}
        {runId && (
          <details className="mt-3 text-xs text-gray-700">
            <summary className="cursor-pointer text-blue-700">
              Workflow details చూపించు
            </summary>
            <div className="mt-2">
              Run ID: <span className="font-mono">{runId}</span>
              <br />
              Status: {e2eStatus || "తెలియదు"}
              <br />
              <a
                href={`https://github.com/sandeepmiriyala03/VajasaneyaSandhya/actions/runs/${runId}`}
                target="_blank"
                rel="noreferrer"
                className="text-blue-600 underline"
              >
                GitHub Actions లో ఓపెన్ చేయి
              </a>
            </div>
          </details>
        )}

        {/* Test results table */}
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

        {e2eTests && e2eTests.length === 0 && e2eStatus === "completed" && (
          <div className="mt-3 text-xs text-gray-700">
            scenarios.spec.ts నుండి టెస్ట్ కేసులు దొరకలేదు.
          </div>
        )}
      </div>
    </main>
  );
}
