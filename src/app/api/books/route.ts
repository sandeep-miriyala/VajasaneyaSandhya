import { NextResponse } from 'next/server';
import fs from 'fs';
import path from 'path';

export async function GET() {
  const booksDir = path.join(process.cwd(), 'public', 'books');

  try {
    const files = fs
      .readdirSync(booksDir)
      .filter(file => file.toLowerCase().endsWith('.pdf'));

    return NextResponse.json(files);
  } catch (error) {
    return NextResponse.json([], { status: 500 });
  }
}
