"use client";

import React from "react";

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
  // ✅ Dynamic: 3 months back from today
  const today = new Date();
  const minDate = new Date(today.getFullYear(), today.getMonth() - 3, 1);
  const maxFutureDate = "2027-03-31";
  
  const minDateStr = minDate.toISOString().split('T')[0];
  
  return (
    <div className="flex flex-col items-center gap-3 p-4 bg-gradient-to-b from-yellow-50 to-amber-50 rounded-xl shadow-sm border border-amber-200">
      <label className="text-sm font-semibold text-amber-900 bg-amber-100 px-3 py-1 rounded-full">
        📅 తేదీ ఎంచుకోండి
      </label>

      <div className="relative">
        <input
          type="date"
          value={value || ""}
          onChange={(e) => onChange(e.target.value)}
          disabled={disabled}
          className="w-64 px-4 py-3 border-2 border-amber-300 rounded-xl text-lg font-bold text-amber-900 bg-white shadow-md
                     focus:outline-none focus:ring-4 focus:ring-amber-200 focus:border-amber-500 transition-all duration-200
                     disabled:opacity-50 disabled:cursor-not-allowed
                     hover:border-amber-400 hover:shadow-lg"
          max={maxFutureDate}
          min={minDateStr}  // ✅ Dynamic: 3 months back (e.g., 2025-09-01)
        />
        <div className="absolute inset-0 rounded-xl bg-gradient-to-r from-amber-100/50 to-yellow-100/50 pointer-events-none"></div>
      </div>

      <div className="flex gap-2 text-xs text-amber-700 text-center max-w-xs">
        <span>{value ? '✅ తేదీ ఎంచుకోవడం పూర్తి!' : 'ఏ తేదీ పంచాంగం చూడాలి?'}</span>
        <span className="text-amber-500 bg-amber-100 px-1 py-0.5 rounded text-[10px]">
          {minDateStr.split('-')[1]}-{minDateStr.split('-')[0]} → 2027
        </span>
      </div>
    </div>
  );
}
