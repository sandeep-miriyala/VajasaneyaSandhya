import { NextResponse } from "next/server";
import JSZip from "jszip";

/**
 * IMPORTANT:
 * - Works on Vercel
 * - Does NOT use child_process / playwright locally
 * - Triggers GitHub Actions workflow
 * - Returns FULL Playwright JSON (local parity)
 */

export const runtime = "nodejs";

const OWNER = "sandeepmiriyala03";
const REPO = "VajasaneyaSandhya";
const WORKFLOW_FILE = "main.yml";

/* ---------- typed sleep helper ---------- */
function sleep(ms: number): Promise<void> {
  return new Promise<void>((resolve) => setTimeout(resolve, ms));
}

export async function POST(_req: Request): Promise<Response> {
  try {
    const token = process.env.GH_E2E_TOKEN;

    if (!token) {
      return NextResponse.json(
        { error: "GH_E2E_TOKEN missing" },
        { status: 500 }
      );
    }

    const headers = {
      Authorization: `Bearer ${token}`,
      Accept: "application/vnd.github+json",
      "X-GitHub-Api-Version": "2022-11-28",
    };

    /* 1️⃣ Trigger GitHub Actions workflow */
    const dispatchResp = await fetch(
      `https://api.github.com/repos/${OWNER}/${REPO}/actions/workflows/${WORKFLOW_FILE}/dispatches`,
      {
        method: "POST",
        headers,
        body: JSON.stringify({ ref: "main" }),
      }
    );

    if (!dispatchResp.ok) {
      return NextResponse.json(
        { error: "GitHub workflow dispatch failed" },
        { status: 500 }
      );
    }

    /* 2️⃣ Wait for workflow to start */
    await sleep(5000);

    /* 3️⃣ Get latest workflow run */
    const runsResp = await fetch(
      `https://api.github.com/repos/${OWNER}/${REPO}/actions/workflows/${WORKFLOW_FILE}/runs?per_page=1`,
      { headers }
    );

    const runsJson: any = await runsResp.json();
    const run = runsJson.workflow_runs?.[0];

    if (!run) {
      return NextResponse.json({ error: "No workflow run found" });
    }

    const runId = run.id;

    /* 4️⃣ Poll until workflow completes */
    for (let i = 0; i < 12; i++) {
      const runRes = await fetch(
        `https://api.github.com/repos/${OWNER}/${REPO}/actions/runs/${runId}`,
        { headers }
      );

      const runData: any = await runRes.json();
      if (runData.status === "completed") break;

      await sleep(5000);
    }

    /* 5️⃣ Fetch artifacts */
    const artifactsRes = await fetch(
      `https://api.github.com/repos/${OWNER}/${REPO}/actions/runs/${runId}/artifacts`,
      { headers }
    );

    if (!artifactsRes.ok) {
      return NextResponse.json({ error: "Artifacts fetch failed" });
    }

    const artifactsJson: any = await artifactsRes.json();
    const artifact = artifactsJson.artifacts?.find(
      (a: any) => a.name === "playwright-json"
    );

    if (!artifact) {
      return NextResponse.json({ error: "Playwright artifact not found" });
    }

    /* 6️⃣ Download artifact ZIP */
    const zipRes = await fetch(artifact.archive_download_url, { headers });
    if (!zipRes.ok) {
      return NextResponse.json({ error: "Artifact download failed" });
    }

    const zipBuffer = await zipRes.arrayBuffer();
    const zip = await JSZip.loadAsync(zipBuffer);

    const file = zip.file("test-results.json");
    if (!file) {
      return NextResponse.json({ error: "test-results.json missing in artifact" });
    }

    const jsonStr = await file.async("string");
    const json = JSON.parse(jsonStr);

  
   /* 7️⃣ Normalize ONLY ritual test results (UI friendly) */

const rows: Array<{
  title: string;
  status: string;
  duration: number;
  startTime: string;
}> = [];

for (const fileSuite of json.suites || []) {
  for (const groupSuite of fileSuite.suites || []) {
    for (const spec of groupSuite.specs || []) {
      for (const test of spec.tests || []) {
        const result = test.results?.[0];
        if (!result) continue;

        rows.push({
          title: spec.title,
          status: result.status,
          duration: result.duration,
          startTime: result.startTime,
        });
      }
    }
  }
}

return NextResponse.json({
  runner: "github-actions",
  workflow: WORKFLOW_FILE,
  runId,
  generatedAt: new Date().toISOString(),

  // ✅ ONLY what UI needs
  tests: rows,
});

