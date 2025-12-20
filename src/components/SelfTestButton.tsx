"use client";

import React, { useState } from "react";

type CheckResult = {
  id: string;
  label: string;
  ok: boolean;           // actual outcome
  expectedOk: boolean;   // what we expect (positive vs negative case)
  message: string;
  durationMs: number;
};

export default function SelfTestPage() {
  const [running, setRunning] = useState(false);
  const [results, setResults] = useState<CheckResult[] | null>(null);

  async function runSelfTest() {
    setRunning(true);
    setResults(null);

    const base = window.location.origin;

    async function timedFetch(
      id: string,
      label: string,
      url: string,
      expectedOk: boolean
    ): Promise<CheckResult> {
      const start = performance.now();
      try {
        const res = await fetch(url, { cache: "no-store" });
        const end = performance.now();
        const ok = res.ok;
        return {
          id,
          label,
          ok,
          expectedOk,
          message: ok ? "200 OK" : `HTTP ${res.status}`,
          durationMs: Number((end - start).toFixed(0)),
        };
      } catch (err) {
        const end = performance.now();
        return {
          id,
          label,
          ok: false,
          expectedOk,
          message: String(err),
          durationMs: Number((end - start).toFixed(0)),
        };
      }
    }

    const checks: Array<Promise<CheckResult>> = [
      // ✅ Positive cases: pages should load (200)
      timedFetch("home", "హోమ్ పేజీ లోడ్ అవుతుందా?", base + "/", true),
      timedFetch(
        "pravarform",
        "ప్రవర ఫారం పేజీ లోడ్ అవుతుందా?",
        base + "/pravarform",
        true
      ),
      timedFetch(
        "panchangamu",
        "పంచాంగము పేజీ లోడ్ అవుతుందా?",
        base + "/panchangamu",
        true
      ),
      timedFetch(
        "kshetra",
        "క్షేత్రాలు పేజీ లోడ్ అవుతుందా?",
        base + "/kshetrasankalpa",
        true
      ),

      // ❌ Negative case: this path should NOT exist (expect failure)
      timedFetch(
        "negative-404",
        "లేని పేజీకి 404 వస్తుందా?",
        base + "/does-not-exist-404",
        false
      ),
    ];

    const all = await Promise.all(checks);
    setResults(all);
    setRunning(false);
  }

  const allOk =
    results &&
    results.every((r) => {
      // pass if actual outcome matches expectation
      return r.expectedOk ? r.ok : !r.ok;
    });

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
            {allOk
              ? "అన్ని పరీక్షలు (పాజిటివ్ + నెగటివ్) అంచనాలకు తగ్గట్లు ఉన్నాయి."
              : "కొన్ని పరీక్షలు అంచనాలకు సరిపోలలేదు."}
          </div>

          {results.map((r) => {
            const expectationText = r.expectedOk
              ? "సక్సెస్ అవ్వాలి"
              : "విఫలం అవ్వాలి (404 వంటి స్థితి)";
            const actuallyOk = r.expectedOk ? r.ok : !r.ok;

            return (
              <div
                key={r.id}
                className={`p-3 rounded border text-sm ${
                  actuallyOk
                    ? "border-green-300 bg-green-50"
                    : "border-red-300 bg-red-50"
                }`}
              >
                <div className="font-semibold">{r.label}</div>
                <div className="mt-1">
                  నిరీక్షణ:{" "}
                  <span className="font-medium">{expectationText}</span>
                </div>
                <div className="mt-1">
                  వాస్తవ స్థితి:{" "}
                  <span className={r.ok ? "text-green-700" : "text-red-700"}>
                    {r.ok ? "HTTP OK" : "HTTP లోపం"}
                  </span>{" "}
                  ({r.message})
                </div>
                <div className="mt-1 text-xs text-gray-700">
                  సమయం: {r.durationMs} ms లో స్పందించింది
                </div>
              </div>
            );
          })}
        </div>
      )}
    </main>
  );
}
