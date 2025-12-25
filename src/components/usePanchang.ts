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
  masam?: string;  // ✅ Fixed: Month -> masam
  Sunrise?: string;
  Sunset?: string;
  Paksha?: string;
}

declare global {
  interface Window {
    panchang?: {
      calculate: (date: Date, location?: any, callback?: () => void) => void;
      Day?: { name: string };
      Tithi?: { name: string; start?: Date; end?: Date };
      Paksha?: { name: string };
      Nakshatra?: { name: string };
      Karna?: { name: string };
      Yoga?: { name: string };
      Raasi?: { name: string };
      Ayanamsa?: { name: string };
      Year?: { name: string; isUgadi?: boolean };
      Month?: { name: string };  // ✅ Fixed: Masam -> Month
      Sunrise?: { time: string };
      Sunset?: { time: string };
    };
  }
}

const formatTime = (date?: Date) => {
  if (!date) return "–";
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
    script.src = "/panchang.js";  // ✅ Your public/panchang.js
    script.async = true;
    script.onload = () => resolve();
    script.onerror = () =>
      reject(new Error("Failed to load panchang.js"));

    document.body.appendChild(script);
  });

export function usePanchang(date: Date = new Date(), location = { lat: 17.385, lng: 78.487, elev: 505 }) {
  const [panchangData, setPanchangData] = useState<PanchangData>({});
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchPanchang = useCallback((targetDate: Date) => {
    return new Promise<PanchangData>((resolve, reject) => {
      if (typeof window === "undefined" || !window.panchang?.calculate) {
        reject(new Error("PanchangJS not loaded"));
        return;
      }

      setLoading(true);
      setError(null);

      // ✅ Fixed: Pass location (Hyderabad defaults)
      window.panchang.calculate(targetDate, location, () => {
        try {
          const p = window.panchang!;
          const data: PanchangData = {
            Day: p.Day?.name || "–",
            Tithi: p.Tithi?.name || "–",
            Tithi_Start: formatTime(p.Tithi?.start),
            Tithi_End: formatTime(p.Tithi?.end),
            Nakshatra: p.Nakshatra?.name || "–",
            Karna: p.Karna?.name || "–",
            Yoga: p.Yoga?.name || "–",
            Raasi: p.Raasi?.name || "–",
            Ayanamsa: p.Ayanamsa?.name || "–",
            Year: p.Year?.name || "–",
            IsUgadi: p.Year?.isUgadi || false,
            masam: p.Month?.name || p.Masam?.name || "–",  // ✅ Both supported
            Sunrise: formatTime(p.Sunrise?.time ? new Date(p.Sunrise.time) : undefined),
            Sunset: formatTime(p.Sunset?.time ? new Date(p.Sunset.time) : undefined),
            Paksha: p.Paksha?.name || "–",
          };
          
          setPanchangData(data);
          setLoading(false);
          resolve(data);
        } catch (err) {
          const errorMsg = err instanceof Error ? err.message : "Panchang parse error";
          setError(errorMsg);
          setLoading(false);
          reject(new Error(errorMsg));
        }
      });
    });
  }, [location]);

  useEffect(() => {
    let isMounted = true;

    async function init() {
      try {
        await loadPanchangScript();
        await fetchPanchang(date);
      } catch (err) {
        if (!isMounted) return;
        setError(
          err instanceof Error ? err.message : "పంచాంగం లోడ్ అవ్వలేదు"
        );
        setLoading(false);
      }
    }

    init();

    return () => {
      isMounted = false;
    };
  }, [date, fetchPanchang]);

  return { 
    panchangData, 
    loading, 
    error, 
    refetch: () => fetchPanchang(date),
    location 
  };
}
