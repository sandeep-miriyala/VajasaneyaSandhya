"use client";
import { useState } from "react";

export default function SelfTestPage() {
  const [running, setRunning] = useState(false);
  const [tests, setTests] = useState<any[]>([]);

  async function runAllTests() {
    setRunning(true);
    setTests([]);

    const res = await fetch("/api/run-e2e", { method: "POST" });
    const data = await res.json();

    setTests(data.tests || []);
    setRunning(false);
  }

  return (
    <div className="p-6">
      <button
        onClick={runAllTests}
        disabled={running}
        className="bg-blue-600 text-white px-4 py-2 rounded"
      >
        ▶️ Run All E2E Tests
      </button>

      <table className="mt-4 w-full border">
        <thead>
          <tr>
            <th>Test Case</th>
            <th>Status</th>
          </tr>
        </thead>
        <tbody>
          {tests.map((t, i) => (
            <tr key={i}>
              <td>{t.title}</td>
              <td className={t.status === "passed" ? "text-green-600" : "text-red-600"}>
                {t.status}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
