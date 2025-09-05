import React, { useRef, useState } from 'react';
import html2canvas from 'html2canvas';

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

  const panchangItems: Array<[string, string | undefined]> = [
    ['తిథి', panchangData.Tithi],
    ['తిథి ప్రారంభం', panchangData.Tithi_Start],
    ['తిథి ముగింపు సమయం', panchangData.Tithi_End],
    ['రోజు', panchangData.Day],
    ['నక్షత్రం', panchangData.Nakshatra],
    ['యోగం', panchangData.Yoga],
    ['కర్ణ', panchangData.Karna],
    ['రాశి (Raasi)', panchangData.Raasi],
    ['అయానంస (Ayanamsa)', panchangData.Ayanamsa],
  ];

  const containerRef = useRef<HTMLDivElement>(null);
  const [imgSrc, setImgSrc] = useState<string | null>(null);

  const handleCapture = async () => {
    if (!containerRef.current) return;

    try {
      const canvas = await html2canvas(containerRef.current, {
        scrollY: -window.scrollY,
        scale: 2,
        useCORS: true,
      });
      const dataUrl = canvas.toDataURL('image/png');
      setImgSrc(dataUrl);
    } catch (error) {
      alert('Screenshot capture failed.');
      console.error(error);
    }
  };

  // Generate WhatsApp share text with Panchang details and date
  const generateShareText = () => {
    const details = panchangItems
      .map(([label, value]) => `${label}: ${value ?? '-'}`)
      .join('\n');

    // Add date and disclaimer note
    return `ఈ రోజుకి పంచాంగము: ${formattedDate}\n\n${details}\n\nఇది ప్రోగ్రాము ద్వారా ఆటోమేటిగ్గా తయారు చేయబడింది. తప్పు ఉంటే దయచేసి మానవ మార్గదర్శకాల్లో చూడండి.`;
  };

  const whatsappShareUrl = `https://wa.me/?text=${encodeURIComponent(generateShareText())}`;

  return (
    <div className="max-w-4xl mx-auto bg-yellow-50 p-6 rounded-lg shadow-md select-none">
      <h2
        className="text-2xl font-bold mb-4 text-yellow-900 text-center border-b border-yellow-300 pb-3"
        aria-label={`ఈ రోజు తేదీ: ${formattedDate}`}
      >
        ఈ రోజు తేదీ: {formattedDate}
      </h2>

      <div
        ref={containerRef}
        className="max-w-md mx-auto text-left space-y-4"
        aria-label="పంచాంగ వివరాలు"
      >
        {panchangItems.map(([label, value]) => (
          <div
            key={label}
            className="flex items-center justify-between bg-yellow-100 rounded-md px-4 py-2 shadow-sm"
            tabIndex={0}
            aria-label={`${label} గా: ${value ?? 'లభ్యం లేదు'}`}
          >
            <span className="font-semibold text-yellow-800">{label}</span>
            <span className="text-yellow-900 font-medium">{value ?? '-'}</span>
          </div>
        ))}
      </div>

      <div className="mt-6 flex flex-col items-center gap-3">
        <button
          onClick={handleCapture}
          className="px-4 py-2 bg-yellow-700 hover:bg-yellow-800 text-white font-semibold rounded shadow-sm transition"
          aria-label="పంచాంగ స్క్రీన్ షాట్ తీసుకోండి"
        >
          పంచాంగ స్క్రీన్ షాట్ తీసుకోండి
        </button>

        {imgSrc && (
          <>
            <img
              src={imgSrc}
              alt="పంచాంగ స్నాప్ షాట్"
              className="w-72 rounded shadow-lg border border-yellow-300"
            />
            <p className="mt-2 text-xs text-yellow-700 italic text-center max-w-xs">
              (ఫొటో ప్రోగ్రాము ద్వారా ఆటోమేటిగ్గా తయారు చేయబడింది. తప్పు ఉంటే దయచేసి మానవ మార్గదర్శకాన్ని చూడండి)
            </p>
            <a
              href={imgSrc}
              download={`panchang_${formattedDate}.png`}
              className="mt-2 px-4 py-2 bg-yellow-600 hover:bg-yellow-700 text-white rounded shadow-sm inline-block"
              aria-label="పంచాంగ చిత్రం డౌన్లోడ్ చేయండి"
            >
              చిత్రం డౌన్లోడ్ చేసుకోండి
            </a>
          </>
        )}

        <a
          href={whatsappShareUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="mt-4 px-4 py-2 bg-green-600 hover:bg-green-700 text-white rounded shadow-sm"
          aria-label="WhatsApp ద్వారా పంచాంగం షేర్ చేయండి"
        >
          WhatsApp ద్వారా పంచాంగం షేర్ చేయండి
        </a>
      </div>
    </div>
  );
}
