import PravarForm from "@/components/PravarForm";

export default function PravarsPage() {
  return (
    <main className="min-h-screen bg-yellow-50 p-6 flex flex-col items-center gap-8 max-w-3xl mx-auto">
      
      <p className="text-center text-[#4e342e] text-base leading-relaxed px-6 md:px-0">
        ఈ పేజీలో మీ పేరు, ఇంటి పేరు, గొత్రం నమోదు చేయండి. గణము ఆటోమేటిక్‌గా వస్తుంది.{" "}
        <strong>ప్రవర వివరాలు చూపించు</strong> క్లిక్ చేసి వివరాలు పొందండి. మీ డేటా బ్రౌజర్‌లోనే భద్రపరచబడుతుంది,{" "}
        మా సర్వర్లలో నిల్వ చేయబడదు. కాపీ, డౌన్లోడ్, ఆడియో విన్నుము, WhatsApp పంచుకోవడం సౌకర్యాలు ఉన్నాయి. మీ గోప్యతకు పూర్తి గౌరవం.
      </p>

      <PravarForm />

    {/*   <p className="max-w-md text-center text-sm text-[#4e342e] bg-yellow-100 px-6 py-4 rounded-lg shadow-md border border-yellow-300 leading-relaxed">
        గమనిక: ఈ అప్లికేషన్ ఏవైనా మీ వ్యక్తిగత సమాచారాన్ని మా సర్వర్‌లలో నిల్వ చేయలేదు. మీ వివరాలు మీ బ్రౌజర్‌లోని IndexedDB (ఉన్నతమైన లోకల్ స్టోరేజ్)లో మాత్రమే భద్రపరచబడతాయి. ఇది మీ ఫోన్ లేదా కంప్యూటర్‌లోనే ఉంటాయి మరియు మీ గోప్యతకు పూర్తి గౌరవం ఇవ్వబడుతుంది.
      </p> */}
    </main>
  );
}
