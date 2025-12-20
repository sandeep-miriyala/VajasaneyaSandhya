// src/app/api/run-e2e/route.ts
import { NextResponse } from "next/server";

export async function POST() {
  try {
    const token = process.env.GH_E2E_TOKEN;
    if (!token) {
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
      return NextResponse.json(
        { error: "GitHub API failed", details: text },
        { status: 500 }
      );
    }

    return NextResponse.json({ ok: true });
  } catch (e: any) {
    return NextResponse.json(
      { error: e.message ?? "Unknown error" },
      { status: 500 }
    );
  }
}
