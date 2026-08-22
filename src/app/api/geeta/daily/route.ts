import { NextRequest, NextResponse } from "next/server";
import { promises as fs } from "fs";
import path from "path";
import { parseGeetaMarkdown } from "@/lib/geeta/parseGeeta";

const MAX_CHAPTER = 12;
const EPOCH = new Date("2026-08-23T00:00:00Z"); // rotation start reference — Ch.1/Śl.1 begins this date
const MANIFEST_TTL_MS = 60 * 60 * 1000; // 1 hour — chapter files rarely change
const IST_OFFSET_MS = 5.5 * 60 * 60 * 1000; // UTC+5:30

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
    return null;
  }
}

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

function addDaysUTC(dayUTC: number, days: number): string {
  return new Date(dayUTC + days * 86_400_000).toISOString().slice(0, 10);
}

/** Returns the UTC-midnight timestamp corresponding to "today" AS SEEN IN
 *  IST (Asia/Kolkata) — not UTC. Without this, the day boundary silently
 *  falls at 5:30 AM IST (UTC midnight), which looks like the śloka is
 *  changing at a random/wrong time to users in India. This makes the
 *  rotation change exactly once per 24 hours, at IST midnight. */
function istDayUTC(d: Date): number {
  const istShifted = new Date(d.getTime() + IST_OFFSET_MS);
  return Date.UTC(
    istShifted.getUTCFullYear(),
    istShifted.getUTCMonth(),
    istShifted.getUTCDate()
  );
}

/** Milliseconds remaining until the next IST midnight, from `now`. Used to
 *  set an explicit Cache-Control max-age so the response is guaranteed to
 *  stay identical for the rest of the current IST day, and only becomes
 *  eligible to change right at the next day boundary — not hourly, not on
 *  every request. */
function msUntilNextISTMidnight(now: Date): number {
  const currentDayUTC = istDayUTC(now);
  const nextDayUTC = currentDayUTC + 86_400_000; // next IST midnight, expressed as its UTC-midnight equivalent
  const nextMidnightRealTime = nextDayUTC - IST_OFFSET_MS;
  return Math.max(1000, nextMidnightRealTime - now.getTime());
}

export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url);
  const dateParam = searchParams.get("date");

  let targetDate: Date;
  let dayUTC: number;

  if (dateParam && /^\d{4}-\d{2}-\d{2}$/.test(dateParam)) {
    // Explicit ?date= override (testing) — treated as an IST calendar date
    // directly, not passed through the UTC-shift logic.
    targetDate = new Date(`${dateParam}T00:00:00Z`);
    dayUTC = Date.UTC(
      targetDate.getUTCFullYear(),
      targetDate.getUTCMonth(),
      targetDate.getUTCDate()
    );
  } else {
    targetDate = new Date();
    dayUTC = istDayUTC(targetDate);
  }

  const manifest = await getChapterManifest();
  const totalSlokasAll = manifest.reduce((sum, c) => sum + c.totalSlokas, 0);

  if (!manifest.length || totalSlokasAll === 0) {
    return NextResponse.json(
      { success: false, error: "గీత అధ్యాయాలు ఏవీ అందుబాటులో లేవు." },
      { status: 404 }
    );
  }

  const daysSinceEpoch = Math.floor((dayUTC - EPOCH.getTime()) / 86_400_000);

  // Cycle-relative position (0-based), NOT wrapped yet — used to detect
  // whether "today" is genuinely the final day of the very first full
  // cycle, vs. some later repeat of the cycle.
  const cyclePosition = ((daysSinceEpoch % totalSlokasAll) + totalSlokasAll) % totalSlokasAll;
  const cycleNumber = Math.floor((daysSinceEpoch - cyclePosition) / totalSlokasAll); // 0 = first pass through

  // Walk the manifest's cumulative śloka counts to find which chapter
  // cyclePosition lands in, and the 0-based śloka position within it.
  let remaining = cyclePosition;
  let targetChapter = manifest[0];
  let slokaZeroIdx = 0;
  let chapterStartCycleIdx = 0; // cyclePosition value where this chapter's śloka 1 falls

  {
    let cursor = 0;
    for (const entry of manifest) {
      if (remaining < entry.totalSlokas) {
        targetChapter = entry;
        slokaZeroIdx = remaining;
        chapterStartCycleIdx = cursor;
        break;
      }
      remaining -= entry.totalSlokas;
      cursor += entry.totalSlokas;
    }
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

  // ── Progress within the current chapter ──
  const chapterSlokaPosition = slokaZeroIdx + 1; // 1-based "śloka N of chapter"
  const chapterRemaining = targetChapter.totalSlokas - chapterSlokaPosition;
  const isChapterLastDay = chapterRemaining === 0;

  // Index of the next manifest entry (chapter after targetChapter), if any.
  const targetIdx = manifest.findIndex((c) => c.chapter === targetChapter.chapter);
  const nextChapterEntry = manifest[targetIdx + 1] ?? manifest[0]; // wraps to ch.1 if this is the last chapter

  const nextChapterStartsInDays = chapterRemaining + 1; // days from "today" until next chapter's śloka 1
  const nextChapterStartDate = addDaysUTC(dayUTC, nextChapterStartsInDays);

  // ── Progress across the whole cycle ──
  const daysCompletedInCycle = cyclePosition + 1; // including today
  const daysRemainingInCycle = totalSlokasAll - daysCompletedInCycle;
  const isCycleLastDay = daysRemainingInCycle === 0;
  const cycleRestartDate = addDaysUTC(dayUTC, 1); // tomorrow always starts the next cycle's day 1 if today is last day

  const response = NextResponse.json({
    success: true,
    date: new Date(dayUTC).toISOString().slice(0, 10),
    dayIndex: cyclePosition,
    cycleNumber, // 0 = first time through all chapters, 1 = second time, etc.

    chapter: targetChapter.chapter,
    chapterNumber: targetChapter.chapterNumber,
    chapterName: targetChapter.chapterName,
    title: targetChapter.title,
    totalChapters: manifest.length,
    totalSlokasAll,
    sloka,

    progress: {
      // current chapter
      chapterSlokaPosition, // e.g. "śloka 12 of chapter"
      chapterTotalSlokas: targetChapter.totalSlokas,
      chapterRemaining, // slokas left in THIS chapter after today
      isChapterLastDay, // true when today's śloka is the chapter's final one
      nextChapterNumber: isChapterLastDay ? nextChapterEntry.chapterNumber : null,
      nextChapterName: isChapterLastDay ? nextChapterEntry.chapterName : null,
      nextChapterStartDate, // ISO date string — always computed, most useful when isChapterLastDay

      // whole-cycle (all 12 chapters)
      daysCompletedInCycle,
      totalDaysInCycle: totalSlokasAll,
      daysRemainingInCycle,
      isCycleLastDay, // true when this is the very last śloka of the last chapter
      cycleRestartDate, // date when Chapter 1 Śloka 1 begins again
    },
  });

  // Only cache the "today" (no ?date=) response — a specific historical
  // date is stable forever and doesn't need this dynamic max-age, but
  // "today" must expire exactly at the next IST midnight so browsers/CDNs
  // never serve yesterday's or tomorrow's śloka past the boundary, and
  // never refetch mid-day either.
  if (!dateParam) {
    const maxAgeSeconds = Math.floor(msUntilNextISTMidnight(targetDate) / 1000);
    response.headers.set(
      "Cache-Control",
      `public, max-age=${maxAgeSeconds}, s-maxage=${maxAgeSeconds}`
    );
  } else {
    response.headers.set("Cache-Control", "public, max-age=31536000, immutable");
  }

  return response;
}