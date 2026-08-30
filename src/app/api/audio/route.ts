import { NextResponse } from 'next/server';
import fs from 'fs';
import path from 'path';

export async function GET() {
  const audioDir = path.join(process.cwd(), 'public', 'audio');

  try {
    const files = fs
      .readdirSync(audioDir)
      .filter(file => file.toLowerCase().endsWith('.mp3'));

    return NextResponse.json(files);
  } catch (error) {
    return NextResponse.json([], { status: 500 });
  }
}