import PravarForm from "@/components/PravarForm";

export default function PravarsPage() {
  return (
    <main className="min-h-screen bg-yellow-50 p-6 flex flex-col items-center space-y-6">
    
      <PravarForm />
        <p className="max-w-md text-center text-sm text-gray-700">
        గమనిక: ఈ అప్లికేషన్ ఏవైనా మీ వ్యక్తిగత సమాచారాన్ని మా సర్వర్‌లలో 
        నిల్వ చేయలేదు. మీ వివరాలు మీ బ్రౌజర్‌లోని IndexedDB (ఉన్నతమైన లోకల్ స్టోరేజ్)లో 
        మాత్రమే భద్రపరచబడతాయి. ఇది మీ ఫోన్ లేదా కంప్యూటర్‌లోనే ఉంటాయి మరియు 
        మీ గోప్యతకు పూర్తి గౌరవం ఇవ్వబడుతుంది.
      </p>
    </main>
  );
}
