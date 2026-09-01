import { NextRequest, NextResponse } from "next/server";
import { promises as fs } from "fs";
import path from "path";
import { parseGeetaMarkdown } from "@/lib/geeta/parseGeeta";

const CHAPTER_PATTERN = /^chapter([1-9]|1[0-8])$/;

// IMPORTANT: each path below MUST be a literal string, not built from a
// variable/template literal. Vercel's build-time file tracer (@vercel/nft)
// can only detect files referenced by literal fs.readFile paths — a path
// built as `${chapter}.md` is invisible to it, so the .md files never got
// bundled into the serverless function. That's the actual cause of the
// production-only 404 (it worked fine in `next dev` because that runs
// against your real disk, no tracing involved).
const CHAPTER_LOADERS: Record<string, () => Promise<string>> = {
  chapter1: () => fs.readFile(path.join(process.cwd(), "src/data/Geeta/chapter1.md"), "utf-8"),
  chapter2: () => fs.readFile(path.join(process.cwd(), "src/data/Geeta/chapter2.md"), "utf-8"),
  chapter3: () => fs.readFile(path.join(process.cwd(), "src/data/Geeta/chapter3.md"), "utf-8"),
  chapter4: () => fs.readFile(path.join(process.cwd(), "src/data/Geeta/chapter4.md"), "utf-8"),
  chapter5: () => fs.readFile(path.join(process.cwd(), "src/data/Geeta/chapter5.md"), "utf-8"),
  chapter6: () => fs.readFile(path.join(process.cwd(), "src/data/Geeta/chapter6.md"), "utf-8"),
  chapter7: () => fs.readFile(path.join(process.cwd(), "src/data/Geeta/chapter7.md"), "utf-8"),
  chapter8: () => fs.readFile(path.join(process.cwd(), "src/data/Geeta/chapter8.md"), "utf-8"),
  chapter9: () => fs.readFile(path.join(process.cwd(), "src/data/Geeta/chapter9.md"), "utf-8"),
  chapter10: () => fs.readFile(path.join(process.cwd(), "src/data/Geeta/chapter10.md"), "utf-8"),
  chapter11: () => fs.readFile(path.join(process.cwd(), "src/data/Geeta/chapter11.md"), "utf-8"),
  chapter12: () => fs.readFile(path.join(process.cwd(), "src/data/Geeta/chapter12.md"), "utf-8"),
  chapter13: () => fs.readFile(path.join(process.cwd(), "src/data/Geeta/chapter13.md"), "utf-8"),
  chapter14: () => fs.readFile(path.join(process.cwd(), "src/data/Geeta/chapter14.md"), "utf-8"),
  chapter15: () => fs.readFile(path.join(process.cwd(), "src/data/Geeta/chapter15.md"), "utf-8"),
  chapter16: () => fs.readFile(path.join(process.cwd(), "src/data/Geeta/chapter16.md"), "utf-8"),
  chapter17: () => fs.readFile(path.join(process.cwd(), "src/data/Geeta/chapter17.md"), "utf-8"),
  chapter18: () => fs.readFile(path.join(process.cwd(), "src/data/Geeta/chapter18.md"), "utf-8"),
};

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

  const loadChapter = CHAPTER_LOADERS[chapter];
  if (!loadChapter) {
    return NextResponse.json(
      { success: false, error: "ఈ అధ్యాయం అందుబాటులో లేదు." },
      { status: 404 }
    );
  }

  let markdown: string;
  try {
    markdown = await loadChapter();
  } catch (fileErr: any) {
    console.error(`Missing Markdown file for ${chapter}`, fileErr);
    return NextResponse.json(
      { success: false, error: "ఈ అధ్యాయం అందుబాటులో లేదు." },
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