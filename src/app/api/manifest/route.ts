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
      // holds loose PWA/branding files directly inside it — favicon,
      // logo variants, icon-192x192.png, etc. — which shouldn't be
      // bundled into the digital library ZIP). But real downloadable
      // content lives NESTED inside icons/ as its own subfolders
      // (confirmed via screenshot: icons/Calendar, icons/Steps,
      // icons/Wallpapers all exist) — excluding 'icons' entirely was
      // silently dropping ALL of them from every "download all" ZIP.
      //
      // Was previously hardcoded to only check icons/Calendar — now
      // scans icons/ for EVERY subfolder it contains and includes each
      // one generically. This means Steps, Wallpapers, and any future
      // subfolder added later are automatically picked up without
      // needing another code change here.
      const iconsDir = path.join(publicDir, 'icons');
      if (fs.existsSync(iconsDir) && fs.statSync(iconsDir).isDirectory()) {
        const iconsItems = fs.readdirSync(iconsDir);

        iconsItems.forEach((subItem) => {
          const subItemPath = path.join(iconsDir, subItem);
          try {
            const subStat = fs.statSync(subItemPath);
            // Only real SUBFOLDERS of icons/ are included — the loose
            // files sitting directly inside icons/ (favicon.ico,
            // logo.png, icon-192x192.png, etc.) are intentionally left
            // out, since those are branding/PWA assets, not content
            // meant for a person to download.
            if (subStat.isDirectory() && !subItem.startsWith('.')) {
              const subFiles = fs.readdirSync(subItemPath).filter((f) => {
                const filePath = path.join(subItemPath, f);
                return !f.startsWith('.') && fs.existsSync(filePath) && fs.statSync(filePath).isFile();
              });
              if (subFiles.length > 0) {
                // Key includes the real relative path (e.g.
                // "icons/Calendar") so the consumer can build the
                // correct URL without hardcoding where each subfolder
                // actually lives.
                manifest[`icons/${subItem}`] = subFiles;
              }
            }
          } catch (e) {
            console.error(`Error reading icons subfolder ${subItemPath}:`, e);
          }
        });
      }
    }

    return NextResponse.json(manifest);
  } catch (error) {
    console.error('Failed to generate manifest:', error);
    return NextResponse.json({}, { status: 500 });
  }
}