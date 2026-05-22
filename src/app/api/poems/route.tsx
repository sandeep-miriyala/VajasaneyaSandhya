import { NextResponse } from "next/server";
import fs from "fs";
import path from "path";
import matter from "gray-matter";

const POETRY_FOLDERS = [
  "YajnavalkyaSatakam"
];

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const key = searchParams.get("key");

    if (!key) {
      return NextResponse.json(
        { error: "Missing key parameter" },
        { status: 400 }
      );
    }

    // ✅ CASE 1: Load ALL poetry folders
    if (key === "all") {
      const poemsMap: Record<string, string> = {};
      let total = 0;

      for (const folder of POETRY_FOLDERS) {

        const poemsDir = path.join(
          process.cwd(),
          "src",
          "data",
          folder
        );

        console.log("Checking ALL path:", poemsDir);

        if (!fs.existsSync(poemsDir)) {
          console.log("Folder not found:", poemsDir);
          continue;
        }

        const files = fs.readdirSync(poemsDir);

        files.forEach((file) => {
          if (!file.endsWith(".md")) return;

          const filePath = path.join(poemsDir, file);
          const fileContent = fs.readFileSync(filePath, "utf-8");

          const { data, content } = matter(fileContent);

          const title = (data.title || "").trim();
          const poemText = content.trim();

          if (title && poemText) {
            const uniqueTitle = `${folder} – ${title}`;

            poemsMap[uniqueTitle] = poemText;
            total++;
          }
        });
      }

      return NextResponse.json({
        success: true,
        key: "all",
        total,
        poems: poemsMap,
      });
    }

    // ✅ CASE 2: Single poetry collection

    const poemsDir = path.join(
      process.cwd(),
      "src",
      "data",
      key
    );

    console.log("Checking single path:", poemsDir);

    if (!fs.existsSync(poemsDir)) {
      return NextResponse.json(
        {
          error: `Poems directory not found: ${key}`,
          checkedPath: poemsDir
        },
        { status: 404 }
      );
    }

    const files = fs.readdirSync(poemsDir);

    const poemsMap: Record<string, string> = {};

    files.forEach((file) => {

      if (!file.endsWith(".md")) return;

      const filePath = path.join(poemsDir, file);

      const fileContent = fs.readFileSync(
        filePath,
        "utf-8"
      );

      const { data, content } = matter(fileContent);

      const title = (data.title || "").trim();

      const poemText = content.trim();

      if (title && poemText) {
        poemsMap[title] = poemText;
      }
    });

    return NextResponse.json({
      success: true,
      key,
      total: Object.keys(poemsMap).length,
      poems: poemsMap,
    });

  } catch (error) {

    console.error("Error loading poems:", error);

    return NextResponse.json(
      {
        error: "Failed to load poems"
      },
      { status: 500 }
    );
  }
}