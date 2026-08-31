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
        const stat = fs.statSync(itemPath);

        if (
          stat.isDirectory() &&
          !item.startsWith('.') &&
          !['e2e', 'Fonts', 'LLM', 'icons'].includes(item)
        ) {
          const files = fs
            .readdirSync(itemPath)
            .filter(
              (f) =>
                !f.startsWith('.') &&
                fs.existsSync(path.join(itemPath, f)) &&
                fs.statSync(path.join(itemPath, f)).isFile()
            );

          manifest[item] = files;
        }
      });
    }
    return NextResponse.json(manifest);
  } catch (error) {
    console.error('Failed to generate manifest:', error);
    return NextResponse.json({}, { status: 500 });
  }
}