'use client';

import { useState, useEffect, useMemo } from "react";
import Calendar from "react-calendar";
import "react-calendar/dist/Calendar.css";
import {
  FiSunrise,
  FiSun,
  FiSunset,
  FiCheckCircle,
  FiTrash2,
  FiSave,
} from "react-icons/fi";

// Declare panchang on global window
declare global {
  interface Window {
    panchang?: {
      calculate: (date: Date, callback: () => void) => void;
      Day?: { name: string };
      Tithi?: { name: string };
      Nakshatra?: { name: string };
      Karna?: { name: string };
      Yoga?: { name: string };
      Raasi?: { name: string };
      Ayanamsa?: { name: string };
    };
  }
}

const STORAGE_KEY = "sandyam_practice_sessions";

const SESSIONS = [
  { label: "🌅 ఉదయం", icon: <FiSunrise className="inline mr-1 text-yellow-500" /> },
  { label: "☀️ మధ్యాహ్నం", icon: <FiSun className="inline mr-1 text-yellow-600" /> },
  { label: "🌇 సాయంత్రం", icon: <FiSunset className="inline mr-1 text-orange-500" /> },
];

const cleanLabelKey = (label: string) => label.replace(/[\uD800-\uDBFF][\uDC00-\uDFFF]/g, "").trim();

interface PanchangData {
  Day?: string;
  Tithi?: string;
  Nakshatra?: string;
  Karna?: string;
  Yoga?: string;
  Raasi?: string;
  Ayanamsa?: string;
}

export default function PracticeTracker() {
  // Panchang state for selected date
  const [panchangData, setPanchangData] = useState<PanchangData>({});
  const [panchangLoaded, setPanchangLoaded] = useState(false);

  // Tracker session state
  const [sessions, setSessions] = useState<Record<string, Record<string, number>>>({});
  const [selectedDate, setSelectedDate] = useState(new Date());
  const [inputs, setInputs] = useState<Record<string, string>>({});
  const [toast, setToast] = useState<string | null>(null);
  const [alertMsg, setAlertMsg] = useState<string | null>(null);
  const [showAlert, setShowAlert] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);
  const [isSaving, setIsSaving] = useState(false);

  // Panchang loader script on mount
  useEffect(() => {
    if (!document.querySelector('script[src="/panchang.js"]')) {
      const script = document.createElement('script');
      script.src = '/panchang.js';
      script.async = true;
      script.onload = () => setPanchangLoaded(true);
      script.onerror = () => setPanchangLoaded(false);
      document.body.appendChild(script);
    } else {
      setPanchangLoaded(true);
    }
  }, []);

  // Re-calculate Panchangam on selectedDate or loader
  useEffect(() => {
    if (
      typeof window !== "undefined" &&
      window.panchang?.calculate
    ) {
      window.panchang.calculate(selectedDate, () => {
        const panchang = window.panchang!;
        setPanchangData({
          Day: panchang.Day?.name,
          Tithi: panchang.Tithi?.name,
          Nakshatra: panchang.Nakshatra?.name,
          Karna: panchang.Karna?.name,
          Yoga: panchang.Yoga?.name,
          Raasi: panchang.Raasi?.name,
          Ayanamsa: panchang.Ayanamsa?.name,
        });
      });
    }
  }, [selectedDate, panchangLoaded]);

  // Tracker logic unchanged
  useEffect(() => {
    const stored = localStorage.getItem(STORAGE_KEY);
    if (stored) setSessions(JSON.parse(stored));
  }, []);

  const dateKey = useMemo(() => selectedDate.toISOString().slice(0, 10), [selectedDate]);

  useEffect(() => {
    if (sessions[dateKey]) {
      const newInputs: Record<string, string> = {};
      SESSIONS.forEach(({ label }) => {
        const key = cleanLabelKey(label);
        newInputs[key] = sessions[dateKey][key]?.toString() ?? "";
      });
      setInputs(newInputs);
    } else setInputs({});
  }, [dateKey, sessions]);

  const totalDay = (day: string) =>
    sessions[day] ? Object.values(sessions[day]).reduce((a, b) => a + b, 0) : 0;
  const totalMonth = (month: string) =>
    Object.entries(sessions)
      .filter(([date]) => date.startsWith(month))
      .reduce((sum, [, sess]) => sum + Object.values(sess).reduce((a, b) => a + b, 0), 0);
  const totalYear = (year: string) =>
    Object.entries(sessions)
      .filter(([date]) => date.startsWith(year))
      .reduce((sum, [, sess]) => sum + Object.values(sess).reduce((a, b) => a + b, 0), 0);

  const calculateStreak = () => {
    let count = 0;
    let day = new Date();
    while (true) {
      const key = day.toISOString().slice(0, 10);
      const data = sessions[key];
      if (
        data &&
        SESSIONS.every(({ label }) => data[cleanLabelKey(label)] > 0)
      ) {
        count++;
        day = new Date(day.setDate(day.getDate() - 1));
      } else break;
    }
    return count;
  };

  const dayTotal = totalDay(dateKey);
  const monthTotal = totalMonth(dateKey.slice(0, 7));
  const yearTotal = totalYear(dateKey.slice(0, 4));
  const streak = calculateStreak();

  const disableBefore2025Aug = ({ date, view }: { date: Date; view: string }) =>
    view === "month" && date < new Date("2025-08-01");

  const tileContent = ({ date, view }: { date: Date; view: string }) => {
    if (view !== "month") return null;
    const key = date.toISOString().slice(0, 10);
    const dayData = sessions[key] ?? {};
    const total = Object.values(dayData).reduce((a, b) => a + b, 0);
    if (total === 0) return null;
    return (
      <div className="text-xs mt-1 flex flex-col items-center select-none" aria-label="జపాల మొత్తం మరియు సెషన్లు">
        <span className="text-green-700 font-semibold">{total} జపాలు</span>
        <div className="flex gap-1" aria-hidden="true">
          {SESSIONS.map(({ label }) => {
            const k = cleanLabelKey(label);
            return (
              <span key={k} title={`${label.trim()}: ${dayData[k] ?? 0} జపాలు`} className="text-[0.6rem] opacity-80">
                {dayData[k] > 0 ? "🕉️" : "⚪"}
              </span>
            );
          })}
        </div>
      </div>
    );
  };

  const tileClassName = ({ date, view }: { date: Date; view: string }) => {
    if (view !== "month") return "";
    const key = date.toISOString().slice(0, 10);
    const data = sessions[key];
    if (!data) return "bg-gray-100 rounded transition-colors";
    const total = Object.values(data).reduce((a, b) => a + b, 0);
    if (total === 0) return "bg-gray-100 rounded transition-colors";
    if (total < SESSIONS.length) return "bg-yellow-200 rounded transition-colors";
    return "bg-green-300 rounded transition-colors font-semibold";
  };

  const isSaveDisabled = useMemo(() => {
    if (!sessions[dateKey]) {
      return Object.values(inputs).every((val) => val === "");
    }
    return SESSIONS.every(({ label }) => {
      const key = cleanLabelKey(label);
      const savedVal = sessions[dateKey][key]?.toString() ?? "";
      return savedVal === inputs[key];
    });
  }, [inputs, sessions, dateKey]);

  const handleSave = () => {
    if (Object.values(inputs).some((val) => val !== "" && !/^\d+$/.test(val))) {
      setAlertMsg("దయచేసి సరైన సంఖ్యలను మాత్రమే నమోదు చేయండి");
      setShowAlert(true);
      return;
    }
    setIsSaving(true);
    const updated = { ...sessions };
    if (!updated[dateKey]) updated[dateKey] = {};
    Object.entries(inputs).forEach(([key, val]) => {
      updated[dateKey][key] = val === "" ? 0 : Number(val);
    });
    setSessions(updated);
    localStorage.setItem(STORAGE_KEY, JSON.stringify(updated));
    setToast("డేటా విజయవంతంగా సేవ్ చేయబడింది");
    setTimeout(() => setToast(null), 3000);
    setIsSaving(false);
  };

  // For header display
  const formattedSelectedDate = selectedDate.toLocaleDateString('te-IN', {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
    weekday: 'long',
  });

  const panchangItems: Array<[string, string | undefined]> = [
    ['రోజు (Day)', panchangData.Day],
    ['తి (Tithi)', panchangData.Tithi],
    ['నక్షత్రం (Nakshatra)', panchangData.Nakshatra],
    ['కర్ణ (Karna)', panchangData.Karna],
    ['యోగం (Yoga)', panchangData.Yoga],
    ['రాశి (Raasi)', panchangData.Raasi],
    ['అయానంస (Ayanamsa)', panchangData.Ayanamsa],
  ];

  return (
    <>
      <div className="max-w-md mx-auto bg-yellow-50 p-6 rounded-lg shadow space-y-6 font-sans text-[#4a2c00]">

        {/* Panchangam header */}
        <div className="mb-4 pb-2 border-b border-yellow-300">
          <div className="font-bold text-yellow-800 text-base mb-2">
            {`${formattedSelectedDate} పంచాంగము`}
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-4 gap-y-1 text-sm">
            {panchangItems.map(([label, value]) => (
              <div key={label} className="flex gap-1 whitespace-nowrap">
                <span className="font-semibold">{label}:</span>
                <span>{value ?? '-'}</span>
              </div>
            ))}
          </div>
        </div>

        <h1 className="text-3xl font-extrabold flex items-center justify-center gap-2 text-center">
          <FiCheckCircle className="text-green-600" />
          అనుష్ఠానం ట్రాకర్
        </h1>

        {toast && (
          <div
            role="alert"
            aria-live="assertive"
            className="fixed top-4 left-1/2 transform -translate-x-1/2 bg-green-700 text-white py-2 px-6 rounded shadow-lg z-50 animate-fadeInOut"
          >
            {toast}
          </div>
        )}

        <div className="text-center text-lg font-semibold">
          ఎంపిక చేసిన తేదీ:{" "}
          {selectedDate.toLocaleDateString("te-IN", {
            year: "numeric",
            month: "long",
            day: "numeric",
          })}
        </div>

        <div className="bg-yellow-200 rounded p-4 shadow mb-4 text-center space-y-1 text-sm sm:text-base">
          <p>ఈ రోజు: <b>{dayTotal}</b> జపాలు</p>
          <p>ఈ నెల: <b>{monthTotal}</b> జపాలు</p>
          <p>ఈ సంవత్సరం: <b>{yearTotal}</b> జపాలు</p>
          <p>స్ట్రీక్స్: <b>{streak}</b> రోజులు</p>
        </div>

        <div className="overflow-x-auto mb-6 -mx-6 px-6 rounded-lg shadow ring-1 ring-yellow-300">
          <Calendar
            value={selectedDate}
            onChange={value => {
              if (value instanceof Date) setSelectedDate(value);
              else if (Array.isArray(value) && value[0] instanceof Date) setSelectedDate(value[0]);
            }}
            tileDisabled={disableBefore2025Aug}
            tileContent={tileContent}
            tileClassName={tileClassName}
            locale="te-IN"
            className="rounded-lg"
          />
        </div>

        <p className="text-center mt-4 mb-6">
          ఎంపిక చేసిన తేదీకి జపాల సంఖ్య నమోదు చేసి సేవ్ క్లిక్ చేయండి.
        </p>

        <div className="space-y-3">
          {SESSIONS.map(({ label, icon }) => {
            const key = cleanLabelKey(label);
            return (
              <div key={key} className="flex flex-col sm:flex-row justify-between items-center gap-2 bg-yellow-100 p-3 rounded">
                <label htmlFor={key} className="flex items-center gap-3 text-base font-semibold cursor-pointer">
                  {icon}
                  <span>{label.split(" ")[0]}</span>
                  <span className="text-sm text-gray-600">{key}</span>
                </label>
                <input
                  id={key}
                  type="number"
                  min={0}
                  step={1}
                  placeholder="0"
                  value={inputs[key] ?? ""}
                  onChange={e => {
                    const val = e.target.value;
                    if (/^\d*$/.test(val)) setInputs((prev) => ({ ...prev, [key]: val }));
                  }}
                  className="w-full sm:w-24 p-2 rounded border border-gray-400 text-center text-lg focus:outline-yellow-400 focus:ring-2 focus:ring-yellow-400 transition"
                  aria-label={`${key} యొక్క జపాల సంఖ్య`}
                />
              </div>
            );
          })}
        </div>

        <div className="flex flex-col sm:flex-row gap-4 mt-8">
          <button
            onClick={handleSave}
            disabled={isSaveDisabled || isSaving}
            className={`flex-1 bg-green-700 text-white p-3 rounded text-lg font-semibold flex justify-center items-center gap-2 hover:bg-green-800 transition disabled:bg-green-300 disabled:cursor-not-allowed`}
            aria-label="డేటా సేవ్ చేయి"
          >
            <FiSave />
            {isSaving ? "సేవ్ అవుతోంది..." : "సేవ్ చేయి"}
          </button>

          <button
            onClick={() => setShowConfirm(true)}
            className="flex-1 bg-red-600 text-white p-3 rounded text-lg font-semibold flex justify-center items-center gap-2 hover:bg-red-700 transition"
            aria-label="డేటాను డిలీట్ చేయి"
          >
            <FiTrash2 /> డిలీట్
          </button>
        </div>

        {/* Alert Modal */}
        {showAlert && (
          <div
            role="alertdialog"
            aria-modal="true"
            className="fixed inset-0 bg-black bg-opacity-70 flex flex-col justify-center items-center z-50"
          >
            <div className="bg-yellow-50 p-6 rounded shadow max-w-xs text-center">
              <p>{alertMsg}</p>
              <button
                onClick={() => setShowAlert(false)}
                className="mt-4 bg-green-700 text-white py-2 px-4 rounded w-full"
                autoFocus
              >
                బాగుంది
              </button>
            </div>
          </div>
        )}

        {/* Confirm Delete Modal */}
        {showConfirm && (
          <div
            role="dialog"
            aria-modal="true"
            className="fixed inset-0 bg-black bg-opacity-70 flex flex-col justify-center items-center z-50"
          >
            <div className="bg-yellow-50 p-6 rounded shadow max-w-xs text-center">
              <h3 className="text-xl font-semibold mb-4">నిశ్చితార్థం</h3>
              <p>మీరు డేటాను తొలగించడానికి నిజంగా సంతోషిస్తారా? ఈ చర్య తిరిగి తీసుకోవచ్చు.</p>
              <div className="mt-6 flex justify-around">
                <button
                  onClick={() => setShowConfirm(false)}
                  className="px-4 py-2 rounded bg-gray-300 hover:bg-gray-400"
                >
                  రద్దు
                </button>
                <button
                  onClick={() => {
                    localStorage.removeItem(STORAGE_KEY);
                    setSessions({});
                    setShowConfirm(false);
                    setToast("డేటా తొలగించబడింది");
                    setTimeout(() => setToast(null), 3000);
                  }}
                  className="px-4 py-2 rounded bg-red-600 text-white hover:bg-red-700"
                >
                  నిర్ధారించు
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
      {/* Toast animation */}
      <style jsx>{`
        @keyframes fadeInOut {
          0%,
          100% {
            opacity: 0;
          }
          10%,
          90% {
            opacity: 1;
          }
        }
        .animate-fadeInOut {
          animation: fadeInOut 3s ease forwards;
        }
      `}</style>
    </>
  );
}
