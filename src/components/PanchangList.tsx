import React from "react";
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
}

interface PanchangListProps {
  panchangData: PanchangData;
}

/* ---------------- Component ---------------- */

export default function PanchangList({ panchangData }: PanchangListProps) {
  const today = new Date();

  const formattedDate = today.toLocaleDateString("te-IN", {
    year: "numeric",
    month: "long",
    day: "numeric",
    weekday: "long",
  });

  const teluguYearName =
    panchangData.Year ?? "—";

  const panchangItems = [
    { label: "తెలుగు సంవత్సరం", value: teluguYearName, icon: <Calendar size={14} /> },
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

  const generateShareText = () => `నమస్కారం 🙏
ఈ రోజు పంచాంగ వివరాలు:

📅 తేది: ${formattedDate}
🪔 తెలుగు సంవత్సరం: ${teluguYearName}
🌙 తిథి: ${panchangData.Tithi ?? "-"}
⏰ ప్రారంభం: ${panchangData.Tithi_Start ?? "-"}
⏰ ముగింపు: ${panchangData.Tithi_End ?? "-"}
⭐ నక్షత్రం: ${panchangData.Nakshatra ?? "-"}
☀️ వారం: ${panchangData.Day ?? "-"}
❤️ యోగం: ${panchangData.Yoga ?? "-"}
🔹 కర్ణ: ${panchangData.Karna ?? "-"}
♈ రాశి: ${panchangData.Raasi ?? "-"}
🌐 అయానాంశ: ${panchangData.Ayanamsa ?? "-"}

ధన్యవాదాలు 🙏`;

  const whatsappShareUrl =
    "https://wa.me/?text=" + encodeURIComponent(generateShareText());

  const telegramShareUrl =
    "https://t.me/share/url?text=" + encodeURIComponent(generateShareText());

  return (
    <section
      className="max-w-3xl mx-auto bg-gradient-to-br from-yellow-50 to-white p-6 rounded-lg shadow-md text-yellow-900"
      aria-label="ఈ రోజు పంచాంగం"
    >
      <h3 className="text-xl font-extrabold mb-6 text-center border-b-2 border-amber-400 pb-3">
        ఈ రోజు తేదీ: {formattedDate}
      </h3>

      <div className="grid grid-cols-1 gap-3">
        {panchangItems.map(({ label, value, icon }) => (
          <div
            key={label}
            className="flex items-center gap-2 bg-yellow-100 p-3 rounded-md shadow-sm hover:shadow-md transition-shadow"
            aria-label={`${label}: ${value ?? "-"}`}
          >
            <span className="text-yellow-700 flex-shrink-0">{icon}</span>
            <span className="text-sm font-semibold whitespace-nowrap">
              {label}:
            </span>
            <span className="text-sm break-words">{value ?? "-"}</span>
          </div>
        ))}
      </div>

      {/* -------- Share Buttons -------- */}
      <div className="mt-8 flex justify-center gap-4">
        <a
          href={whatsappShareUrl}
          target="_blank"
          rel="noopener noreferrer"
          aria-label="WhatsApp ద్వారా షేర్ చేయండి"
          className="flex items-center gap-2 bg-emerald-600 hover:bg-emerald-700 text-white font-semibold rounded-full px-6 py-2 text-sm shadow-md transition-transform hover:scale-105"
        >
          <WhatsAppIcon fontSize="small" />
          WhatsApp
        </a>

        <a
          href={telegramShareUrl}
          target="_blank"
          rel="noopener noreferrer"
          aria-label="Telegram ద్వారా షేర్ చేయండి"
          className="flex items-center gap-2 bg-sky-500 hover:bg-sky-600 text-white font-semibold rounded-full px-6 py-2 text-sm shadow-md transition-transform hover:scale-105"
        >
          <TelegramIcon fontSize="small" />
          Telegram
        </a>
      </div>
    </section>
  );
}
/* ---------------- Hook: usePanchang ---------------- */