import Link from "next/link";

const UNIT_TEST_MODULES = [
  {
    name: "Panchanga agent utilities",
    file: "src/tests/unit/panchanga-agent-utils.test.ts",
    cases: [
      "Formats hours and minutes correctly",
      "Detects whether a time is inside a Sandhya slot",
      "Returns the correct morning Sandhya window",
      "Recognizes Ekadashi, Pournami, Amavasya, and Ugadi",
      "Detects Ugadi dates within the expected range",
    ],
  },
  {
    name: "Shared theme contract",
    file: "src/tests/unit/theme-contract.test.ts",
    cases: [
      "Defines the required WCAG semantic tokens",
      "Maps legacy utility colors to semantic tokens",
      "Keeps PWA chrome aligned with the navigation surface",
      "Prevents the retired duplicate global palette from returning",
    ],
  },
];

export default function UnitTestsPage() {
  const totalCases = UNIT_TEST_MODULES.reduce((total, module) => total + module.cases.length, 0);

  return (
    <main className="min-h-screen bg-[var(--bg-main)] px-4 py-8 text-[var(--text-main)] sm:px-6" data-testid="unit-tests-page">
      <div className="mx-auto max-w-4xl">
        <header className="mb-8 flex flex-wrap items-start justify-between gap-4">
          <div>
            <p className="mb-2 text-sm font-semibold text-[var(--link)]">డెవలపర్ మాడ్యూల్</p>
            <h1 className="text-3xl font-bold">యూనిట్ టెస్టులు</h1>
            <p className="mt-2 max-w-2xl text-sm text-[var(--text-muted)]">
              యాప్‌లోని లెక్కలు, పంచాంగ సమయం, థీమ్ నియమాలు సరిగ్గా ఉన్నాయో తనిఖీ చేసే యూనిట్ కేసులు.
            </p>
          </div>
          <Link
            href="/selftest"
            className="rounded-lg border border-[var(--border-color)] px-4 py-2 text-sm font-semibold text-[var(--link)] transition-colors hover:bg-[var(--bg-subtle)]"
          >
            E2E పరీక్షలు
          </Link>
        </header>

        <section className="mb-6 rounded-xl border border-[var(--border-color)] bg-[var(--card-bg)] p-5 shadow-sm" aria-label="Unit test summary">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div>
              <p className="text-sm text-[var(--text-muted)]">కేసుల సంఖ్య</p>
              <p className="mt-1 text-3xl font-black text-[var(--link)]">{totalCases}</p>
            </div>
            <div className="text-right text-sm text-[var(--text-muted)]">
              <p>రన్ కమాండ్</p>
              <code className="mt-1 inline-block rounded bg-[var(--bg-subtle)] px-2 py-1 font-mono text-[var(--text-main)]">npm run test:unit</code>
            </div>
          </div>
        </section>

        <div className="space-y-4">
          {UNIT_TEST_MODULES.map((module) => (
            <section key={module.file} className="rounded-xl border border-[var(--border-color)] bg-[var(--card-bg)] p-5 shadow-sm" data-testid="unit-test-module">
              <div className="mb-4 flex flex-wrap items-start justify-between gap-3">
                <h2 className="text-xl font-bold">{module.name}</h2>
                <code className="rounded bg-[var(--bg-subtle)] px-2 py-1 text-xs text-[var(--text-muted)]">{module.file}</code>
              </div>
              <ol className="grid gap-2 sm:grid-cols-2">
                {module.cases.map((testCase) => (
                  <li key={testCase} className="flex items-start gap-2 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-subtle)] p-3 text-sm">
                    <span className="mt-0.5 text-[var(--success)]" aria-hidden="true">✓</span>
                    <span>{testCase}</span>
                  </li>
                ))}
              </ol>
            </section>
          ))}
        </div>

        <p className="mt-6 text-xs text-[var(--text-muted)]">
          ఈ స్క్రీన్ టెస్ట్ కేసుల జాబితా. నిజమైన ఫలితాల కోసం డెవలప్‌మెంట్ టెర్మినల్‌లో కమాండ్ నడపండి.
        </p>
      </div>
    </main>
  );
}
