import PravarForm from "@/components/PravarForm";

export default function PravarsPage() {
  return (
    <main className="min-h-screen bg-yellow-50 p-6 flex flex-col items-center gap-8 max-w-3xl mx-auto">
      
      <p className="text-center text-[#4e342e] text-base leading-relaxed px-6 md:px-0">
        ఈ పేజీలో మీ పేరు, గొత్రం నమోదు చేయండి. గణము ఆటోమేటిక్‌గా వస్తుంది.{" "}
        <strong>ప్రవర వివరాలు చూపించు</strong> క్లిక్ చేసి వివరాలు పొందండి. మీ డేటా బ్రౌజర్‌లోనే భద్రపరచబడుతుంది,{" "}
        మా సర్వర్లలో నిల్వ చేయబడదు. కాపీ, డౌన్లోడ్, ఆడియో విన్నుము, WhatsApp పంచుకోవడం సౌకర్యాలు ఉన్నాయి. మీ గోప్యతకు పూర్తి గౌరవం.
      </p>

      <PravarForm />
    </main>
  );
}
