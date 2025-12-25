"use client";

import React, { useState } from "react";
import {
  Calendar,
  Sun,
  Moon,
  Star,
  Sunrise,
  Sunset,
  Heart,
  FlaskConical,
  MapPin,
  Globe,
} from "lucide-react";

import WhatsAppIcon from "@mui/icons-material/WhatsApp";
import TelegramIcon from "@mui/icons-material/Telegram";
import TodayIcon from "@mui/icons-material/Today";

import CalendarDateSelect from "./CalendarDateSelect";

/* ---------------- Types ---------------- */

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
  Year?: string;
  Month?: string;
}

interface PanchangListProps {
  panchangData: PanchangData;
  onDateChange?: (date: Date) => void;
  loading?: boolean;
  error?: string | null;
  currentDate?: Date;
}

/* ---------------- Component ---------------- */

export default function PanchangList({
  panchangData,
  onDateChange,
  loading = false,
  error = null,
  currentDate = new Date(),
}: PanchangListProps) {
  const [showCalendar, setShowCalendar] = useState(false);

  /* -------- Date formatting -------- */
  const formattedDate = currentDate.toLocaleDateString("te-IN", {
    year: "numeric",
    month: "long",
    day: "numeric",
    weekday: "long",
  });

  const teluguYearName = panchangData.Year ?? "—";
  const teluguMonthName = panchangData.Month ?? "—";

  /* -------- Panchang items -------- */
  const panchangItems = [
    { label: "తెలుగు సంవత్సరం", value: teluguYearName, icon: <Calendar size={14} /> },
    { label: "తెలుగు మాసం", value: teluguMonthName, icon: <Moon size={14} /> },
    { label: "తిథి", value: panchangData.Tithi, icon: <Moon size={14} /> },
    { label: "తిథి ప్రారంభం", value: panchangData.Tithi_Start, icon: <Sunrise size={14} /> },
    { label: "తిథి ముగింపు", value: panchangData.Tithi_End, icon: <Sunset size={14} /> },
    { label: "నక్షత్రం", value: panchangData.Nakshatra, icon: <Star size={14} /> },
    { label: "వారం", value: panchangData.Day, icon: <Sun size={14} /> },
    { label: "యోగం", value: panchangData.Yoga, icon: <Heart size={14} /> },
    { label: "కర్ణ", value: panchangData.Karna, icon: <FlaskConical size={14} /> },
    { label: "రాశి", value: panchangData.Raasi, icon: <MapPin size={14} /> },
    { label: "అయానాంశ", value: panchangData.Ayanamsa, icon: <Globe size={14} /> },
  ];

  /* -------- Share text -------- */
  const generateShareText = () => `నమస్కారం 🙏
${formattedDate} పంచాంగ వివరాలు:

📅 తేదీ: ${formattedDate}
🪔 తెలుగు సంవత్సరం: ${teluguYearName}
🌙 తెలుగు మాసం: ${teluguMonthName}
🌙 తిథి: ${panchangData.Tithi ?? "-"}
⭐ నక్షత్రం: ${panchangData.Nakshatra ?? "-"}
☀️ వారం: ${panchangData.Day ?? "-"}

ధన్యవాదాలు 🙏`;

  /* -------- Confirmed Date Handler -------- */
  const handleConfirmedDate = (dateString: string) => {
    if (!dateString || !onDateChange) return;

    const confirmedDate = new Date(dateString);
    if (!isNaN(confirmedDate.getTime())) {
      onDateChange(confirmedDate);   // ✅ Apply ONLY after confirm
      setShowCalendar(false);        // ✅ Close calendar
    }
  };

  const handleToday = () => {
    onDateChange?.(new Date());
    setShowCalendar(false);
  };

  /* ---------------- Render ---------------- */

  return (
    <section className="max-w-3xl mx-auto bg-gradient-to-br from-yellow-50 to-white p-6 rounded-2xl shadow-md text-yellow-900">
      {/* -------- Header -------- */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center mb-6 border-b-2 border-amber-400 pb-4 gap-3">
        <div>
          <h3 className="text-xl font-extrabold text-amber-900">
            📅 {formattedDate}
          </h3>
          <button
            onClick={handleToday}
            className="mt-1 inline-flex items-center gap-1 text-sm text-amber-700 hover:text-amber-900
                       font-medium bg-amber-100 px-3 py-1 rounded-full transition-all"
          >
            <TodayIcon fontSize="small" />
            ఈ రోజు పంచాంగం
          </button>
        </div>

        <button
          onClick={() => setShowCalendar(v => !v)}
          disabled={loading}
          className="inline-flex items-center gap-2 text-sm font-semibold
                     text-amber-700 hover:text-amber-900
                     bg-amber-100 hover:bg-amber-200
                     px-4 py-2 rounded-full transition-all shadow-sm"
        >
          <Calendar size={16} />
          {showCalendar ? "మూసివేయి" : "తేదీ మార్చు"}
        </button>
      </div>

      {/* -------- Calendar -------- */}
      {showCalendar && !loading && (
        <div className="mb-6 p-4 bg-white rounded-xl shadow-sm border border-amber-100">
          <CalendarDateSelect
            value={currentDate.toISOString().split("T")[0]}
            onChange={handleConfirmedDate}   // ✅ renamed & clear
          />
          <p className="mt-2 text-xs text-amber-700 text-center">
            తేదీ ఎంచుకుని <b>నిర్ధారించు</b> నొక్కితే పంచాంగం మారుతుంది
          </p>
        </div>
      )}

      {/* -------- Loading -------- */}
      {loading && (
        <div className="flex items-center justify-center py-8 mb-6">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-amber-600 mr-3" />
          <span className="text-lg font-semibold text-amber-800">
            పంచాంగం లెక్కించబడుతోంది...
          </span>
        </div>
      )}

      {/* -------- Error -------- */}
      {error && (
        <div className="bg-red-50 border-l-4 border-red-400 p-4 rounded-lg mb-6">
          <div className="text-red-800 font-semibold flex items-center gap-2">
            ❌ {error}
            <button
              onClick={handleToday}
              className="text-sm underline hover:no-underline"
            >
              ఈ రోజు చూడండి
            </button>
          </div>
        </div>
      )}

      {/* -------- Panchang Cards -------- */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-3 mb-8">
        {panchangItems.map(({ label, value, icon }) => (
          <div
            key={label}
            className="flex items-center gap-3 bg-gradient-to-r from-yellow-100 to-orange-50
                       p-4 rounded-xl shadow-sm border-l-4 border-amber-400"
          >
            <div className="p-2 bg-amber-200 rounded-lg">{icon}</div>
            <div>
              <span className="font-bold text-sm text-gray-800 block">
                {label}
              </span>
              <span className="text-lg font-bold text-amber-900">
                {value ?? "–"}
              </span>
            </div>
          </div>
        ))}
      </div>

      {/* -------- Share -------- */}
      <div className="flex justify-center gap-4 pt-6 border-t border-amber-200">
        <a
          href={`https://wa.me/?text=${encodeURIComponent(generateShareText())}`}
          target="_blank"
          rel="noopener noreferrer"
          className="flex items-center gap-2 bg-emerald-600 hover:bg-emerald-700
                     text-white font-semibold rounded-full px-8 py-3 text-sm shadow-lg"
        >
          <WhatsAppIcon fontSize="small" />
          WhatsApp షేర్
        </a>

        <a
          href={`https://t.me/share/url?text=${encodeURIComponent(generateShareText())}`}
          target="_blank"
          rel="noopener noreferrer"
          className="flex items-center gap-2 bg-sky-500 hover:bg-sky-600
                     text-white font-semibold rounded-full px-8 py-3 text-sm shadow-lg"
        >
          <TelegramIcon fontSize="small" />
          Telegram షేర్
        </a>
      </div>
    </section>
  );
}
  