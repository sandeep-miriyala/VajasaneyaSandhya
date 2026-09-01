import { NextRequest, NextResponse } from "next/server";
import { promises as fs } from "fs";
import path from "path";
import { parseGeetaMarkdown } from "@/lib/geeta/parseGeeta";

// Updated to support chapters 1 through 18
const CHAPTER_PATTERN = /^chapter([1-9]|1[0-8])$/;

export async function GET(
  _req: NextRequest,
  { params }: { params: Promise<{ chapter: string }> }
) {
  const { chapter } = await params;

  if (!CHAPTER_PATTERN.test(chapter)) {
    return NextResponse.json(
      { success: false, error: "చెల్లని అధ్యాయం." },
      { status: 400 }
    );
  }

  // Construct precise path inside the Vercel execution context
  const filePath = path.join(
    process.cwd(),
    "src",
    "data",
    "Geeta",
    `${chapter}.md`
  );

  let markdown: string;
  try {
    markdown = await fs.readFile(filePath, "utf-8");
  } catch (fileErr: any) {
    console.error(`Missing Markdown file at path: ${filePath}`, fileErr);
    return NextResponse.json(
      { success: false, error: "ఈ అధ్యాయం అందుబాటులో లేదు.", path: filePath },
      { status: 404 }
    );
  }

  try {
    const parsed = parseGeetaMarkdown(markdown);

    if (!parsed || !parsed.slokas || !parsed.slokas.length) {
      return NextResponse.json(
        { success: false, error: "ఈ అధ్యాయంలో శ్లోకములు కనబడలేదు." },
        { status: 422 }
      );
    }

    const chapterNumber = Number(chapter.replace("chapter", ""));

    return NextResponse.json({
      success: true,
      chapter,
      chapterNumber,
      title: parsed.scriptureTitle || "శ్రీమద్భగవద్గీత",
      chapterName: parsed.chapterName || `అధ్యాయము ${chapterNumber}`,
      author: parsed.author,
      intro: parsed.intro,
      totalSlokas: parsed.slokas.length,
      slokas: parsed.slokas,
    });
  } catch (err: any) {
    console.error("Geeta parse error:", err);
    return NextResponse.json(
      { success: false, error: "అధ్యాయాన్ని విశ్లేషించడంలో సమస్య వచ్చింది." },
      { status: 500 }
    );
  }
}