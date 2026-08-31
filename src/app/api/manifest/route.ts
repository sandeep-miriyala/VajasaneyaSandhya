import { NextResponse } from 'next/server';
import fs from 'fs';
import path from 'path';

export const dynamic = 'force-dynamic';

export async function GET() {
  const publicDir = path.join(process.cwd(), 'public');
  const manifest: Record<string, string[]> = {};

  try {
    if (fs.existsSync(publicDir)) {
      const items = fs.readdirSync(publicDir);

      items.forEach((item) => {
        const itemPath = path.join(publicDir, item);
        
        try {
          const stat = fs.statSync(itemPath);

          // కేవలం audio, books, video వంటి ముఖ్యమైన డిజిటల్ లైబ్రరీ ఫోల్డర్‌లను మాత్రమే స్కాన్ చేస్తుంది
          if (
            stat.isDirectory() &&
            !item.startsWith('.') &&
            !['e2e', 'Fonts', 'LLM', 'icons'].includes(item)
          ) {
            const files = fs.readdirSync(itemPath).filter((f) => {
              const filePath = path.join(itemPath, f);
              return (
                !f.startsWith('.') &&
                fs.existsSync(filePath) &&
                fs.statSync(filePath).isFile()
              );
            });

            if (files.length > 0) {
              manifest[item] = files;
            }
          }
        } catch (e) {
          console.error(`Error reading path ${itemPath}:`, e);
        }
      });

      // FIXED — the top-level 'icons' folder is excluded above (it also
      // holds PWA app icons like icon-192x192.png, which shouldn't be
      // bundled into the digital library ZIP). But the calendar poster
      // images (used by TabsSection's CALENDAR_IMAGES, served from
      // /icons/Calendar/*.png) live NESTED inside that same folder —
      // excluding 'icons' entirely was silently dropping them from
      // every "download all" ZIP, even though the person explicitly
      // asked for "calendar image" to be included. Scanning this one
      // specific subfolder separately, under its own manifest key, so
      // it's reachable without re-including the rest of icons/.
      const calendarDir = path.join(publicDir, 'icons', 'Calendar');
      if (fs.existsSync(calendarDir) && fs.statSync(calendarDir).isDirectory()) {
        const calendarFiles = fs.readdirSync(calendarDir).filter((f) => {
          const filePath = path.join(calendarDir, f);
          return !f.startsWith('.') && fs.existsSync(filePath) && fs.statSync(filePath).isFile();
        });
        if (calendarFiles.length > 0) {
          // Key includes the real relative path (not just "Calendar")
          // so the consumer can build the correct URL without needing
          // to hardcode where this particular folder actually lives.
          manifest['icons/Calendar'] = calendarFiles;
        }
      }
    }

    return NextResponse.json(manifest);
  } catch (error) {
    console.error('Failed to generate manifest:', error);
    return NextResponse.json({}, { status: 500 });
  }
}