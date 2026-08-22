import { NextResponse } from "next/server";
import fs from "fs";
import path from "path";
import matter from "gray-matter";

export async function GET(
  request: Request,
  { params }: { params: Promise<{ chapter: string }> }
) {
  try {
    const { chapter } = await params;

    // Only allow chapter1 to chapter12
    const match = chapter.match(
      /^chapter([1-9]|1[0-2])$/
    );

    if (!match) {
      return NextResponse.json(
        {
          success: false,
          error: "Invalid Geeta chapter",
          allowed: "chapter1 to chapter12",
        },
        { status: 400 }
      );
    }

    const filePath = path.join(
      process.cwd(),
      "src",
      "data",
      "Geeta",
      `${chapter}.md`
    );

    console.log(
      "Loading Geeta chapter:",
      filePath
    );

    if (!fs.existsSync(filePath)) {
      return NextResponse.json(
        {
          success: false,
          error: "Geeta chapter not found",
          chapter,
          checkedPath: filePath,
        },
        { status: 404 }
      );
    }

    const fileContent = fs.readFileSync(
      filePath,
      "utf-8"
    );

    const { data, content } =
      matter(fileContent);

    return NextResponse.json({
      success: true,
      key: "Geeta",
      chapter,
      title: data.title || chapter,
      content: content.trim(),
    });
  } catch (error) {
    console.error(
      "Error loading Geeta chapter:",
      error
    );

    return NextResponse.json(
      {
        success: false,
        error: "Failed to load Geeta chapter",
      },
      { status: 500 }
    );
  }
}