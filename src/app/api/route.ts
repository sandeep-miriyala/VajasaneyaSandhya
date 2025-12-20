// app/api/run-e2e/route.ts
import { NextResponse } from "next/server";
import JSZip from "jszip";

const OWNER = "sandeepmiriyala03";
const REPO = "VajasaneyaSandhya";
const WORKFLOW_FILE = "main.yml";

export async function POST() {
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

  // 1) trigger workflow
  const dispatchResp = await fetch(
    `https://api.github.com/repos/${OWNER}/${REPO}/actions/workflows/${WORKFLOW_FILE}/dispatches`,
    {
      method: "POST",
      headers,
      body: JSON.stringify({ ref: "main" }),
    }
  );

  if (!dispatchResp.ok) {
    const text = await dispatchResp.text();
    return NextResponse.json(
      { error: "GitHub dispatch failed", details: text },
      { status: 500 }
    );
  }

  // 2) wait a bit and get latest run
  await new Promise((r) => setTimeout(r, 5000));

  const runsResp = await fetch(
    `https://api.github.com/repos/${OWNER}/${REPO}/actions/workflows/${WORKFLOW_FILE}/runs?per_page=1`,
    { headers }
  );
  const runsJson = await runsResp.json();
  const run = runsJson.workflow_runs?.[0];
  if (!run) {
    return NextResponse.json(
      { error: "No workflow run found" },
      { status: 500 }
    );
  }
  const runId = run.id;

  // 3) poll until completed
  for (let i = 0; i < 12; i++) {
    const runRes = await fetch(
      `https://api.github.com/repos/${OWNER}/${REPO}/actions/runs/${runId}`,
      { headers }
    );
    const runData = await runRes.json();

    if (runData.status === "completed") {
      break;
    }
    await new Promise((r) => setTimeout(r, 5000));
  }

  // 4) list artifacts
  const artifactsRes = await fetch(
    `https://api.github.com/repos/${OWNER}/${REPO}/actions/runs/${runId}/artifacts`,
    { headers }
  );
  if (!artifactsRes.ok) {
    const text = await artifactsRes.text();
    return NextResponse.json(
      { error: "artifacts fetch failed", details: text },
      { status: 500 }
    );
  }
  const artifacts = await artifactsRes.json();

  const artifact = artifacts.artifacts?.find(
    (a: any) => a.name === "playwright-json"
  );
  if (!artifact) {
    return NextResponse.json({ tests: [] });
  }

  // 5) download artifact zip and read test-results.json
  const zipRes = await fetch(artifact.archive_download_url, { headers });
  if (!zipRes.ok) {
    const text = await zipRes.text();
    return NextResponse.json(
      { error: "artifact download failed", details: text },
      { status: 500 }
    );
  }

  const zipArray = await zipRes.arrayBuffer();
  const zip = await JSZip.loadAsync(zipArray);

  const file = zip.file("test-results.json");
  if (!file) {
    return NextResponse.json({ tests: [] });
  }

  const jsonStr = await file.async("string");
  const json = JSON.parse(jsonStr);

  // 6) extract tests only from scenarios.spec.ts
  const tests =
    json.suites
      ?.flatMap((s: any) => s.suites ?? [])
      .flatMap((s: any) => s.specs ?? [])
      .filter((spec: any) => spec.file?.endsWith("scenarios.spec.ts"))
      .flatMap((spec: any) => spec.tests ?? [])
      .map((t: any) => ({
        title: t.title as string,
        status: t.results?.[0]?.status as string,
      })) ?? [];

  return NextResponse.json({ tests });
}
