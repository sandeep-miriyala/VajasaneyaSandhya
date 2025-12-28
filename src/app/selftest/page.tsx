"use client";

import React, { useState } from "react";
import PlayArrowIcon from "@mui/icons-material/PlayArrow";
import CheckCircleIcon from "@mui/icons-material/CheckCircle";
import CancelIcon from "@mui/icons-material/Cancel";

/* ================= HELPERS ================= */

function extractSpecs(suites: any[]): any[] {
  let specs: any[] = [];

  for (const suite of suites) {
    if (suite.specs?.length) {
      specs.push(...suite.specs);
    }
    if (suite.suites?.length) {
      specs.push(...extractSpecs(suite.suites));
    }
  }

  return specs;
}

/* ================= PAGE ================= */

export default function RitualE2ETestPage() {
  const [running, setRunning] = useState(false);
  const [message, setMessage] = useState<string | null>(null);
  const [report, setReport] = useState<any | null>(null);

  /* ---------- Run ONLY Ritual Tests ---------- */
  async function runRitualTests() {
    try {
      setRunning(true);
      setMessage("రిటువల్ E2E టెస్టులు నడుస్తున్నాయి…");
      setReport(null);

      const res = await fetch("/api/run-e2e", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ testType: "ritual" }),
      });

      if (!res.ok) {
        setMessage("రిటువల్ టెస్టులు ప్రారంభించలేకపోయాం");
        return;
      }

      const payload = await res.json();
      setReport(payload.data);
      setMessage("రిటువల్ E2E టెస్టులు పూర్తయ్యాయి ✅");
    } catch (err) {
      setMessage("Error: " + String(err));
    } finally {
      setRunning(false);
    }
  }

  const specs = report?.suites ? extractSpecs(report.suites) : [];

  return (
    <main className="min-h-screen bg-yellow-50 px-4 py-10 flex flex-col items-center">
      <h1 className="text-2xl font-bold mb-6">
        రిటువల్ E2E స్వీయ పరీక్ష
      </h1>

      {/* ===== RUN BUTTON ===== */}
      <button
        onClick={runRitualTests}
        disabled={running}
        className="px-6 py-3 rounded bg-purple-700 text-white flex items-center gap-2 disabled:opacity-60"
      >
        <PlayArrowIcon />
        {running ? "టెస్టులు నడుస్తున్నాయి…" : "Run Ritual E2E Tests"}
      </button>

      {message && (
        <div className="mt-4 font-semibold text-sm">{message}</div>
      )}

      {/* ===== RESULTS TABLE ===== */}
      {specs.length > 0 && (
        <table className="mt-8 w-full max-w-4xl border border-gray-300 bg-white text-sm">
          <thead className="bg-gray-100">
            <tr>
              <th className="border px-3 py-2 text-left">Test Case</th>
              <th className="border px-3 py-2 text-left">Status</th>
              <th className="border px-3 py-2 text-left">Duration (ms)</th>
              <th className="border px-3 py-2 text-left">Start Time (IST)</th>
            </tr>
          </thead>
          <tbody>
            {specs.map((spec: any, idx: number) => {
              const test = spec.tests?.[0];
              const result = test?.results?.[0];
              const passed = result?.status === "passed";

              return (
                <tr key={idx}>
                  <td className="border px-3 py-2">{spec.title}</td>

                  <td className="border px-3 py-2 font-semibold">
                    {passed ? (
                      <span className="text-green-700 flex items-center gap-1">
                        <CheckCircleIcon fontSize="small" />
                        passed
                      </span>
                    ) : (
                      <span className="text-red-700 flex items-center gap-1">
                        <CancelIcon fontSize="small" />
                        failed
                      </span>
                    )}
                  </td>

                  <td className="border px-3 py-2">
                    {result?.duration}
                  </td>

                  <td className="border px-3 py-2 text-gray-600">
                    {new Date(result?.startTime).toLocaleString("en-IN", {
                      timeZone: "Asia/Kolkata",
                    })}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      )}
    </main>
  );
}
    /* ---------- Poll until workflow completes ---------- */