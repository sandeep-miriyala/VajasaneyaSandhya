"use client";

import React, { useEffect, useState } from "react";
import { PlayArrow as PlayArrowIcon } from "../../lib/yuktai-icons";
import { CheckCircle as CheckCircleIcon } from "../../lib/yuktai-icons";
import { Cancel as CancelIcon } from "../../lib/yuktai-icons";

/* =========================
   Types
========================= */
type TestRow = {
  title: string;
  status: string;
  duration: number;
  startTime: string;
};

/* =========================
   API BASE
   (Dev → relative, Prod → same origin)
========================= */
const API_BASE = "";

/* =========================================================
   PAGE
========================================================= */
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
     Parse Playwright JSON
  ========================= */
  function parsePlaywright(json: any): TestRow[] {
    const rows: TestRow[] = [];

    function walkSuites(suites: any[]) {
      for (const suite of suites ?? []) {
        for (const spec of suite.specs ?? []) {
          for (const test of spec.tests ?? []) {
            const r = test.results?.[0];
            rows.push({
              title: spec.title,
              status: r?.status ?? "unknown",
              duration: r?.duration ?? 0,
              startTime: r?.startTime ?? new Date().toISOString(),
            });
          }
        }
        if (suite.suites?.length) {
          walkSuites(suite.suites);
        }
      }
    }

    walkSuites(json?.data?.suites ?? []);
    return rows;
  }

  /* =========================
     Load last CI results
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
        const rows = parsePlaywright(json);

        if (rows.length > 0) {
          setTests(rows);
          setHasPreviousRun(true);
          setMessage("చివరి CI E2E ఫలితాలు చూపిస్తున్నాము.");
        } else {
          setMessage("ఇంతవరకు E2E టెస్టులు నడవలేదు.");
        }
      } catch {
        setMessage("CI ఫలితాలు లోడ్ చేయలేకపోయాం.");
      }
    }

    loadLast();
  }, []);

  /* =========================
     Trigger GitHub E2E
  ========================= */
  async function runRitualTests() {
    try {
      setRunning(true);
      setMessage(
        "🟡 GitHub లో ఆటోమేటిక్ E2E టెస్టులు ప్రారంభమయ్యాయి. దయచేసి కొంతసేపు వేచిచూడండి…"
      );
      setTests([]);

      const res = await fetch(`${API_BASE}/api/run-e2e`, {
        method: "POST",
      });

      if (!res.ok) {
        setMessage("❌ GitHub E2E టెస్టులు ప్రారంభించలేకపోయాం.");
        return;
      }

      setHasPreviousRun(true);
      setMessage(
        "✅ E2E టెస్టులు GitHub లో నడుస్తున్నాయి. పూర్తయ్యాక ఈ పేజీలో ఫలితాలు కనిపిస్తాయి."
      );
    } catch (err) {
      setMessage("Error: " + String(err));
    } finally {
      setRunning(false);
    }
  }

  /* =========================
     UI
  ========================= */
  return (
    <main className="min-h-screen bg-yellow-50 px-4 py-10 flex flex-col items-center">
      {/* ===== Title ===== */}
      <h1 className="text-2xl font-bold mb-6">
        రిటువల్ E2E స్వీయ పరీక్ష
        {mounted && (
          <span className="ml-2 text-sm text-gray-600">(CI Dashboard)</span>
        )}
      </h1>

      {/* ===== Message ===== */}
      {message && (
        <div className="mb-4 font-semibold text-center max-w-xl">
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
          ? "GitHub లో టెస్టులు నడుస్తున్నాయి…"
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

      {/* ===== Page Description ===== */}
      <div className="mt-10 max-w-3xl text-center text-sm text-gray-700 leading-relaxed bg-white p-4 rounded border">
        <p className="font-semibold mb-2">ఈ పేజీ గురించి</p>

        <p>
          ఇది <b>సంధ్యావందనం యాప్ సరిగా పనిచేస్తుందా లేదా</b> అన్నది
          తనిఖీ చేయడానికి ఉపయోగించే స్వీయ పరీక్ష పేజీ.
        </p>

        <p className="mt-2">
          ఇక్కడ చూపించే ఫలితాలు <b>GitHub లో ఆటోమేటిక్‌గా నడిచే పరీక్షల (CI)</b>{" "}
          నుండి వస్తాయి.
        </p>

        <p className="mt-2">
          <b>Run E2E</b> బటన్ నొక్కితే, యాప్ యొక్క ముఖ్యమైన బటన్లు,
          నావిగేషన్ మరియు పేజీలు సరిగా పనిచేస్తున్నాయా లేదా అని
          GitHub లో పరీక్షలు నడుస్తాయి.
        </p>

        <p className="mt-2">
          ✅ ఇది సాధారణ భక్తులకు కనిపించే ఫీచర్ కాదు <br />
          🛠️ డెవలపర్లు మరియు నిర్వహణ కోసం మాత్రమే
        </p>
      </div>
    </main>
  );
}
