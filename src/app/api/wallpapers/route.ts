import { NextResponse } from 'next/server';
import fs from 'fs';
import path from 'path';

export async function GET() {
  const dir = path.join(
    process.cwd(),
    'public',
    'icons',
    'Wallpapers'
  );

  try {
    const files = fs.readdirSync(dir)
      .filter((file) => /\.(jpg|jpeg|png|webp)$/i.test(file))
      .map((file) => `/icons/Wallpapers/${file}`);

    return NextResponse.json(files);
  } catch {
    return NextResponse.json([]);
  }
}
