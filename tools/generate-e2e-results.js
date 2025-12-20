const fs = require("fs");
const path = require("path");

const reportPath = path.join(process.cwd(), "playwright-report.json");
const outputDir = path.join(process.cwd(), "public", "e2e");
const outputFile = path.join(outputDir, "results.json");

if (!fs.existsSync(reportPath)) {
  console.error("❌ playwright-report.json not found");
  process.exit(1);
}

const raw = JSON.parse(fs.readFileSync(reportPath, "utf8"));

const tests = [];

for (const suite of raw.suites || []) {
  for (const spec of suite.specs || []) {
    for (const test of spec.tests || []) {
      tests.push({
        title: spec.title,
        status: test.results[0]?.status || "unknown",
      });
    }
  }
}

fs.mkdirSync(outputDir, { recursive: true });

fs.writeFileSync(
  outputFile,
  JSON.stringify(
    {
      tests,
      generatedAt: new Date().toLocaleString("en-IN"),
    },
    null,
    2
  )
);

console.log("✅ public/e2e/results.json generated");
