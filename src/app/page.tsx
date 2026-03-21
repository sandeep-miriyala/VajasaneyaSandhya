'use client';

import TabsSection from '@/components/TabsSection';
import { Typography } from '@mui/material';
import WbSunnyOutlinedIcon from '@mui/icons-material/WbSunnyOutlined';
import PanchangaCalendar from "@/components/PanchangaCard";

// ════════════════════════════════════════════
// PAGE
// ════════════════════════════════════════════
export default function HomePage() {
  return (
    <main
      role="main"
      aria-labelledby="page-title"
      className="max-w-3xl mx-auto mt-10 px-4 pb-16"
      data-testid="home-aarambham-hero"
    >
      {/* ── Header ── */}
      <header className="text-center mb-8">
        <Typography
          id="page-title"
          component="h1"
          variant="h4"
          className="flex items-center justify-center gap-2"
        >
          <WbSunnyOutlinedIcon aria-hidden="true" fontSize="large" />
          వాజసనేయీ సంధ్యావందనం
        </Typography>
        <Typography component="p" variant="body1" className="mt-2 text-gray-600">
          సంధ్యావందనం చేయండి — చేయించండి — ఉపదేశించండి.
        </Typography>
      </header>

      {/* ── Panchanga Calendar ── */}
      <div className="mb-8">
        <PanchangaCalendar />
      </div>

      {/* ── Divider ── */}
      <div className="flex items-center gap-3 mb-8">
        <div className="flex-1 h-px bg-gradient-to-r from-transparent via-amber-300 to-transparent" />
        <span className="text-amber-500 text-lg">🌅</span>
        <div className="flex-1 h-px bg-gradient-to-r from-transparent via-amber-300 to-transparent" />
      </div>

      {/* ── Sandhyavandanam Steps ── */}
      <section aria-label="Sandhyavandanam steps" role="region">
        <TabsSection />
      </section>
    </main>
  );
}