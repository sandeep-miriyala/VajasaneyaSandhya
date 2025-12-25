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

/* ---------------- Telugu Years ---------------- */

const teluguYears = [
  "ప్రభవి", "విభవ", "శుక్ల", "ప్రమోదూత", "ప్రజోత్పత్తి", "అంగీరస", "శ్రీముఖ", "భావ", "యువ", "ధాత",
  "ఈశ్వర", "బహుధాన్య", "ప్రమాది", "విక్రమ", "వృష", "చిత్రభాను", "స్వభాను", "తారణ", "పార్థివ", "వ్యయ",
  "సర్వజిత్తు", "సర్వధారి", "విరోధి", "వికృతి", "ఖర", "నందన", "విజయ", "జయ", "మన్మథ", "దుర్ముఖి",
  "హేవిళంబి", "విళంబి", "వికారి", "శార్వరి", "ప్లవ", "శుభకృతు", "శోభకృతు", "క్రోధి", "విశ్వావసు", "పరాభవ",
  "ప్లవంగ", "కీలక", "సౌమ్య", "సాధారణ", "విరోధికృతు", "పరీధావి", "ప్రమాదీశ", "ఆనంద", "రాక్షస", "నల",
  "పింగళ", "కాళయుక్తి", "సిద్ధార్థి", "రౌద్రి", "దుర్మతి", "దుండుభి", "రుధిరోద్గారి", "రక్తాక్షి", "క్రోధన", "అక్షయ",
];

function getTeluguYear(d: Date) {
  const year = d.getFullYear();
  const referenceYear = 1867;
  let index = (year - referenceYear) % 60;
  if (index < 0) index += 60;
  return teluguYears[index];
}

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

  const teluguYearName = getTeluguYear(today);

  const panchangItems = [
    { label: "తెలుగు సంవత్సరం", value: teluguYearName, icon: <Calendar size={14} /> },
    { label: "తిథి", value: panchangData.Tithi, icon: <Moon size={14} /> },
    { label: "తిథి ప్రారంభం", value: panchangData.Tithi_Start, icon: <Sunrise size={14} /> },
    { label: "తిథి ముగింపు సమయం", value: panchangData.Tithi_End, icon: <Sunset size={14} /> },
    { label: "నక్షత్రం", value: panchangData.Nakshatra, icon: <Star size={14} /> },
    { label: "రోజు", value: panchangData.Day, icon: <Sun size={14} /> },
    { label: "యోగం", value: panchangData.Yoga, icon: <Heart size={14} /> },
    { label: "కర్ణ", value: panchangData.Karna, icon: <FlaskConical size={14} /> },
    { label: "రాశి", value: panchangData.Raasi, icon: <MapPin size={14} /> },
    { label: "అయానంస", value: panchangData.Ayanamsa, icon: <Globe size={14} /> },
  ];

  const generateShareText = () => `
నమస్కారం! ఈ రోజు పంచాంగ వివరాలు:

తేది: ${formattedDate}
తెలుగు సంవత్సరం: ${teluguYearName}
తిథి: ${panchangData.Tithi ?? "-"}
తిథి ప్రారంభం: ${panchangData.Tithi_Start ?? "-"}
తిథి ముగింపు: ${panchangData.Tithi_End ?? "-"}
నక్షత్రం: ${panchangData.Nakshatra ?? "-"}
రోజు: ${panchangData.Day ?? "-"}
యోగం: ${panchangData.Yoga ?? "-"}
కర్ణ: ${panchangData.Karna ?? "-"}
రాశి: ${panchangData.Raasi ?? "-"}
అయానంస: ${panchangData.Ayanamsa ?? "-"}

ధన్యవాదాలు!
`;

  const whatsappShareUrl = `https://wa.me/?text=${encodeURIComponent(
    generateShareText()
  )}`;

  const telegramShareUrl = `https://t.me/share/url?text=${encodeURIComponent(
    generateShareText()
  )}`;

  return (
    <div className="max-w-3xl mx-auto bg-gradient-to-br from-yellow-50 to-white p-6 rounded-lg shadow-md text-yellow-900">

      <h3 className="text-xl font-extrabold mb-6 text-center border-b-2 border-amber-400 pb-3">
        ఈ రోజు తేదీ: {formattedDate}
      </h3>

      <div className="grid grid-cols-1 gap-3">
        {panchangItems.map(({ label, value, icon }) => (
          <div
            key={label}
            className="flex items-center gap-2 bg-yellow-100 p-3 rounded-md shadow-sm"
          >
            <span className="text-yellow-700">{icon}</span>
            <span className="text-sm font-semibold">{label}:</span>
            <span className="text-sm">{value ?? "-"}</span>
          </div>
        ))}
      </div>

      {/* -------- Share Buttons -------- */}
      <div className="mt-8 flex justify-center gap-4">

        <a
          href={whatsappShareUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="flex items-center gap-2 bg-emerald-600 hover:bg-emerald-700 text-white font-semibold rounded-full px-6 py-2 text-sm shadow-md"
        >
          <WhatsAppIcon fontSize="small" />
          WhatsApp
        </a>

        <a
          href={telegramShareUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="flex items-center gap-2 bg-sky-500 hover:bg-sky-600 text-white font-semibold rounded-full px-6 py-2 text-sm shadow-md"
        >
          <TelegramIcon fontSize="small" />
          Telegram
        </a>

      </div>
    </div>
  );
}
