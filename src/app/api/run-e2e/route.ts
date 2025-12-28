import { NextResponse } from "next/server";
import JSZip from "jszip";

export const runtime = "nodejs";

const OWNER = "sandeepmiriyala03";
const REPO = "VajasaneyaSandhya";
const WORKFLOW_FILE = "main.yml";

function sleep(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

export async function POST(): Promise<Response> {
  try {
    const token = process.env.GH_E2E_TOKEN;
    if (!token) {
      return NextResponse.json({ error: "GH_E2E_TOKEN missing" }, { status: 500 });
    }

    const headers = {
      Authorization: `Bearer ${token}`,
      Accept: "application/vnd.github+json",
      "X-GitHub-Api-Version": "2022-11-28",
    };

    /* 1️⃣ Trigger workflow */
    await fetch(
      `https://api.github.com/repos/${OWNER}/${REPO}/actions/workflows/${WORKFLOW_FILE}/dispatches`,
      { method: "POST", headers, body: JSON.stringify({ ref: "main" }) }
    );

    /* 2️⃣ Wait + get run */
    await sleep(5000);

    const runs = await fetch(
      `https://api.github.com/repos/${OWNER}/${REPO}/actions/workflows/${WORKFLOW_FILE}/runs?per_page=1`,
      { headers }
    ).then((r) => r.json());

    const run = runs.workflow_runs?.[0];
    if (!run) {
      return NextResponse.json({ error: "No workflow run found" });
    }

    const runId = run.id;

    /* 3️⃣ Wait until completed */
    for (let i = 0; i < 15; i++) {
      const r = await fetch(
        `https://api.github.com/repos/${OWNER}/${REPO}/actions/runs/${runId}`,
        { headers }
      ).then((r) => r.json());

      if (r.status === "completed") break;
      await sleep(4000);
    }

    /* 4️⃣ Fetch artifact */
    const artifacts = await fetch(
      `https://api.github.com/repos/${OWNER}/${REPO}/actions/runs/${runId}/artifacts`,
      { headers }
    ).then((r) => r.json());

    const artifact = artifacts.artifacts?.find(
      (a: any) => a.name === "playwright-json"
    );
    if (!artifact) {
      return NextResponse.json({ error: "Artifact not found" });
    }

    /* 5️⃣ Download + parse */
    const zipBuf = await fetch(artifact.archive_download_url, { headers }).then(
      (r) => r.arrayBuffer()
    );

    const zip = await JSZip.loadAsync(zipBuf);
    const file = zip.file("test-results.json");
    if (!file) {
      return NextResponse.json({ error: "test-results.json missing" });
    }

    const json = JSON.parse(await file.async("string"));

    /* 6️⃣ Normalize */
    const tests: {
      title: string;
      status: string;
      duration: number;
      startTime: string;
    }[] = [];

    for (const f of json.suites || []) {
      for (const g of f.suites || []) {
        for (const s of g.specs || []) {
          for (const t of s.tests || []) {
            const r = t.results?.[0];
            if (!r) continue;
            tests.push({
              title: s.title,
              status: r.status,
              duration: r.duration,
              startTime: r.startTime,
            });
          }
        }
      }
    }

    return NextResponse.json({
      runner: "github-actions",
      runId,
      generatedAt: new Date().toISOString(),
      count: tests.length,
      tests,
    });
  } catch (err) {
    return NextResponse.json({ error: String(err) }, { status: 500 });
  }
}
