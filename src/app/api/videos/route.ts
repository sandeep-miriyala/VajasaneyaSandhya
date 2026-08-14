import fs from 'fs';
import path from 'path';
import { NextResponse } from 'next/server';

const VIDEO_EXTENSIONS = ['.mp4', '.webm', '.mov', '.m4v'];

function toLabel(filename: string) {
  return filename
    .replace(/\.[^/.]+$/, '')
    .replace(/[-_]+/g, ' ')
    .replace(/\b\w/g, (c) => c.toUpperCase());
}

export async function GET() {
  const dir = path.join(process.cwd(), 'public', 'video');

  if (!fs.existsSync(dir)) {
    return NextResponse.json([]);
  }

  const files = fs
    .readdirSync(dir)
    .filter((f) => VIDEO_EXTENSIONS.includes(path.extname(f).toLowerCase()))
    .sort((a, b) => a.localeCompare(b, undefined, { numeric: true }))
    .map((file) => ({ file, label: toLabel(file) }));

  return NextResponse.json(files);
}