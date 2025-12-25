// hooks/usePanchang.ts
import { useEffect, useState, useCallback } from "react";

export interface PanchangData {
  Day?: string;
  Tithi?: string;
  Tithi_Start?: string;
  Tithi_End?: string;
  Nakshatra?: string;
  Karna?: string;
  Yoga?: string;
  Raasi?: string;
  Ayanamsa?: string;
  Year?: string;
  IsUgadi?: boolean;
  masam?: string;
}

declare global {
  interface Window {
    panchang?: {
      calculate: (date: Date, callback: () => void) => void;
      Day?: { name: string };
      Tithi?: { name: string; start?: Date; end?: Date };
      Nakshatra?: { name: string };
      Karna?: { name: string };
      Yoga?: { name: string };
      Raasi?: { name: string };
      Ayanamsa?: { name: string };
      Year?: { name: string; isUgadi?: boolean };
      Masam?: { name: string };
    };
  }
}

const formatTime = (date?: Date) => {
  if (!date) return undefined;
  return new Date(date).toLocaleTimeString("te-IN", {
    hour: "2-digit",
    minute: "2-digit",
    hour12: true,
  });
};

const loadPanchangScript = (): Promise<void> =>
  new Promise((resolve, reject) => {
    if (typeof window === "undefined") return resolve();

    if (document.querySelector('script[src="/panchang.js"]')) {
      resolve();
      return;
    }

    const script = document.createElement("script");
    script.src = "/panchang.js";
    script.async = true;
    script.onload = () => resolve();
    script.onerror = () =>
      reject(new Error("Failed to load panchang.js"));

    document.body.appendChild(script);
  });

export function usePanchang(date: Date = new Date()) {
  const [panchangData, setPanchangData] = useState<PanchangData>({});
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchPanchang = useCallback(async (targetDate: Date) => {
    if (typeof window === "undefined" || !window.panchang?.calculate) return;

    setLoading(true);
    setError(null);

    window.panchang.calculate(targetDate, () => {
      const p = window.panchang!;
      setPanchangData({
        Day: p.Day?.name,
        Tithi: p.Tithi?.name,
        Tithi_Start: formatTime(p.Tithi?.start),
        Tithi_End: formatTime(p.Tithi?.end),
        Nakshatra: p.Nakshatra?.name,
        Karna: p.Karna?.name,
        Yoga: p.Yoga?.name,
        Raasi: p.Raasi?.name,
        Ayanamsa: p.Ayanamsa?.name,
        Year: p.Year?.name,
        IsUgadi: p.Year?.isUgadi,
        masam: (p as any).Masam?.name,
      });
      setLoading(false);
    });
  }, []);

  useEffect(() => {
    let isMounted = true;

    async function init() {
      try {
        await loadPanchangScript();
        fetchPanchang(date);
      } catch (err) {
        if (!isMounted) return;
        setError(
          err instanceof Error ? err.message : "Unknown Panchang error"
        );
        setLoading(false);
      }
    }

    init();

    return () => {
      isMounted = false;
    };
  }, [date, fetchPanchang]);

  return { panchangData, loading, error, refetch: () => fetchPanchang(date) };
}
