import { NextResponse } from 'next/server';
import fs from 'fs';
import path from 'path';

function getFilesFromDir(dirPath: string, allowedExtensions: RegExp): string[] {
  const fullPath = path.join(process.cwd(), 'public', dirPath);
  try {
    if (!fs.existsSync(fullPath)) return [];
    return fs
      .readdirSync(fullPath)
      .filter((file) => allowedExtensions.test(file));
  } catch (error) {
    console.error(`Error reading directory ${dirPath}:`, error);
    return [];
  }
}

export async function GET() {
  try {
    const library = {
      books: getFilesFromDir('books', /\.pdf$/i),
      audio: getFilesFromDir('audio', /\.(mp3|wav|m4a|ogg)$/i),
      videos: getFilesFromDir('video', /\.(mp4|webm|mkv)$/i),
      // Set to empty arrays if these folders do not exist in /public
      wallpapers: getFilesFromDir('wallpapers', /\.(jpg|jpeg|png|webp)$/i),
      posters: getFilesFromDir('posters', /\.(jpg|jpeg|png|webp)$/i),
    };

    return NextResponse.json(library);
  } catch (error) {
    return NextResponse.json(
      { books: [], audio: [], videos: [], wallpapers: [], posters: [] },
      { status: 500 }
    );
  }
}