import { NextResponse } from "next/server";
import JSZip from "jszip";

export const runtime = "nodejs";

const OWNER = "sandeepmiriyala03";
const REPO = "VajasaneyaSandhya";
const WORKFLOW_FILE = "main.yml";

function githubHeaders(token: string) {
  return {
    Authorization: `Bearer ${token}`,
    Accept: "application/vnd.github+json",
    "X-GitHub-Api-Version": "2022-11-28",
  };
}

/* ======================================================
   GET → Load LAST COMPLETED CI result
====================================================== */
export async function GET(): Promise<Response> {
  try {
    const token = process.env.GH_E2E_TOKEN;
    if (!token) {
      return NextResponse.json(
        { error: "GH_E2E_TOKEN missing" },
        { status: 401 }
      );
    }

    const headers = githubHeaders(token);

    /* 1️⃣ Latest completed workflow run */
    const runsRes = await fetch(
      `https://api.github.com/repos/${OWNER}/${REPO}/actions/workflows/${WORKFLOW_FILE}/runs?status=completed&per_page=1`,
      { headers, cache: "no-store" }
    );

    if (!runsRes.ok) {
      const text = await runsRes.text().catch(() => "");
      return NextResponse.json({ error: `Failed to fetch workflow runs: ${runsRes.status} ${text}` }, { status: runsRes.status });
    }

    const runsJson = await runsRes.json();
    const run = runsJson.workflow_runs?.[0];
    if (!run) {
      return NextResponse.json({ data: null });
    }

    /* 2️⃣ Artifacts */
    const artifactsRes = await fetch(
      `https://api.github.com/repos/${OWNER}/${REPO}/actions/runs/${run.id}/artifacts`,
      { headers }
    );
    if (!artifactsRes.ok) {
      const text = await artifactsRes.text().catch(() => "");
      return NextResponse.json({ error: `Failed to list artifacts: ${artifactsRes.status} ${text}` }, { status: artifactsRes.status });
    }
    const artifactsJson = await artifactsRes.json();

    const artifact = artifactsJson.artifacts?.find(
      (a: any) => a.name === "playwright-json"
    );

    if (!artifact) {
      return NextResponse.json({
        runner: "github-actions",
        runId: run.id,
        status: run.conclusion,
        data: null,
      });
    }

    /* 3️⃣ Download artifact */
    const zipBuffer = await fetch(
      artifact.archive_download_url,
      { headers, redirect: 'follow' }
    ).then((r) => {
      if (!r.ok) throw new Error(`Artifact download failed: ${r.status}`);
      return r.arrayBuffer();
    });

    const zip = await JSZip.loadAsync(zipBuffer);
    const file = zip.file("playwright-report.json");

    if (!file) {
      return NextResponse.json({ error: 'playwright-report.json not found in artifact' }, { status: 404 });
    }

    const playwrightJson = JSON.parse(await file.async("string"));

    return NextResponse.json(
      {
        runner: "github-actions",
        workflow: WORKFLOW_FILE,
        runId: run.id,
        conclusion: run.conclusion,
        generatedAt: playwrightJson.generatedAt ?? null,
        data: playwrightJson,
      },
      { headers: { "Cache-Control": "no-store" } }
    );
  } catch (err) {
    console.error("/api/run-e2e GET error:", err);
    return NextResponse.json(
      { error: String(err) },
      { status: 500 }
    );
  }
}

/* ======================================================
   POST → Trigger NEW E2E workflow
   (NO WAITING, NO POLLING)
====================================================== */
export async function POST(): Promise<Response> {
  try {
    const token = process.env.GH_E2E_TOKEN;
    if (!token) {
      return NextResponse.json(
        { error: "GH_E2E_TOKEN missing" },
        { status: 401 }
      );
    }

    const headers = githubHeaders(token);

    const dispatchHeaders = { ...headers, "Content-Type": "application/json" };
    const res = await fetch(
      `https://api.github.com/repos/${OWNER}/${REPO}/actions/workflows/${WORKFLOW_FILE}/dispatches`,
      {
        method: "POST",
        headers: dispatchHeaders,
        body: JSON.stringify({ ref: "main" }),
      }
    );

    if (!res.ok) {
      const text = await res.text().catch(() => "");
      return NextResponse.json(
        { error: `Failed to trigger workflow: ${res.status} ${text}` },
        { status: res.status }
      );
    }

    return NextResponse.json({
      status: "triggered",
      runner: "github-actions",
      workflow: WORKFLOW_FILE,
      message:
        "E2E tests triggered in GitHub Actions. Results will be available shortly.",
    });
  } catch (err) {
    console.error("/api/run-e2e POST error:", err);
    return NextResponse.json(
      { error: String(err) },
      { status: 500 }
    );
  }
}
