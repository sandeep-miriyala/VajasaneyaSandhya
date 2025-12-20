"use client";

import React, { useState } from "react";

// MUI Icons
import CheckCircleIcon from "@mui/icons-material/CheckCircle";
import CancelIcon from "@mui/icons-material/Cancel";
import PlayArrowIcon from "@mui/icons-material/PlayArrow";
import AccessTimeIcon from "@mui/icons-material/AccessTime";
import InfoIcon from "@mui/icons-material/Info";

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
  /* ---------- Section 1: Local Checks ---------- */
  const [runningChecks, setRunningChecks] = useState(false);
  const [checks, setChecks] = useState<CheckResult[] | null>(null);

  /* ---------- Section 3: Stored E2E Results ---------- */
  const [triggeringE2E, setTriggeringE2E] = useState(false);
  const [e2eMessage, setE2eMessage] = useState<string | null>(null);
  const [e2eTests, setE2eTests] = useState<E2eTest[]>([]);
  const [generatedAt, setGeneratedAt] = useState<string | null>(null);

  /* ---------- Section 4: Run ALL E2E (NEW) ---------- */
  const [runningAllE2E, setRunningAllE2E] = useState(false);
  const [allE2eTests, setAllE2eTests] = useState<E2eTest[]>([]);
  const [allE2eMessage, setAllE2eMessage] = useState<string | null>(null);

  /* ---------- Section 1 logic ---------- */
  async function runSelfTest() {
    setRunningChecks(true);
    setChecks(null);

    const base = window.location.origin;

    const tasks: Array<Promise<CheckResult>> = [
      fetch(base + "/").then((res) => ({
        id: "home",
        label: "హోమ్ పేజీ",
        ok: res.ok,
        message: res.ok ? "200 OK" : `HTTP ${res.status}`,
      })),
      fetch(base + "/pravarform").then((res) => ({
        id: "pravarform",
        label: "ప్రవర ఫారం",
        ok: res.ok,
        message: res.ok ? "200 OK" : `HTTP ${res.status}`,
      })),
      fetch(base + "/panchangamu").then((res) => ({
        id: "panchangamu",
        label: "పంచాంగము",
        ok: res.ok,
        message: res.ok ? "200 OK" : `HTTP ${res.status}`,
      })),
      fetch(base + "/kshetrasankalpa").then((res) => ({
        id: "kshetra",
        label: "క్షేత్ర సంకల్పం",
        ok: res.ok,
        message: res.ok ? "200 OK" : `HTTP ${res.status}`,
      })),
    ];

    const all = await Promise.all(tasks);
    setChecks(all);
    setRunningChecks(false);
  }

  const allOk = checks && checks.every((r) => r.ok);

  /* ---------- Section 3 logic ---------- */
  async function loadE2EResults() {
    try {
      setTriggeringE2E(true);
      setE2eMessage(null);
      setE2eTests([]);
      setGeneratedAt(null);

      const res = await fetch("/e2e/results.json", { cache: "no-store" });

      if (!res.ok) {
        setE2eMessage("E2E ఫలితాలు లభించలేదు");
        return;
      }

      const data = await res.json();
      setE2eTests(Array.isArray(data.tests) ? data.tests : []);
      setGeneratedAt(data.generatedAt || null);
      setE2eMessage("scenarios.spec.ts – చివరి టెస్ట్ ఫలితాలు");
    } catch (err) {
      setE2eMessage("Error: " + String(err));
    } finally {
      setTriggeringE2E(false);
    }
  }

  /* ---------- Section 4 logic (NEW) ---------- */
  async function runAllE2ETests() {
    try {
      setRunningAllE2E(true);
      setAllE2eMessage("GitHub Actions ద్వారా E2E టెస్టులు నడుస్తున్నాయి…");
      setAllE2eTests([]);

      const res = await fetch("/api/run-e2e/", { method: "POST" });

      if (!res.ok) {
        setAllE2eMessage("E2E టెస్టులు ప్రారంభించలేకపోయాం");
        return;
      }

      const data = await res.json();
      setAllE2eTests(Array.isArray(data.tests) ? data.tests : []);
      setAllE2eMessage("E2E టెస్టులు పూర్తయ్యాయి (GitHub Actions)");
    } catch (err) {
      setAllE2eMessage("Error: " + String(err));
    } finally {
      setRunningAllE2E(false);
    }
  }

  const passedCount = e2eTests.filter((t) => t.status === "passed").length;
  const failedCount = e2eTests.filter((t) => t.status !== "passed").length;

  const livePassed = allE2eTests.filter((t) => t.status === "passed").length;
  const liveFailed = allE2eTests.filter((t) => t.status !== "passed").length;

  return (
    <main className="min-h-screen bg-yellow-50 px-4 py-10 pb-24 space-y-10 flex flex-col items-center">
      <h1 className="text-2xl font-bold">సైట్ స్వీయ పరీక్ష & E2E నివేదిక</h1>

      {/* ================= SECTION 1 ================= */}
      <section className="w-full max-w-xl">
        <h2 className="font-semibold mb-3">① లోకల్ పేజీ చెక్స్</h2>

        <button
          onClick={runSelfTest}
          disabled={runningChecks}
          className="px-4 py-2 rounded bg-green-600 text-white flex items-center gap-2"
        >
          <PlayArrowIcon />
          {runningChecks ? "పరీక్ష జరుగుతోంది..." : "లోకల్ చెక్స్ నడుపు"}
        </button>

        {checks && (
          <div
            className={`mt-4 p-3 rounded font-semibold ${
              allOk
                ? "bg-green-100 text-green-800"
                : "bg-red-100 text-red-800"
            }`}
          >
            {allOk
              ? "అన్ని పేజీలు సక్రమంగా ఉన్నాయి"
              : "కొన్ని పేజీల్లో సమస్యలు ఉన్నాయి"}
          </div>
        )}
      </section>

      {/* ================= SECTION 2 ================= */}
      <section className="w-full max-w-xl border-t pt-6">
        <h2 className="font-semibold mb-2 flex items-center gap-2">
          <InfoIcon fontSize="small" />
          GitHub Actions (సమాచారం మాత్రమే)
        </h2>
        <p className="text-sm text-gray-700">
          Playwright టెస్టులు CI లో కూడా నడపవచ్చు. ప్రస్తుతం ఈ పేజీ GitHub API ఉపయోగించడం లేదు.
        </p>
      </section>

      {/* ================= SECTION 3 ================= */}
      <section className="w-full max-w-xl border-t pt-6">
        <h2 className="font-semibold mb-3">
          ③ scenarios.spec.ts – E2E టెస్ట్ నివేదిక
        </h2>

        <button
          onClick={loadE2EResults}
          disabled={triggeringE2E}
          className="px-4 py-2 rounded bg-blue-600 text-white flex items-center gap-2"
        >
          <PlayArrowIcon />
          {triggeringE2E ? "లోడ్ అవుతోంది..." : "E2E ఫలితాలు చూపించు"}
        </button>

        {e2eMessage && <div className="mt-3 text-sm">{e2eMessage}</div>}

        {generatedAt && (
          <div className="mt-3 text-xs text-gray-600 flex items-center gap-1">
            <AccessTimeIcon fontSize="inherit" />
            చివరి టెస్ట్ రన్ సమయం: <strong>{generatedAt}</strong>
          </div>
        )}

        {(passedCount + failedCount) > 0 && (
          <div className="mt-4 flex gap-4 text-sm">
            <span className="text-green-700 flex items-center gap-1">
              <CheckCircleIcon fontSize="small" />
              Passed: {passedCount}
            </span>
            <span className="text-red-700 flex items-center gap-1">
              <CancelIcon fontSize="small" />
              Failed: {failedCount}
            </span>
          </div>
        )}
      </section>

      {/* ================= SECTION 4 (ONLY ADDITION) ================= */}
      <section className="w-full max-w-xl border-t pt-6">
        <h2 className="font-semibold mb-3">
          ④ అన్ని E2E టెస్ట్ కేసులు నడుపు (GitHub Actions)
        </h2>

        <button
          onClick={runAllE2ETests}
          disabled={runningAllE2E}
          className="px-4 py-2 rounded bg-purple-700 text-white flex items-center gap-2"
        >
          <PlayArrowIcon />
          {runningAllE2E
            ? "E2E టెస్టులు నడుస్తున్నాయి…"
            : "Run All E2E Test Cases"}
        </button>

        {allE2eMessage && (
          <div className="mt-3 text-sm">{allE2eMessage}</div>
        )}

        {(livePassed + liveFailed) > 0 && (
          <div className="mt-4 flex gap-4 text-sm">
            <span className="text-green-700 flex items-center gap-1">
              <CheckCircleIcon fontSize="small" />
              Passed: {livePassed}
            </span>
            <span className="text-red-700 flex items-center gap-1">
              <CancelIcon fontSize="small" />
              Failed: {liveFailed}
            </span>
          </div>
        )}

        {allE2eTests.length > 0 && (
          <table className="mt-4 w-full text-sm border border-gray-300 bg-white">
            <thead>
              <tr className="bg-gray-100">
                <th className="border px-2 py-1 text-left">టెస్ట్ కేస్</th>
                <th className="border px-2 py-1 text-left">స్థితి</th>
              </tr>
            </thead>
            <tbody>
              {allE2eTests.map((t) => (
                <tr key={t.title}>
                  <td className="border px-2 py-1">{t.title}</td>
                  <td
                    className={`border px-2 py-1 font-semibold ${
                      t.status === "passed"
                        ? "text-green-700"
                        : "text-red-700"
                    }`}
                  >
                    {t.status}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </section>
    </main>
  );
}
