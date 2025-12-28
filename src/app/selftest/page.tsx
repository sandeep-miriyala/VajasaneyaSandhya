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

  /* ======================================================
     🧠 Hydration safety
  ====================================================== */
  useEffect(() => {
    setMounted(true);
  }, []);

  /* ======================================================
     🔁 Playwright JSON → Table Rows
  ====================================================== */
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

  /* ======================================================
     1️⃣ LOAD LAST RESULT ON PAGE LOAD
  ====================================================== */
  useEffect(() => {
    async function loadLastReport() {
      try {
        const res = await fetch("/api/run-e2e", {
          method: "POST",
          cache: "no-store",
        });

        if (!res.ok) return;

        const json = await res.json();
        const rows = parsePlaywright(json);

        if (rows.length > 0) {
          setTests(rows);
          setMessage("చివరి E2E ఫలితాలు");
        }
      } catch {
        // first deploy / no data yet
      }
    }

    loadLastReport();
  }, []);

  /* ======================================================
     2️⃣ RUN NEW E2E TESTS
  ====================================================== */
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
      {/* ✅ STATIC text (same on server + client) */}
      <h1 className="text-2xl font-bold mb-6">
        రిటువల్ E2E స్వీయ పరీక్ష
        {mounted && (
          <span className="ml-2 text-sm text-gray-600">
            (CI)
          </span>
        )}
      </h1>

      <button
        onClick={runRitualTests}
        disabled={running}
        className="px-6 py-3 rounded bg-purple-700 text-white flex items-center gap-2 disabled:opacity-60"
      >
        <PlayArrowIcon />
        {running
          ? "టెస్టులు నడుస్తున్నాయి…"
          : "Run Ritual E2E Tests"}
      </button>

      {message && (
        <div className="mt-4 font-semibold">
          {message}
        </div>
      )}

      {tests.length > 0 && (
        <table className="mt-8 w-full max-w-4xl border bg-white text-sm">
          <thead className="bg-gray-100">
            <tr>
              <th className="border px-3 py-2">
                Test Case
              </th>
              <th className="border px-3 py-2">
                Status
              </th>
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
                    {
                      timeZone: "Asia/Kolkata",
                    }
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
