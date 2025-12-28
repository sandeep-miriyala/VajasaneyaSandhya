"use client";

import React, { useEffect, useState } from "react";
import PlayArrowIcon from "@mui/icons-material/PlayArrow";
import CheckCircleIcon from "@mui/icons-material/CheckCircle";
import CancelIcon from "@mui/icons-material/Cancel";

type TestRow = {
  title: string;
  status: string;
  duration: number;
  startTime: string;
};

export default function RitualE2ETestPage() {
  const [mounted, setMounted] = useState(false);
  const [running, setRunning] = useState(false);
  const [message, setMessage] = useState<string | null>(null);
  const [tests, setTests] = useState<TestRow[]>([]);
  const [hasPreviousRun, setHasPreviousRun] = useState(false);

  /* =========================
     Hydration safety
  ========================= */
  useEffect(() => {
    setMounted(true);
  }, []);

  /* =========================
     Playwright JSON → rows
  ========================= */
  function parsePlaywright(json: any): TestRow[] {
    return (
      json?.data?.suites?.flatMap((suite: any) =>
        suite.specs.flatMap((spec: any) =>
          spec.tests.map((test: any) => {
            const r = test.results?.[0];
            return {
              title: test.title,
              status: r?.status ?? "unknown",
              duration: r?.duration ?? 0,
              startTime:
                r?.startTime ?? new Date().toISOString(),
            };
          })
        )
      ) ?? []
    );
  }

  /* =========================
     1️⃣ PAGE LOAD → GET last result
  ========================= */
  useEffect(() => {
    async function loadLast() {
      try {
        const res = await fetch("/api/run-e2e", {
          method: "GET",
          cache: "no-store",
        });

        if (!res.ok) return;

        const json = await res.json();
        const rows = parsePlaywright(json);

        if (rows.length > 0) {
          setTests(rows);
          setHasPreviousRun(true);
          setMessage(
            "చివరి E2E ఫలితాలు చూపిస్తున్నాము. కొత్తగా నడపాలా?"
          );
        } else {
          setHasPreviousRun(false);
          setMessage(
            "ఇంతవరకు E2E టెస్టులు నడవలేదు."
          );
        }
      } catch {
        setHasPreviousRun(false);
      }
    }

    loadLast();
  }, []);

  /* =========================
     2️⃣ RUN NEW E2E → POST
  ========================= */
  async function runRitualTests() {
    try {
      setRunning(true);
      setMessage("రిటువల్ E2E టెస్టులు నడుస్తున్నాయి…");
      setTests([]);

      const res = await fetch("/api/run-e2e", {
        method: "POST",
      });

      const json = await res.json();
      const rows = parsePlaywright(json);

      if (rows.length === 0) {
        setMessage("టెస్ట్ డేటా అందుబాటులో లేదు");
        return;
      }

      setTests(rows);
      setHasPreviousRun(true);
      setMessage(
        `రిటువల్ E2E టెస్టులు పూర్తయ్యాయి ✅ (${rows.length})`
      );
    } catch (err) {
      setMessage("Error: " + String(err));
    } finally {
      setRunning(false);
    }
  }

  return (
    <main className="min-h-screen bg-yellow-50 px-4 py-10 flex flex-col items-center">
      {/* ===== Title ===== */}
      <h1 className="text-2xl font-bold mb-6">
        రిటువల్ E2E స్వీయ పరీక్ష
        {mounted && (
          <span className="ml-2 text-sm text-gray-600">
            (CI)
          </span>
        )}
      </h1>

      {/* ===== Message ===== */}
      {message && (
        <div className="mb-4 font-semibold text-center">
          {message}
        </div>
      )}

      {/* ===== Action Button ===== */}
      <button
        onClick={runRitualTests}
        disabled={running}
        className="px-6 py-3 mb-6 rounded bg-purple-700 text-white flex items-center gap-2 disabled:opacity-60"
      >
        <PlayArrowIcon />
        {running
          ? "టెస్టులు నడుస్తున్నాయి…"
          : hasPreviousRun
          ? "Run E2E Again"
          : "Run First E2E Test"}
      </button>

      {/* ===== Results Table ===== */}
      {tests.length > 0 && (
        <table className="w-full max-w-4xl border bg-white text-sm">
          <thead className="bg-gray-100">
            <tr>
              <th className="border px-3 py-2">Test Case</th>
              <th className="border px-3 py-2">Status</th>
              <th className="border px-3 py-2">
                Duration (ms)
              </th>
              <th className="border px-3 py-2">
                Time (IST)
              </th>
            </tr>
          </thead>
          <tbody>
            {tests.map((t, i) => (
              <tr key={i}>
                <td className="border px-3 py-2">
                  {t.title}
                </td>
                <td className="border px-3 py-2 font-semibold">
                  {t.status === "passed" ? (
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
                  {t.duration}
                </td>
                <td className="border px-3 py-2">
                  {new Date(t.startTime).toLocaleString(
                    "en-IN",
                    { timeZone: "Asia/Kolkata" }
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </main>
  );
}
