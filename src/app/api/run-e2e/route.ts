import { NextResponse } from "next/server";
import JSZip from "jszip";

export const runtime = "nodejs";

const OWNER = "sandeepmiriyala03";
const REPO = "VajasaneyaSandhya";
const WORKFLOW_FILE = "main.yml";

function sleep(ms: number) {
  return new Promise((r) => setTimeout(r, ms));
}

export async function POST(): Promise<Response> {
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

    /* 1️⃣ Trigger workflow */
    await fetch(
      `https://api.github.com/repos/${OWNER}/${REPO}/actions/workflows/${WORKFLOW_FILE}/dispatches`,
      {
        method: "POST",
        headers,
        body: JSON.stringify({ ref: "main" }),
      }
    );

    /* 2️⃣ Wait for workflow to start */
    await sleep(5000);

    /* 3️⃣ Get latest run */
    const runsRes = await fetch(
      `https://api.github.com/repos/${OWNER}/${REPO}/actions/workflows/${WORKFLOW_FILE}/runs?per_page=1`,
      { headers }
    );
    const runsJson = await runsRes.json();

    const run = runsJson.workflow_runs?.[0];
    if (!run) {
      return NextResponse.json({ error: "No workflow run found" });
    }

    const runId = run.id;

    /* 4️⃣ Poll until completed */
    for (let i = 0; i < 15; i++) {
      const r = await fetch(
        `https://api.github.com/repos/${OWNER}/${REPO}/actions/runs/${runId}`,
        { headers }
      ).then((r) => r.json());

      if (r.status === "completed") break;
      await sleep(4000);
    }

    /* 5️⃣ Fetch artifacts */
    const artifactsRes = await fetch(
      `https://api.github.com/repos/${OWNER}/${REPO}/actions/runs/${runId}/artifacts`,
      { headers }
    );
    const artifactsJson = await artifactsRes.json();

    const artifact = artifactsJson.artifacts?.find(
      (a: any) => a.name === "playwright-json"
    );

    if (!artifact) {
      return NextResponse.json({
        error: "playwright-json artifact not found",
      });
    }

    /* 6️⃣ Download ZIP */
    const zipBuffer = await fetch(artifact.archive_download_url, {
      headers,
    }).then((r) => r.arrayBuffer());

    const zip = await JSZip.loadAsync(zipBuffer);

    /* ✅ ONLY playwright-report.json (latest, overwritten) */
    const file = zip.file("playwright-report.json");

    if (!file) {
      return NextResponse.json({
        error: "playwright-report.json not found in artifact",
      });
    }

    const playwrightJson = JSON.parse(await file.async("string"));

    /* 7️⃣ Return LATEST JSON (AS-IS) */
    return NextResponse.json({
      runner: "github-actions",
      workflow: WORKFLOW_FILE,
      runId,
      generatedAt: new Date().toISOString(),
      data: playwrightJson, // 🔥 FULL, LATEST, OVERWRITTEN JSON
    });
  } catch (err) {
    return NextResponse.json(
      { error: String(err) },
      { status: 500 }
    );
  }
}
