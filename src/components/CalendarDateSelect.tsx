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
  /* ---------------- Today ---------------- */
  const today = new Date();
  const todayStr = today.toISOString().split("T")[0];

  /* ---------------- Date Limits ---------------- */
  const minDate = new Date(today.getFullYear(), today.getMonth() - 3, 1);
  const minDateStr = minDate.toISOString().split("T")[0];
  const maxFutureDate = "2027-03-31";

  /* ---------------- Preview Date ---------------- */
  const [tempDate, setTempDate] = useState<string | undefined>(value);

  useEffect(() => {
    setTempDate(value);
  }, [value]);

  /* ---------------- Device Detect (SSR safe) ---------------- */
  const [isMobile, setIsMobile] = useState<boolean | null>(null);

  useEffect(() => {
    const check = () => setIsMobile(window.innerWidth < 640);
    check();
    window.addEventListener("resize", check);
    return () => window.removeEventListener("resize", check);
  }, []);

  if (isMobile === null) return null;

  /* ---------------- CLICK CONFIRM (ONLY) ---------------- */
  const confirmDate = () => {
    if (!tempDate || tempDate === value) return;

    const d = new Date(tempDate);
    if (!isNaN(d.getTime())) {
      onChange(tempDate); // ✅ ONLY here Panchang updates
    }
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

  /* ---------------- Lunar Hint ---------------- */
  const lunarHint = (() => {
    if (!tempDate) return null;
    const d = new Date(tempDate).getDate();
    if (d === 15) return "🌕 పౌర్ణమి";
    if (d === 30 || d === 1) return "🌑 అమావాస్య";
    return null;
  })();

  /* ---------------- Render ---------------- */
  return (
    <div className="w-full max-w-sm mx-auto border rounded-xl p-4 space-y-4">
      {/* Header */}
      <div className="text-center">
        <div className="text-sm font-semibold">📅 తేదీ ఎంచుకోండి</div>
        {lunarHint && <div className="text-xs mt-1">{lunarHint}</div>}
        <div className="text-[11px] text-gray-500 mt-1">
          తేదీ ఎంచుకున్న తర్వాత <b>నిర్ధారించు</b> నొక్కండి
        </div>
      </div>

      {/* Date Picker */}
      <input
        type="date"
        value={tempDate ?? ""}
        onChange={(e) => setTempDate(e.target.value)}
        disabled={disabled}
        min={minDateStr}
        max={maxFutureDate}
        className="w-full px-4 py-2 border rounded-md text-base"
      />

      {/* Controls */}
      {isMobile ? (
        <div className="space-y-2">
          <button
            onClick={() => setTempDate(todayStr)}
            className="w-full py-2 border rounded-md"
          >
            📍 ఈ రోజు
          </button>

          <button
            onClick={confirmDate}
            disabled={!tempDate || tempDate === value}
            className="w-full py-2 bg-black text-white rounded-md disabled:opacity-40"
          >
            ✅ నిర్ధారించు
          </button>
        </div>
      ) : (
        <div className="space-y-2">
          <div className="flex justify-between text-sm">
            <button onClick={() => shiftDate(-1)}>⬅️ నిన్న</button>
            <button onClick={() => setTempDate(todayStr)}>📍 ఈ రోజు</button>
            <button onClick={() => shiftDate(1)}>రేపు ➡️</button>
          </div>

          <button
            onClick={confirmDate}
            disabled={!tempDate || tempDate === value}
            className="w-full py-2 bg-black text-white rounded-md disabled:opacity-40"
          >
            ✅ తేదీ నిర్ధారించు
          </button>
        </div>
      )}

      {/* Footer */}
      <div className="text-[10px] text-center text-gray-500">
        {minDateStr.split("-")[1]}-{minDateStr.split("-")[0]} → 2027
      </div>
    </div>
  );
}
