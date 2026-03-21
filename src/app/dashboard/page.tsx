// src/app/dashboard/page.tsx
// ✅ Server Component — metadata ఇక్కడే, dynamic import వద్దు

import type { Metadata } from "next";
import { Suspense } from "react";
import SandhyaDashboard from "@/components/SandhyaDashboard";

// ══════════════════════════════════════════════
// SEO Meta Tags
// ══════════════════════════════════════════════
export const metadata: Metadata = {
  title: "వాజసనేయీ సంధ్యావందనం | Vājasaneyī Sandhyāvandanam",
  description:
    "శుక్ల యజుర్వేద సంధ్యావందనం — తెలుగులో పూర్తి మంత్రాలు, స్వరాలతో. ప్రాతః, మాధ్యాహ్నిక, సాయం సంధ్యలు. PWA — ఆఫ్‌లైన్‌లో కూడా పని చేస్తుంది.",
  keywords: ["సంధ్యావందనం","Sandhyavandanam","శుక్ల యజుర్వేదం","గాయత్రీ మంత్రం","తెలుగు మంత్రాలు","వాజసనేయీ"],
  authors: [{ name: "సందీప్ మిరియాల", url: "https://vajasaneyasandhya.vercel.app" }],
  openGraph: {
    title: "వాజసనేయీ సంధ్యావందనం",
    description: "సంధ్యావందనం చేయండి — చేయించండి — ఉపదేశించండి 🌅",
    url: "https://vajasaneyasandhya.vercel.app",
    siteName: "వాజసనేయీ సంధ్యావందనం",
    images: [{ url: "/icons/LogoStand.png", width: 512, height: 512, alt: "వాజసనేయీ సంధ్యావందనం" }],
    locale: "te_IN",
    type: "website",
  },
  twitter: {
    card: "summary",
    title: "వాజసనేయీ సంధ్యావందనం",
    description: "సంధ్యావందనం చేయండి — చేయించండి — ఉపదేశించండి 🌅",
    images: ["/icons/LogoStand.png"],
  },
  manifest: "/manifest.json",
  appleWebApp: { capable: true, statusBarStyle: "default", title: "సంధ్యావందనం" },
  robots: { index: true, follow: true },
};

// ══════════════════════════════════════════════
// Skeleton — Suspense fallback గా
// ══════════════════════════════════════════════
function DashboardSkeleton() {
  return (
    <div className="min-h-screen py-6 px-4"
      style={{ background: "linear-gradient(160deg,#fdf4ff 0%,#fff7ed 50%,#f0fdf4 100%)" }}>
      <div className="max-w-md mx-auto space-y-4">
        <div className="text-center py-2">
          <div className="text-4xl mb-2">🕉️</div>
          <div className="h-7 bg-gray-200 rounded-xl w-3/4 mx-auto animate-pulse" />
          <div className="h-4 bg-gray-100 rounded-lg w-1/2 mx-auto mt-2 animate-pulse" />
        </div>
        <div className="grid grid-cols-3 gap-3">
          {[1,2,3].map(i => (
            <div key={i} className="rounded-2xl bg-white border border-gray-100 p-3 text-center">
              <div className="h-7 bg-gray-200 rounded-lg w-1/2 mx-auto animate-pulse mb-1" />
              <div className="h-3 bg-gray-100 rounded w-3/4 mx-auto animate-pulse" />
            </div>
          ))}
        </div>
        <div className="rounded-3xl h-44 animate-pulse"
          style={{ background: "linear-gradient(135deg,#1a0533,#c2410c)", opacity: 0.3 }} />
        <div className="rounded-3xl bg-white border border-orange-100 h-52 animate-pulse" />
        <div className="rounded-3xl bg-white border border-gray-100 h-40 animate-pulse" />
        <div className="rounded-3xl bg-white border border-violet-100 h-32 animate-pulse" />
      </div>
    </div>
  );
}

// ══════════════════════════════════════════════
// PAGE
// ✅ SandhyaDashboard లో "use client" ఉంది కాబట్టి
//    ఇక్కడ dynamic() అక్కర్లేదు — Suspense చాలు
// ══════════════════════════════════════════════
export default function DashboardPage() {
  return (
    <>
      {/* Google Rich Results */}
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify({
            "@context": "https://schema.org",
            "@type": "WebApplication",
            name: "వాజసనేయీ సంధ్యావందనం",
            description: "శుక్ల యజుర్వేద సంధ్యావందనం — తెలుగులో పూర్తి మంత్రాలు",
            url: "https://vajasaneyasandhya.vercel.app",
            applicationCategory: "ReligiousApplication",
            operatingSystem: "Any",
            inLanguage: ["te", "en"],
            author: { "@type": "Person", name: "సందీప్ మిరియాల" },
            offers: { "@type": "Offer", price: "0", priceCurrency: "INR" },
          }),
        }}
      />

      {/* Suspense — loading skeleton చూపిస్తుంది */}
      <Suspense fallback={<DashboardSkeleton />}>
        <SandhyaDashboard />
      </Suspense>
    </>
  );
}