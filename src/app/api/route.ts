import { NextRequest, NextResponse } from "next/server";
import JSZip from "jszip";

const OWNER = "sandeepmiriyala03";
const REPO = "VajasaneyaSandhya";

export async function GET(req: NextRequest) {
  const runId = req.nextUrl.searchParams.get("runId");
  if (!runId) {
    return NextResponse.json({ error: "runId required" }, { status: 400 });
  }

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

  // 1) check run status
  const runRes = await fetch(
    `https://api.github.com/repos/${OWNER}/${REPO}/actions/runs/${runId}`,
    { headers }
  );
  const run = await runRes.json();

  if (run.status !== "completed") {
    return NextResponse.json({ status: run.status });
  }

  // 2) list artifacts
  const artifactsRes = await fetch(
    `https://api.github.com/repos/${OWNER}/${REPO}/actions/runs/${runId}/artifacts`,
    { headers }
  );
  const artifacts = await artifactsRes.json();

  const artifact = artifacts.artifacts?.find(
    (a: any) => a.name === "playwright-json"
  );
  if (!artifact) {
    return NextResponse.json({ status: "completed", tests: [] });
  }

  // 3) download artifact zip
  const zipRes = await fetch(artifact.archive_download_url, { headers });
  const zipArray = await zipRes.arrayBuffer();
  const zip = await JSZip.loadAsync(zipArray);

  const file = zip.file("test-results.json");
  if (!file) {
    return NextResponse.json({ status: "completed", tests: [] });
  }

  const jsonStr = await file.async("string");
  const json = JSON.parse(jsonStr);

  // 4) pick tests from scenarios.spec.ts
  const tests = json.suites
    .flatMap((s: any) => s.suites ?? [])
    .flatMap((s: any) => s.specs ?? [])
    .filter((spec: any) => spec.file?.endsWith("scenarios.spec.ts"))
    .flatMap((spec: any) => spec.tests ?? [])
    .map((t: any) => ({
      title: t.title,
      status: t.results[0]?.status,
    }));

  return NextResponse.json({ status: "completed", tests });
}
