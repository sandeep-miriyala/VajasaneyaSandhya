"use client";

import React, { useState } from "react";
import {
  Paper,
  Typography,
  Button,
  Divider,
  Stack,
} from "@mui/material";

import TodayIcon from "@mui/icons-material/Today";
import CalendarMonthIcon from "@mui/icons-material/CalendarMonth";
import WhatsAppIcon from "@mui/icons-material/WhatsApp";
import TelegramIcon from "@mui/icons-material/Telegram";

import CalendarDateSelect from "./CalendarDateSelect";

/* ---------------- Types ---------------- */

interface PanchangData {
  Day?: string;         // Weekday (Ex: "ఆదివారం", "సోమవారం")
  Tithi?: string;       // Tithi name (Ex: "పద్యమి", "విధి")
  Tithi_Start?: string; // Tithi start time (Ex: "6:00 AM")
  Tithi_End?: string;   // Tithi end time (Ex: "6:00 PM")
  Nakshatra?: string;   // Nakshatra name (Ex: "అశ్విని", "భరణి")
  Karna?: string;       // Karna name (Ex: "బవ", "బలవ")
  Yoga?: string;        // Yoga name (Ex: "విష్కంభ", "పృథి")
  Ayanamsa?: string;    // Ayanamsa (Ex: "17° 25' 12\"")
  Raasi?: string;       // Raasi name (Ex: "మేష", "వృషభ")
  Year?: string;        // Telugu Year name (Ex: "ప్రభవి", "విభవ")
  Month?: string;       // Telugu Month name (Ex: "చైత్రం", "వైశాఖం")
  Sunrise?: string;     // Sunrise time (Ex: "6:00 AM")
  Sunset?: string;      // Sunset time (Ex: "6:00 PM")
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

  /* -------- Rows -------- */
  const rows = [
    ["తెలుగు సంవత్సరం", teluguYearName],
    ["తెలుగు మాసం", teluguMonthName],
    ["తిథి", panchangData.Tithi],
    ["తిథి ప్రారంభం", panchangData.Tithi_Start],
    ["తిథి ముగింపు", panchangData.Tithi_End],
    ["నక్షత్రం", panchangData.Nakshatra],
    ["వారం", panchangData.Day],
    ["యోగం", panchangData.Yoga],
    ["కర్ణ", panchangData.Karna],
    ["రాశి", panchangData.Raasi],
    ["అయానాంశ", panchangData.Ayanamsa],
    ["సూర్యోదయం", panchangData.Sunrise],  // Sunrise time
    ["సూర్యాస్తమయం", panchangData.Sunset], // Sunset time
  ];

  /* -------- Confirmed Date Handler -------- */
  const handleConfirmedDate = (dateString: string) => {
    if (!dateString || !onDateChange) return;

    const d = new Date(dateString);
    if (!isNaN(d.getTime())) {
      onDateChange(d);        // ✅ update ONLY here
      setShowCalendar(false); // close calendar
    }
  };

  const handleToday = () => {
    onDateChange?.(new Date());
    setShowCalendar(false);
  };

  /* ---------------- Render ---------------- */

  return (
    <Paper elevation={2} sx={{ p: { xs: 2, sm: 3 } }}>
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
            `📅 ${formattedDate}\n${teluguYearName} - ${teluguMonthName}\n${panchangData.Tithi} - ${panchangData.Tithi_Start} to ${panchangData.Tithi_End}\n${panchangData.Nakshatra}\n${panchangData.Yoga}\n${panchangData.Karna}\n${panchangData.Raasi}\n${panchangData.Ayanamsa}\nసూర్యోదయం: ${panchangData.Sunrise}\nసూర్యాస్తమయం: ${panchangData.Sunset}`
          )}`}
          target="_blank"
        >
          WhatsApp
        </Button>

        <Button
          variant="contained"
          color="info"
          startIcon={<TelegramIcon />}
          href={`https://t.me/share/url?text=${encodeURIComponent(
            `📅 ${formattedDate}\n${teluguYearName} - ${teluguMonthName}\n${panchangData.Tithi} - ${panchangData.Tithi_Start} to ${panchangData.Tithi_End}\n${panchangData.Nakshatra}\n${panchangData.Yoga}\n${panchangData.Karna}\n${panchangData.Raasi}\n${panchangData.Ayanamsa}\nసూర్యోదయం: ${panchangData.Sunrise}\nసూర్యాస్తమయం: ${panchangData.Sunset}`
          )}`}
          target="_blank"
        >
          Telegram
        </Button>
      </Stack>
    </Paper>
  );
}
