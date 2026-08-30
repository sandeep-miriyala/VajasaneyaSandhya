// wallpaperCache.ts
//
// Simple IndexedDB cache for the wallpaper list, so the app doesn't
// hit /api/wallpapers on every single page visit. Uses the native
// browser IndexedDB API directly -- no external library needed, same
// "simple, works everywhere" approach already used for the poster
// generator (plain Canvas API) earlier in this project.
//
// Cache TTL is 6 hours -- long enough to meaningfully cut down repeat
// server calls within a session/day, short enough that newly added
// wallpapers still show up reasonably soon without a manual cache-clear.

const DB_NAME = "vsv_wallpapers_cache";
const STORE_NAME = "cache";
const CACHE_KEY = "imageList";
const TTL_MS = 6 * 60 * 60 * 1000; // 6 hours

interface CachedData {
  images: string[];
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

/** Returns the cached image list if it exists and is still fresh
    (within TTL_MS), otherwise null -- meaning the caller should fetch
    from the server and call setCachedWallpapers() afterward. */
export async function getCachedWallpapers(): Promise<string[] | null> {
  try {
    const db = await openDb();
    const data = await new Promise<CachedData | undefined>((resolve, reject) => {
      const tx = db.transaction(STORE_NAME, "readonly");
      const req = tx.objectStore(STORE_NAME).get(CACHE_KEY);
      req.onsuccess = () => resolve(req.result);
      req.onerror = () => reject(req.error);
    });

    if (!data) return null;
    const age = Date.now() - data.timestamp;
    if (age > TTL_MS) return null;

    return data.images;
  } catch {
    return null;
  }
}

export async function setCachedWallpapers(images: string[]): Promise<void> {
  try {
    const db = await openDb();
    await new Promise<void>((resolve, reject) => {
      const tx = db.transaction(STORE_NAME, "readwrite");
      tx.objectStore(STORE_NAME).put({ images, timestamp: Date.now() }, CACHE_KEY);
      tx.oncomplete = () => resolve();
      tx.onerror = () => reject(tx.error);
    });
  } catch {
    // If caching fails, the app still works -- it just fetches from
    // the server again next time. Not a critical failure.
  }
}