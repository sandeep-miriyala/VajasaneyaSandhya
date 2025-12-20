import { NextResponse } from "next/server";
import { exec } from "child_process";
import fs from "fs";
import path from "path";

export async function POST() {
  return new Promise((resolve) => {
    exec("npx playwright test", { cwd: process.cwd() }, (error) => {
      const resultFile = path.join(
        process.cwd(),
        "playwright-report",
        "results.json"
      );

      if (!fs.existsSync(resultFile)) {
        resolve(
          NextResponse.json({
            success: false,
            message: "results.json not found",
          })
        );
        return;
      }

      const json = JSON.parse(fs.readFileSync(resultFile, "utf-8"));

      const tests =
        json.suites?.flatMap((suite: any) =>
          suite.specs.map((spec: any) => ({
            title: spec.title,
            status: spec.tests[0].results[0].status,
          }))
        ) || [];

      resolve(
        NextResponse.json({
          success: !error,
          tests,
        })
      );
    });
  });
}
