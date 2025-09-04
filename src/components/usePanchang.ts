// hooks/usePanchang.ts
import { useEffect, useState } from 'react';

interface PanchangData {
  Day?: string;
  Tithi?: string;
  Tithi_Start?: string;
  Tithi_End?: string;
  Nakshatra?: string;
  Karna?: string;
  Yoga?: string;
  Raasi?: string;
  Ayanamsa?: string;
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
    };
  }
}

export function usePanchang() {
  const [panchangData, setPanchangData] = useState<PanchangData>({});
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    function loadScript() {
      return new Promise<void>((resolve, reject) => {
        if (document.querySelector('script[src="/panchang.js"]')) {
          resolve();
          return;
        }
        const script = document.createElement('script');
        script.src = '/panchang.js';
        script.async = true;
        script.onload = () => resolve();
        script.onerror = () => reject('Failed to load Panchang script');
        document.body.appendChild(script);
      });
    }

    loadScript()
      .then(() => {
        if (window.panchang?.calculate) {
          window.panchang.calculate(new Date(), () => {
            const p = window.panchang!;
            const tithiStart = p.Tithi?.start
              ? new Date(p.Tithi.start).toLocaleTimeString('te-IN', {
                  hour: '2-digit',
                  minute: '2-digit',
                  hour12: true,
                })
              : undefined;
            const tithiEnd = p.Tithi?.end
              ? new Date(p.Tithi.end).toLocaleTimeString('te-IN', {
                  hour: '2-digit',
                  minute: '2-digit',
                  hour12: true,
                })
              : undefined;

            setPanchangData({
              Day: p.Day?.name,
              Tithi: p.Tithi?.name,
              Tithi_Start: tithiStart,
              Tithi_End: tithiEnd,
              Nakshatra: p.Nakshatra?.name,
              Karna: p.Karna?.name,
              Yoga: p.Yoga?.name,
              Raasi: p.Raasi?.name,
              Ayanamsa: p.Ayanamsa?.name,
            });
            setLoading(false);
          });
        } else {
          setError('Panchang calculation method not available');
          setLoading(false);
        }
      })
      .catch((err) => {
        setError(err);
        setLoading(false);
      });
  }, []);

  return { panchangData, loading, error };
}
