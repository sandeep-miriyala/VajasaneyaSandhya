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
    }

    return NextResponse.json(manifest);
  } catch (error) {
    console.error('Failed to generate manifest:', error);
    return NextResponse.json({}, { status: 500 });
  }
}