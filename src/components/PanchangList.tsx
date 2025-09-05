import React from 'react';
import { Calendar, Sun, Moon, Star, Sunrise, Sunset, Heart, FlaskConical, MapPin, Globe } from 'lucide-react';

const teluguYears = [
  "ప్రభవి", "విభవ", "శుక్ల", "ప్రమోదూత", "ప్రజోత్పత్తి", "అంగీరస", "శ్రీముఖ", "భావ", "యువ", "ధాత",
  "ఈశ్వర", "బహుధాన్య", "ప్రమాది", "వिक్రమ", "వృష", "చిత్రభాను", "స్వభాను", "తారణ", "పార్థివ", "వ్యయ",
  "సర్వజిత్తు", "సర్వధారి", "విరోధి", "వికృతి", "ఖర", "నందన", "విజయ", "జయ", "మన్మథ", "దుర్ముఖి",
  "హేవిళంబి", "విళంబి", "వికారి", "శార్వరి", "ప్లవ", "శుభకృతు", "శోభకృతు", "క్రోధి", "విశ్వావసు", "పరాభవ",
  "ప్లవంగ", "కీలక", "సౌమ్య", "సాధారణ", "విరోధికృతు", "పరీధావి", "ప్రమాదీశ", "ఆనంద", "రాక్షస", "నల",
  "పింగళ", "కాళయుక్తి", "సిద్ధార్థి", "రౌద్రి", "దుర్మతి", "దుండుభి", "రుధిరోద్గారి", "రక్తాక్షి", "క్రోధన", "అక్షయ"
];

function getTeluguYear(d: Date) {
  const year = d.getFullYear();
  const referenceYear = 1867;
  let index = (year - referenceYear) % 60;
  if (index < 0) index += 60;
  return teluguYears[index];
}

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

export default function PanchangList({ panchangData }: PanchangListProps) {
  const today = new Date();
  const formattedDate = today.toLocaleDateString('te-IN', {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
    weekday: 'long',
  });

  const teluguYearName = getTeluguYear(today);

  const panchangItems = [
    { label: 'తెలుగు సంవత్సరం', value: teluguYearName, icon: <Calendar size={14} className="text-yellow-700" /> },
    { label: 'తిథి', value: panchangData.Tithi, icon: <Moon size={14} className="text-yellow-700" /> },
    { label: 'తిథి ప్రారంభం', value: panchangData.Tithi_Start, icon: <Sunrise size={14} className="text-yellow-700" /> },
    { label: 'తిథి ముగింపు సమయం', value: panchangData.Tithi_End, icon: <Sunset size={14} className="text-yellow-700" /> },
    { label: 'నక్షత్రం', value: panchangData.Nakshatra, icon: <Star size={14} className="text-yellow-700" /> },
    { label: 'రోజు', value: panchangData.Day, icon: <Sun size={14} className="text-yellow-700" /> },
    { label: 'యోగం', value: panchangData.Yoga, icon: <Heart size={14} className="text-yellow-700" /> },
    { label: 'కర్ణ', value: panchangData.Karna, icon: <FlaskConical size={14} className="text-yellow-700" /> },
    { label: 'రాశి (Raasi)', value: panchangData.Raasi, icon: <MapPin size={14} className="text-yellow-700" /> },
    { label: 'అయానంస (Ayanamsa)', value: panchangData.Ayanamsa, icon: <Globe size={14} className="text-yellow-700" /> },
  ];

  const generateShareText = () => {
    return `నమస్కారం! ఈ రోజు పంచాంగ వివరాలు ఇక్కడ ఉన్నాయి.\n\n*తేది:* ${formattedDate}\n*తెలుగు సంవత్సరం:* ${teluguYearName}\n*తిథి:* ${panchangData.Tithi ?? '-'}\n*తిథి ప్రారంభం:* ${panchangData.Tithi_Start ?? '-'}\n*తిథి ముగింపు సమయం:* ${panchangData.Tithi_End ?? '-'}\n*నక్షత్రం:* ${panchangData.Nakshatra ?? '-'}\n*రోజు:* ${panchangData.Day ?? '-'}\n*యోగం:* ${panchangData.Yoga ?? '-'}\n*కర్ణ:* ${panchangData.Karna ?? '-'}\n*రాశి (Raasi):* ${panchangData.Raasi ?? '-'}\n*అయానంస (Ayanamsa):* ${panchangData.Ayanamsa ?? '-'}\n\nధన్యవాదాలు!`;
  };

  const whatsappShareUrl = `https://wa.me/?text=${encodeURIComponent(generateShareText())}`;

  return (
    <div className="max-w-3xl mx-auto bg-gradient-to-br from-yellow-50 to-white p-6 rounded-lg shadow-md font-sans text-yellow-900 select-none">
      <h1
        className="text-xl font-extrabold mb-6 text-center border-b-2 border-amber-400 pb-3"
        aria-label={`ఈ రోజు తేదీ: ${formattedDate}`}
      >
        ఈ రోజు తేదీ: {formattedDate}
      </h1>

      <div className="grid grid-cols-1 gap-3">
        {panchangItems.map(({ label, value, icon }) => (
          <div
            key={label}
            className="flex items-center space-x-3 bg-yellow-100 p-3 rounded-md shadow-sm transition-shadow hover:shadow-md cursor-default outline-none"
            tabIndex={0}
            aria-label={`${label}: ${value ?? 'లభ్యం లేదు'}`}
          >
            <div className="text-yellow-700 flex-shrink-0">{icon}</div>
            <p className="text-sm font-semibold whitespace-nowrap">{label}:</p>
            <p className="text-sm font-medium truncate">{value ?? '-'}</p>
          </div>
        ))}
      </div>

      <div className="mt-8 flex justify-center">
        <a
          href={whatsappShareUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="flex items-center gap-2 bg-emerald-600 hover:bg-emerald-700 text-white font-semibold rounded-full px-6 py-2 text-sm shadow-md transition-transform transform hover:scale-105 focus:outline-none"
          aria-label="WhatsApp ద్వారా పంచాంగం షేర్ చేయండి"
        >
          <svg
            xmlns="http://www.w3.org/2000/svg"
            width="20"
            height="20"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
            className="lucide lucide-message-circle-more"
          >
            <path d="M7.9 20A9.3 9.3 0 0 1 4 16.1L2 22l6-2Z" />
            <path d="M10.7 21a9.3 9.3 0 0 0 7.2-11.4 9.3 9.3 0 0 0-7.2-11.4 9.3 9.3 0 0 0-11.4 7.2 9.3 9.3 0 0 0 11.4 7.2Z" />
            <path d="M14 13h.01" />
            <path d="M10 13h.01" />
            <path d="M18 13h.01" />
          </svg>
          WhatsApp ద్వారా పంచాంగం షేర్ చేయండి
        </a>
      </div>
    </div>
  );
}
