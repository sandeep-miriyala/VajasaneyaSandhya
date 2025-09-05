import PanchangItem from './PanchangItem';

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
  // Get today's date formatted in Telugu locale
  const today = new Date();
  const formattedDate = today.toLocaleDateString('te-IN', {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
    weekday: 'long',
  });

  const panchangItems: Array<[string, string | undefined]> = [
    ['తిథి.', panchangData.Tithi],
    ['తిథి ప్రారంభం', panchangData.Tithi_Start],
    ['తిథి ముగింపు సమయం', panchangData.Tithi_End],
    ['రోజు', panchangData.Day],
    ['నక్షత్రం', panchangData.Nakshatra],
    ['యోగం', panchangData.Yoga],
    ['కర్ణ', panchangData.Karna],
    ['రాశి (Raasi)', panchangData.Raasi],
    ['అయానంస (Ayanamsa)', panchangData.Ayanamsa],
  ];

  return (
    <div className="max-w-4xl mx-auto text-center mb-4">
      <h2 className="text-xl font-semibold mb-2 text-yellow-900 select-none">
        ఈ రోజు తేదీ: {formattedDate}
      </h2>

    <div className="max-w-md mx-auto text-left space-y-2">
  {panchangItems.map(([label, value]) => (
    <div key={label} className="flex">
      <span className="font-semibold text-yellow-800 min-w-[140px]">{label}:</span>
      <span className="text-yellow-900">{value ?? "-"}</span>
    </div>
  ))}
</div>

    </div>
  );
}
