// hooks/usePanchang.ts
import { useEffect, useState } from "react";

/* ---------------- Types ---------------- */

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
    };
  }
}

/* ---------------- Helpers ---------------- */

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

/* ---------------- Hook ---------------- */

export function usePanchang() {
  const [panchangData, setPanchangData] = useState<PanchangData>({});
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let isMounted = true;

    async function init() {
      try {
        await loadPanchangScript();

        if (!window.panchang?.calculate) {
          throw new Error("Panchang calculate() not available");
        }

        window.panchang.calculate(new Date(), () => {
          if (!isMounted) return;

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
          });

          setLoading(false);
        });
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
  }, []);

  return { panchangData, loading, error };
}
