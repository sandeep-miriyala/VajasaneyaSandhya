"use client";

import React, { useState } from "react";
import {
  Paper,
  Typography,
  Button,
  Divider,
  Stack,
} from "@yuktishaalaa/yuktai/ui";

import { Today as TodayIcon } from "../lib/yuktai-icons";
import { CalendarMonth as CalendarMonthIcon } from "../lib/yuktai-icons";
import { WhatsApp as WhatsAppIcon } from "../lib/yuktai-icons";
import { Telegram as TelegramIcon } from "../lib/yuktai-icons";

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
  Ayanamsa?: string;
  Raasi?: string;
  Year?: string;
  Month?: string;        // ✅ Matches hook
  Sunrise?: string;
  Sunset?: string;
  Paksha?: string;       // ✅ Added Paksha
  IsUgadi?: boolean;     // ✅ Added Ugadi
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
  const teluguMonthName = panchangData.Month ?? "—";  // ✅ Fixed: masam -> Month

  /* -------- Rows (Updated order + Paksha/Ugadi) -------- */
  const rows = [
    ["తెలుగు సంవత్సరం", teluguYearName],
    ["తెలుగు మాసం", teluguMonthName],
    ["పక్షం", panchangData.Paksha ?? "—"],           // ✅ Added
    ["తిథి", panchangData.Tithi ?? "—"],
    ["తిథి ప్రారంభం", panchangData.Tithi_Start ?? "—"],
    ["తిథి ముగింపు", panchangData.Tithi_End ?? "—"],
    ["నక్షత్రం", panchangData.Nakshatra ?? "—"],
    ["వారం", panchangData.Day ?? "—"],
    ["యోగం", panchangData.Yoga ?? "—"],
    ["కర్ణ", panchangData.Karna ?? "—"],
    ["రాశి", panchangData.Raasi ?? "—"],
    ["అయానాంశ", panchangData.Ayanamsa ?? "—"],
    ["సూర్యోదయం", panchangData.Sunrise ?? "—"],
    ["సూర్యాస్తమయం", panchangData.Sunset ?? "—"],
    ...(panchangData.IsUgadi ? [["🌸 ఉగాది", "✅ ఈ రోజు ఉగాది"]] : []),  // ✅ Ugadi highlight
  ];

  /* -------- Confirmed Date Handler -------- */
  const handleConfirmedDate = (dateString: string) => {
    if (!dateString || !onDateChange) return;

    const d = new Date(dateString);
    if (!isNaN(d.getTime())) {
      onDateChange(d);
      setShowCalendar(false);
    }
  };

  const handleToday = () => {
    onDateChange?.(new Date());
    setShowCalendar(false);
  };

  /* ---------------- Render ---------------- */
  return (
    <Paper elevation={2} sx={{ 
      p: { xs: 2, sm: 3 },
      fontFamily: "'Noto Sans Telugu', sans-serif",  // ✅ Telugu font
    }}>
      {/* Header */}
      <Stack
        direction={{ xs: "column", sm: "row" }}
        justifyContent="space-between"
        alignItems={{ xs: "flex-start", sm: "center" }}
        spacing={2}
        mb={2}
      >
        <div>
          <Typography variant="h6" fontWeight="bold">
            📅 {formattedDate}
          </Typography>

          <Button
            startIcon={<TodayIcon />}
            size="small"
            onClick={handleToday}
            disabled={loading}
          >
            ఈ రోజు పంచాంగం
          </Button>
        </div>

        <Button
          startIcon={<CalendarMonthIcon />}
          variant="outlined"
          onClick={() => setShowCalendar((v) => !v)}
          disabled={loading}
        >
          {showCalendar ? "మూసివేయి" : "తేదీ మార్చు"}
        </Button>
      </Stack>

      <Divider sx={{ mb: 2 }} />

      {/* Calendar */}
      {showCalendar && !loading && (
        <div>
          <CalendarDateSelect
            value={currentDate.toISOString().split("T")[0]}
            onChange={handleConfirmedDate}
          />

          <Typography
            variant="caption"
            display="block"
            textAlign="center"
            mt={1}
            color="text.secondary"
          >
            తేదీ ఎంచుకుని <b>నిర్ధారించు</b> నొక్కిన తర్వాతే పంచాంగం మారుతుంది
          </Typography>
        </div>
      )}

      {/* Error */}
      {error && (
        <Typography color="error" fontWeight="bold" mb={2}>
          ❌ {error}
        </Typography>
      )}

      {/* Data */}
      {rows.map(([label, value], index) => (
        <Paper
          key={index}
          variant="outlined"
          sx={{
            p: 2,
            mb: 2,
            display: "flex",
            flexDirection: "column",
            gap: 1,
            backgroundColor: value === "✅ ఈ రోజు ఉగాది" ? "warning.main" : "inherit",
            color: value === "✅ ఈ రోజు ఉగాది" ? "warning.contrastText" : "inherit",
          }}
        >
          <Typography variant="caption" color="text.secondary">
            {label}
          </Typography>
          <Typography fontWeight="bold">{value ?? "–"}</Typography>
        </Paper>
      ))}

      <Divider sx={{ mb: 2 }} />

      {/* Share */}
      <Stack direction="row" justifyContent="center" spacing={2}>
        <Button
          variant="contained"
          startIcon={<WhatsAppIcon />}
          href={`https://wa.me/?text=${encodeURIComponent(
            `📅 ${formattedDate}
${teluguYearName} - ${teluguMonthName}
${panchangData.Tithi} (${panchangData.Tithi_Start} to ${panchangData.Tithi_End})
${panchangData.Nakshatra} | ${panchangData.Yoga} | ${panchangData.Karna}
రాశి: ${panchangData.Raasi}
అయనాంశ: ${panchangData.Ayanamsa}
☀️ ${panchangData.Sunrise} - 🌅 ${panchangData.Sunset}`
          )}`}
          target="_blank"
          size="large"
        >
          WhatsApp
        </Button>

        <Button
          variant="contained"
          color="info"
          startIcon={<TelegramIcon />}
          href={`https://t.me/share/url?text=${encodeURIComponent(
            `📅 ${formattedDate}
${teluguYearName} - ${teluguMonthName}
${panchangData.Tithi} (${panchangData.Tithi_Start} to ${panchangData.Tithi_End})
${panchangData.Nakshatra} | ${panchangData.Yoga} | ${panchangData.Karna}
రాశి: ${panchangData.Raasi}
అయనాంశ: ${panchangData.Ayanamsa}
☀️ ${panchangData.Sunrise} - 🌅 ${panchangData.Sunset}`
          )}`}
          target="_blank"
          size="large"
        >
          Telegram
        </Button>
      </Stack>
    </Paper>
  );
}
