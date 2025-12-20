import PravarForm from "@/components/PravarForm";

export default function PravarsPage() {
  return (
    <main
     className="min-h-screen bg-yellow-50 p-6 flex flex-col items-center gap-8 max-w-3xl
      mx-auto"  datat-testid="pravar-name-input">
      <p className="text-center text-[#4e342e] text-base leading-relaxed px-6 md:px-0"
      >
        ఈ పేజీలో మీ పేరు మరియు గోత్రం నమోదు చేయండి. గణము ఆటోమేటిక్‌గా వస్తుంది.{" "}
        <strong>“ప్రవర వివరాలు చూపించు”</strong> క్లిక్ చేసి వివరాలు చూడండి.  
        మీ డేటా పూర్తిగా <span className="font-bold">మీ బ్రౌజర్‌లోనే</span> భద్రపరచబడుతుంది —  
        మా సర్వర్‌లో ఎక్కడా నిల్వ చేయబడదు.  
        కాపీ, TXT డౌన్లోడ్, ఆడియో వినికిడి, WhatsApp షేర్ వంటి సౌకర్యాలు అందుబాటులో ఉన్నాయి.
      </p>

      <PravarForm />
    </main>
  );
}
