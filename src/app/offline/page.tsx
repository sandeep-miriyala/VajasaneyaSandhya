// src/app/offline/page.tsx

export const dynamic = "force-static";

export default function OfflinePage() {
  return (
    <main className="min-h-screen flex items-center justify-center bg-[var(--bg-main)] text-[var(--text-main)] px-6">
      <div className="max-w-md w-full text-center space-y-4">
        <h1 className="text-2xl md:text-3xl font-bold">
          మీరు ప్రస్తుతం ఆఫ్‌లైన్‌లో ఉన్నారు
        </h1>

        <p className="opacity-90">
          ఈ పేజీకి ఇంటర్నెట్ అవసరం ఉంది.
        </p>

        <p className="text-sm opacity-80">
          ఇప్పటికే డౌన్‌లోడ్ అయిన మంత్రాలు, ఆడియోలు మరియు పేజీలు మాత్రం
          మీరు ఆఫ్‌లైన్‌లో కూడా చూడవచ్చు.
        </p>

        <div className="border-t border-[var(--error)]/30 pt-4"></div>

        <p className="italic text-sm opacity-85">
          సంధ్యావందనం చేయండి — చేయించండి — ఉపదేశించండి.
        </p>
      </div>
    </main>
  );
}
