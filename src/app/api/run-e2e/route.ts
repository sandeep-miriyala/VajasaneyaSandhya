import { NextResponse } from "next/server";
import JSZip from "jszip";

/**
 * IMPORTANT:
 * - Works on Vercel
 * - Does NOT use child_process / playwright locally
 * - Triggers GitHub Actions workflow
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
      return NextResponse.json({ tests: [] });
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
      return NextResponse.json({ tests: [] });
    }

    const artifactsJson: any = await artifactsRes.json();
    const artifact = artifactsJson.artifacts?.find(
      (a: any) => a.name === "playwright-json"
    );

    if (!artifact) {
      return NextResponse.json({ tests: [] });
    }

    /* 6️⃣ Download artifact ZIP */
    const zipRes = await fetch(artifact.archive_download_url, { headers });
    if (!zipRes.ok) {
      return NextResponse.json({ tests: [] });
    }

    const zipBuffer = await zipRes.arrayBuffer();
    const zip = await JSZip.loadAsync(zipBuffer);

    const file = zip.file("test-results.json");
    if (!file) {
      return NextResponse.json({ tests: [] });
    }

    const jsonStr = await file.async("string");
    const json = JSON.parse(jsonStr);

    /* 7️⃣ Extract only scenarios.spec.ts tests */
    const tests =
      json.suites
        ?.flatMap((s: any) => s.suites ?? [])
        .flatMap((s: any) => s.specs ?? [])
        .filter((spec: any) =>
          spec.file?.endsWith("scenarios.spec.ts")
        )
        .flatMap((spec: any) => spec.tests ?? [])
        .map((t: any) => ({
          title: t.title as string,
          status: t.results?.[0]?.status as string,
        })) ?? [];

    return NextResponse.json({ tests });
  } catch (err) {
    return NextResponse.json(
      { error: String(err) },
      { status: 500 }
    );
  }
}
