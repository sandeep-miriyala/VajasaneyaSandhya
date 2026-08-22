import { NextRequest, NextResponse } from "next/server";
import { promises as fs } from "fs";
import path from "path";
import { parseGeetaMarkdown } from "@/lib/geeta/parseGeeta";

const MAX_CHAPTER = 12;
const EPOCH = new Date("2026-01-01T00:00:00Z"); // rotation start reference
const MANIFEST_TTL_MS = 60 * 60 * 1000; // 1 hour — chapter files rarely change

interface ChapterManifestEntry {
  chapter: string;
  chapterNumber: number;
  totalSlokas: number;
  title: string;
  chapterName: string;
}

let manifestCache: { data: ChapterManifestEntry[]; expiresAt: number } | null = null;

async function readChapterFile(chapter: string): Promise<string | null> {
  const filePath = path.join(process.cwd(), "src", "data", "Geeta", `${chapter}.md`);
  try {
    return await fs.readFile(filePath, "utf-8");
  } catch {
    return null; // chapter file not present yet — skip it
  }
}

/** Builds (and caches) a lightweight index of every available chapter's
 *  śloka count, so the daily rotation only needs to walk 12 small numbers
 *  instead of re-parsing every chapter on every request. */
async function getChapterManifest(): Promise<ChapterManifestEntry[]> {
  const now = Date.now();
  if (manifestCache && manifestCache.expiresAt > now) {
    return manifestCache.data;
  }

  const entries: ChapterManifestEntry[] = [];

  for (let n = 1; n <= MAX_CHAPTER; n++) {
    const chapter = `chapter${n}`;
    const markdown = await readChapterFile(chapter);
    if (!markdown) continue;

    const parsed = parseGeetaMarkdown(markdown);
    if (parsed.slokas.length === 0) continue;

    entries.push({
      chapter,
      chapterNumber: n,
      totalSlokas: parsed.slokas.length,
      title: parsed.scriptureTitle || "శ్రీమద్భగవద్గీత",
      chapterName: parsed.chapterName || `అధ్యాయము ${n}`,
    });
  }

  manifestCache = { data: entries, expiresAt: now + MANIFEST_TTL_MS };
  return entries;
}

export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url);
  const dateParam = searchParams.get("date"); // optional YYYY-MM-DD override, for testing

  let targetDate: Date;
  if (dateParam && /^\d{4}-\d{2}-\d{2}$/.test(dateParam)) {
    targetDate = new Date(`${dateParam}T00:00:00Z`);
  } else {
    targetDate = new Date();
  }

  const manifest = await getChapterManifest();
  const totalSlokasAll = manifest.reduce((sum, c) => sum + c.totalSlokas, 0);

  if (!manifest.length || totalSlokasAll === 0) {
    return NextResponse.json(
      { success: false, error: "గీత అధ్యాయాలు ఏవీ అందుబాటులో లేవు." },
      { status: 404 }
    );
  }

  // Days elapsed since EPOCH, at day granularity (UTC), then wrapped into
  // the total śloka count across all available chapters. This is what
  // gives "Chapter 1 → ... → end → Chapter 2 → ... → wraps after ch.12".
  const dayUTC = Date.UTC(
    targetDate.getUTCFullYear(),
    targetDate.getUTCMonth(),
    targetDate.getUTCDate()
  );
  const daysSinceEpoch = Math.floor((dayUTC - EPOCH.getTime()) / 86_400_000);
  const globalIndex = ((daysSinceEpoch % totalSlokasAll) + totalSlokasAll) % totalSlokasAll;

  // Walk the manifest's cumulative śloka counts to find which chapter
  // globalIndex lands in, and the 0-based śloka position within it.
  let remaining = globalIndex;
  let targetChapter = manifest[0];
  let slokaZeroIdx = 0;

  for (const entry of manifest) {
    if (remaining < entry.totalSlokas) {
      targetChapter = entry;
      slokaZeroIdx = remaining;
      break;
    }
    remaining -= entry.totalSlokas;
  }

  const markdown = await readChapterFile(targetChapter.chapter);
  if (!markdown) {
    return NextResponse.json(
      { success: false, error: "నేటి అధ్యాయాన్ని లోడ్ చేయడంలో సమస్య వచ్చింది." },
      { status: 500 }
    );
  }

  const parsed = parseGeetaMarkdown(markdown);
  const sloka = parsed.slokas[slokaZeroIdx];

  if (!sloka) {
    return NextResponse.json(
      { success: false, error: "నేటి శ్లోకం కనబడలేదు." },
      { status: 500 }
    );
  }

  return NextResponse.json({
    success: true,
    date: new Date(dayUTC).toISOString().slice(0, 10),
    dayIndex: globalIndex,
    chapter: targetChapter.chapter,
    chapterNumber: targetChapter.chapterNumber,
    chapterName: targetChapter.chapterName,
    title: targetChapter.title,
    totalChapters: manifest.length,
    totalSlokasAll,
    sloka,
  });
}