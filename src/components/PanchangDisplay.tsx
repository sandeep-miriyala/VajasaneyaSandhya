// components/PanchangDisplay.tsx

interface PanchangDisplayProps {
  panchangData: {
    Day?: string;
    Tithi?: string;
    Tithi_Start?: string;
    Tithi_End?: string;
    Nakshatra?: string;
    Karna?: string;
    Yoga?: string;
    Raasi?: string;
    Ayanamsa?: string;
  };
}

export default function PanchangDisplay({ panchangData }: PanchangDisplayProps) {
  const panchangItems: Array<[string, string | undefined]> = [
    ['రోజు (Day)', panchangData.Day],
    ['తి (Tithi)', panchangData.Tithi],
    ['తి ప్రారంభం (Tithi Start)', panchangData.Tithi_Start],
    ['తి ముగింపు (Tithi End)', panchangData.Tithi_End],
    ['నక్షత్రం (Nakshatra)', panchangData.Nakshatra],
    ['కర్ణ (Karna)', panchangData.Karna],
    ['యోగం (Yoga)', panchangData.Yoga],
    ['రాశి (Raasi)', panchangData.Raasi],
    ['అయానంస (Ayanamsa)', panchangData.Ayanamsa],
  ];

  return (
    <div className="max-w-4xl mx-auto flex flex-wrap justify-center gap-x-6 gap-y-1 text-left">
      {panchangItems.map(([label, value]) => (
        <div key={label} className="flex gap-1 whitespace-nowrap">
          <span className="font-semibold">{label}:</span>
          <span>{value ?? '-'}</span>
        </div>
      ))}
    </div>
  );
}
