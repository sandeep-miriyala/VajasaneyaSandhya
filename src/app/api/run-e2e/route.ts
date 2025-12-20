import { NextResponse } from "next/server";
import { exec } from "child_process";
import fs from "fs";

export const runtime = "nodejs";

export async function POST(_req: Request): Promise<Response> {
  return new Promise<Response>((resolve) => {
    exec("npx playwright test", (error) => {
      const file = "playwright-report/results.json";

      if (!fs.existsSync(file)) {
        resolve(
          NextResponse.json(
            {
              success: false,
              message: "Test result not found",
            },
            { status: 500 }
          )
        );
        return;
      }

      const json = JSON.parse(fs.readFileSync(file, "utf-8"));

      const tests =
        json.suites?.flatMap((s: any) =>
          s.specs?.map((sp: any) => ({
            title: sp.title,
            status: sp.tests?.[0]?.results?.[0]?.status,
          }))
        ) ?? [];

      resolve(
        NextResponse.json({
          success: !error,
          tests,
        })
      );
    });
  });
}
