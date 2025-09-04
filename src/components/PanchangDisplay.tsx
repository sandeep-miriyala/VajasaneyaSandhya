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
    ['రోజు ', panchangData.Day],
    ['తి ', panchangData.Tithi],
    ['తి ప్రా ', panchangData.Tithi_Start],
    ['తి.ము ', panchangData.Tithi_End],
    ['నక్ష', panchangData.Nakshatra],
    ['కర్ణ', panchangData.Karna],
    ['యోగం ', panchangData.Yoga],
   /*  ['రాశి ', panchangData.Raasi],
    ['అయానంస', panchangData.Ayanamsa], */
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
