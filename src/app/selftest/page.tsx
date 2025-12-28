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

/* =========================
   ENV + HARD-CODED PROD URL
========================= */
const IS_PROD = process.env.NODE_ENV === "production";

/* 🔴 HARD-CODED FOR TESTING */
const API_BASE = IS_PROD
  ? "https://vajasaneyasandhya.vercel.app"
  : "";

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
     ✅ FIXED: Recursive Playwright parser
  ========================= */
  function parsePlaywright(json: any): TestRow[] {
    const rows: TestRow[] = [];

    function walkSuites(suites: any[]) {
      for (const suite of suites ?? []) {
        // specs at this level
        for (const spec of suite.specs ?? []) {
          for (const test of spec.tests ?? []) {
            const r = test.results?.[0];
            rows.push({
              title: spec.title,
              status: r?.status ?? "unknown",
              duration: r?.duration ?? 0,
              startTime:
                r?.startTime ?? new Date().toISOString(),
            });
          }
        }

        // nested suites (describe blocks)
        if (suite.suites?.length) {
          walkSuites(suite.suites);
        }
      }
    }

    walkSuites(json?.data?.suites ?? []);
    return rows;
  }

  /* =========================
     1️⃣ PAGE LOAD → GET last CI result
  ========================= */
  useEffect(() => {
    async function loadLast() {
      try {
        const res = await fetch(`${API_BASE}/api/run-e2e`, {
          method: "GET",
          cache: "no-store",
        });

        if (!res.ok) {
          setMessage("E2E ఫలితాలు అందుబాటులో లేవు");
          return;
        }

        const json = await res.json();
        console.log("CI E2E results:", json);

        const rows = parsePlaywright(json);

        if (rows.length > 0) {
          setTests(rows);
          setHasPreviousRun(true);
          setMessage("చివరి CI E2E ఫలితాలు చూపిస్తున్నాము.");
        } else {
          setMessage("ఇంతవరకు E2E టెస్టులు నడవలేదు.");
        }
      } catch (err) {
        console.error(err);
        setMessage("CI ఫలితాలు లోడ్ చేయలేకపోయాం.");
      }
    }

    loadLast();
  }, []);

  /* =========================
     2️⃣ RUN NEW E2E (CLICK ALWAYS FIRES)
  ========================= */
  async function runRitualTests() {
    // 🔴 IMPORTANT: click allowed, logic blocked here
    if (IS_PROD) {
      setMessage(
        "🚫 Production లో E2E టెస్టులు నడపడం అనుమతించబడదు. CI ఫలితాలు మాత్రమే చూపిస్తాము."
      );
      return;
    }

    try {
      setRunning(true);
      setMessage("రిటువల్ E2E టెస్టులు నడుస్తున్నాయి…");
      setTests([]);

      const res = await fetch(`${API_BASE}/api/run-e2e`, {
        method: "POST",
      });

      if (!res.ok) {
        setMessage("E2E టెస్టులు ప్రారంభించలేకపోయాం");
        return;
      }

      const json = await res.json();
      const rows = parsePlaywright(json);

      if (rows.length === 0) {
        setMessage("టెస్ట్ డేటా అందుబాటులో లేదు");
        return;
      }

      setTests(rows);
      setHasPreviousRun(true);
      setMessage(`రిటువల్ E2E టెస్టులు పూర్తయ్యాయి ✅ (${rows.length})`);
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
            (CI Dashboard)
          </span>
        )}
      </h1>

      {/* ===== Message ===== */}
      {message && (
        <div className="mb-4 font-semibold text-center max-w-xl">
          {message}
        </div>
      )}

      {/* ===== Action Button (NOT DISABLED) ===== */}
      <button
        onClick={runRitualTests}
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
              <th className="border px-3 py-2">Duration (ms)</th>
              <th className="border px-3 py-2">Time (IST)</th>
            </tr>
          </thead>
          <tbody>
            {tests.map((t, i) => (
              <tr key={i}>
                <td className="border px-3 py-2">{t.title}</td>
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
                <td className="border px-3 py-2">{t.duration}</td>
                <td className="border px-3 py-2">
                  {new Date(t.startTime).toLocaleString("en-IN", {
                    timeZone: "Asia/Kolkata",
                  })}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </main>
  );
}
