// libraryCache.ts
//
// Combines bookCache.ts + videoCache.ts + wallpaperCache.ts into ONE
// file. Same functions, same 2-day TTL, same behavior as before --
// just one shared IndexedDB database ("vsv_library_cache") with a
// single object store, using three distinct keys instead of three
// separate databases.

const DB_NAME = "vsv_library_cache";
const STORE_NAME = "cache";
const TTL_MS = 8 * 60 * 60 * 1000; // 8 hours -- changed from 2 days per explicit request

const KEYS = {
  books: "bookList",
  videos: "videoList",
  wallpapers: "wallpaperList",
} as const;

export interface VideoItem {
  file: string;
  label: string;
}

interface CachedEntry<T> {
  data: T;
  timestamp: number;
}

function openDb(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    const request = indexedDB.open(DB_NAME, 1);
    request.onupgradeneeded = () => {
      const db = request.result;
      if (!db.objectStoreNames.contains(STORE_NAME)) {
        db.createObjectStore(STORE_NAME);
      }
    };
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error);
  });
}

async function getCached<T>(key: string): Promise<T | null> {
  try {
    const db = await openDb();
    const entry = await new Promise<CachedEntry<T> | undefined>((resolve, reject) => {
      const tx = db.transaction(STORE_NAME, "readonly");
      const req = tx.objectStore(STORE_NAME).get(key);
      req.onsuccess = () => resolve(req.result);
      req.onerror = () => reject(req.error);
    });

    if (!entry) return null;
    if (Date.now() - entry.timestamp > TTL_MS) return null;

    return entry.data;
  } catch {
    return null;
  }
}

async function setCached<T>(key: string, data: T): Promise<void> {
  try {
    const db = await openDb();
    await new Promise<void>((resolve, reject) => {
      const tx = db.transaction(STORE_NAME, "readwrite");
      tx.objectStore(STORE_NAME).put({ data, timestamp: Date.now() }, key);
      tx.oncomplete = () => resolve();
      tx.onerror = () => reject(tx.error);
    });
  } catch {
    // Non-critical -- falls back to fetching from the server next time.
  }
}

// ---- Books ----
export function getCachedBooks(): Promise<string[] | null> {
  return getCached<string[]>(KEYS.books);
}
export function setCachedBooks(books: string[]): Promise<void> {
  return setCached(KEYS.books, books);
}

// ---- Videos ----
export function getCachedVideos(): Promise<VideoItem[] | null> {
  return getCached<VideoItem[]>(KEYS.videos);
}
export function setCachedVideos(videos: VideoItem[]): Promise<void> {
  return setCached(KEYS.videos, videos);
}

// ---- Wallpapers ----
export function getCachedWallpapers(): Promise<string[] | null> {
  return getCached<string[]>(KEYS.wallpapers);
}
export function setCachedWallpapers(images: string[]): Promise<void> {
  return setCached(KEYS.wallpapers, images);
}