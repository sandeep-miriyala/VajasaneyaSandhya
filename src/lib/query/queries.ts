// TanStack Query: ఒకే చోట నుంచి data తెచ్చే నియమాలు.
// ఒకే data ని చాలా components అడిగినా ఒక్కసారే తెస్తుంది, cache లో ఉంచుతుంది,
// net లేనప్పుడు చివరిసారి తెచ్చినదే చూపిస్తుంది.
import { queryOptions } from "@tanstack/react-query";

/** ఈ రోజు స్థానిక తేదీ (YYYY-MM-DD). అర్ధరాత్రి దాటగానే key మారి కొత్తది తెస్తుంది. */
export function localDayKey(d = new Date()): string {
  const m = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return `${d.getFullYear()}-${m}-${day}`;
}

export type DailyGeetaResponse = {
  success: boolean;
  date: string;
  chapterNumber: number;
  sloka: { number: number; [k: string]: unknown };
  progress: Record<string, number>;
  error?: string;
};

async function getJson<T>(url: string): Promise<T> {
  const res = await fetch(url);
  if (!res.ok) throw new Error(`HTTP ${res.status}`);
  return (await res.json()) as T;
}

/** నేటి గీతా శ్లోకం (3 components వాడతాయి: font panel, posters, daily poster) */
export const dailyGeetaQuery = () =>
  queryOptions({
    queryKey: ["daily", "geeta", localDayKey()],
    queryFn: async () => {
      const json = await getJson<DailyGeetaResponse>("/api/geeta/daily");
      if (!json.success) throw new Error(json.error || "failed");
      return json;
    },
    staleTime: 6 * 60 * 60 * 1000,
  });

export type LibraryManifest = Record<string, unknown>;

/** గ్రంథాలయం / videos / downloads manifest (3 components వాడతాయి) */
export const libraryManifestQuery = () =>
  queryOptions({
    queryKey: ["library-manifest"],
    queryFn: () => getJson<LibraryManifest>("/library-manifest.json"),
    staleTime: 60 * 60 * 1000,
  });
