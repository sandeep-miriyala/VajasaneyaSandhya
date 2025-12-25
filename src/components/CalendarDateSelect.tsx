"use client";

import React, { useEffect, useState } from "react";

interface CalendarDateSelectProps {
  value?: string;
  onChange: (date: string) => void;
  disabled?: boolean;
}

export default function CalendarDateSelect({
  value,
  onChange,
  disabled = false,
}: CalendarDateSelectProps) {
  const today = new Date();
  const todayStr = today.toISOString().split("T")[0];

  /* ---------------- Date Limits ---------------- */
  const minDate = new Date(today.getFullYear(), today.getMonth() - 3, 1);
  const minDateStr = minDate.toISOString().split("T")[0];
  const maxFutureDate = "2027-03-31";

  /* ---------------- Local temp date ---------------- */
  const [tempDate, setTempDate] = useState<string | undefined>(value);

  useEffect(() => {
    setTempDate(value);
  }, [value]);

  /* ---------------- Mobile Detect ---------------- */
  const [isMobile, setIsMobile] = useState<boolean | null>(null);

  useEffect(() => {
    const check = () => setIsMobile(window.innerWidth < 640);
    check();
    window.addEventListener("resize", check);
    return () => window.removeEventListener("resize", check);
  }, []);

  if (isMobile === null) return null; // hydration-safe

  /* ---------------- Confirm handler ---------------- */
  const confirmDate = () => {
    if (!tempDate || tempDate === value) return;
    onChange(tempDate);
  };

  /* ---------------- Helpers ---------------- */
  const shiftDate = (days: number) => {
    if (!tempDate) return;
    const d = new Date(tempDate);
    d.setDate(d.getDate() + days);
    const newStr = d.toISOString().split("T")[0];
    if (newStr >= minDateStr && newStr <= maxFutureDate) {
      setTempDate(newStr);
    }
  };

  /* ---------------- Keyboard (Desktop) ---------------- */
  useEffect(() => {
    if (isMobile || disabled) return;

    const handler = (e: KeyboardEvent) => {
      if (e.key === "ArrowLeft") shiftDate(-1);
      if (e.key === "ArrowRight") shiftDate(1);
      if (e.key.toLowerCase() === "t") setTempDate(todayStr);
      if (e.key === "Enter") confirmDate();
    };

    window.addEventListener("keydown", handler);
    return () => window.removeEventListener("keydown", handler);
  }, [tempDate, isMobile, disabled]);

  /* ---------------- Lunar Badge (UI only) ---------------- */
  const getLunarBadge = () => {
    if (!tempDate) return null;
    const d = new Date(tempDate).getDate();
    if (d === 15) return "🌕 పౌర్ణమి";
    if (d === 30 || d === 1) return "🌑 అమావాస్య";
    return null;
  };

  const lunarBadge = getLunarBadge();

  return (
    <div className="flex flex-col items-center gap-4 p-4 bg-gradient-to-b from-yellow-50 to-amber-50 rounded-2xl shadow-md border border-amber-200">
      {/* Header */}
      <div className="flex flex-col items-center gap-1">
        <span className="text-sm font-semibold text-amber-900 bg-amber-100 px-4 py-1 rounded-full">
          📅 తేదీ ఎంచుకోండి
        </span>

        {lunarBadge && (
          <span className="text-xs font-semibold bg-indigo-100 text-indigo-800 px-2 py-0.5 rounded-full">
            {lunarBadge}
          </span>
        )}
      </div>

      {/* Date Input */}
      <input
        type="date"
        value={tempDate ?? ""}
        onChange={(e) => setTempDate(e.target.value)}
        disabled={disabled}
        min={minDateStr}
        max={maxFutureDate}
        className="w-full sm:w-72 px-4 py-3 border-2 border-amber-300 rounded-xl
                   text-lg font-bold text-amber-900 bg-white shadow-md
                   focus:outline-none focus:ring-4 focus:ring-amber-200
                   transition-all disabled:opacity-50"
      />

      {/* Controls */}
      {isMobile ? (
        <>
          <button
            onClick={() => setTempDate(todayStr)}
            className="w-full py-2 rounded-xl bg-amber-100 text-amber-900 font-semibold"
          >
            📍 ఈ రోజు
          </button>

          <button
            onClick={confirmDate}
            disabled={!tempDate || tempDate === value}
            className="w-full py-3 rounded-xl bg-amber-600 text-white
                       font-semibold shadow-md hover:bg-amber-700
                       disabled:opacity-50"
          >
            ✅ నిర్ధారించు
          </button>
        </>
      ) : (
        <>
          <div className="flex gap-3">
            <button
              onClick={() => shiftDate(-1)}
              className="px-4 py-2 rounded-full bg-amber-100 text-amber-800"
            >
              ⬅️ నిన్న
            </button>

            <button
              onClick={() => setTempDate(todayStr)}
              className="px-4 py-2 rounded-full bg-amber-100 text-amber-800"
            >
              📍 ఈ రోజు
            </button>

            <button
              onClick={() => shiftDate(1)}
              className="px-4 py-2 rounded-full bg-amber-100 text-amber-800"
            >
              రేపు ➡️
            </button>
          </div>

          <button
            onClick={confirmDate}
            disabled={!tempDate || tempDate === value}
            className="mt-2 px-6 py-2 rounded-full bg-amber-600 text-white
                       font-semibold shadow-md hover:bg-amber-700
                       disabled:opacity-50"
          >
            ✅ తేదీ నిర్ధారించు
          </button>

          <div className="text-xs text-amber-700 text-center">
            ⌨️ Enter = నిర్ధారించు
          </div>
        </>
      )}

      {/* Footer */}
      <div className="text-[10px] text-amber-600 bg-amber-100 px-2 py-0.5 rounded">
        {minDateStr.split("-")[1]}-{minDateStr.split("-")[0]} → 2027
      </div>
    </div>
  );
}
