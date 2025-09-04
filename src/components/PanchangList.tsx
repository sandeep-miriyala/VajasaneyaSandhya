// components/PanchangList.tsx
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
  const panchangItems: Array<[string, string | undefined]> = [
   
    ['తి. ', panchangData.Tithi],
    ['తి.ప్రా', panchangData.Tithi_Start],
    ['తి ము', panchangData.Tithi_End],
     ['రోజు', panchangData.Day],
    ['న', panchangData.Nakshatra],
    ['యోగం ', panchangData.Yoga],
    ['కర్ణ ', panchangData.Karna]
    

 /*    ['రాశి (Raasi)', panchangData.Raasi],
    ['అయానంస (Ayanamsa)', panchangData.Ayanamsa], */
  ];

  return (
    <div className="max-w-4xl mx-auto flex flex-wrap justify-center gap-x-6 gap-y-1 text-left">
      {panchangItems.map(([label, value]) => (
        <PanchangItem key={label} label={label} value={value} />
      ))}
    </div>
  );
}
