import { NextResponse } from "next/server";

export async function POST() {
  try {
    const token = process.env.GH_E2E_TOKEN;
  console.log("run-e2e route invoked");
  console.log(token ? "GH_E2E_TOKEN is set" : "GH_E2E_TOKEN is NOT set");
  
    if (!token) {
      console.error("GH_E2E_TOKEN missing");
      return NextResponse.json(
        { error: "GH_E2E_TOKEN missing" },
        { status: 500 }
      );
    }

    const resp = await fetch(
      "https://api.github.com/repos/sandeepmiriyala03/VajasaneyaSandhya/actions/workflows/main.yml/dispatches",
      {
        method: "POST",
        headers: {
          Accept: "application/vnd.github+json",
          Authorization: `Bearer ${token}`,
          "X-GitHub-Api-Version": "2022-11-28",
        },
        body: JSON.stringify({ ref: "main" }),
      }
    );

    if (!resp.ok) {
      const text = await resp.text();
      console.error("GitHub dispatch failed", resp.status, text);
      return NextResponse.json(
        { error: "GitHub API failed", status: resp.status, details: text },
        { status: 500 }
      );
    }

    console.log("GitHub dispatch ok", resp.status);
    return NextResponse.json({ ok: true });
  } catch (e: any) {
    console.error("run-e2e route exception", e);
    return NextResponse.json(
      { error: e.message ?? "Unknown error" },
      { status: 500 }
    );
  }
}
