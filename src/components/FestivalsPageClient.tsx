"use client";

// FestivalsPageClient.tsx
//
// All four festival-related sections, moved OFF the home landing page
// into their own dedicated page — the home page was accumulating too
// much (posters, radio, panchangam, reminders, tithi notices, AND four
// separate festival sections), contradicting the "keep the home page
// simple" principle from earlier in this project. Now reachable via
// its own menu entry instead of scrolling past everything else.

import { useEffect, useState } from "react";
import FestivalPosterSection from "@/components/FestivalPosterSection";
import MasaShivaratriSection from "@/components/MasaShivaratriSection";
import PurnimaSection from "@/components/PurnimaSection";
import AmavasyaSection from "@/components/AmavasyaSection";

type LocationData = { lat: number; lng: number; city?: string };
const LOCATION_KEY = "vsv_location";

export default function FestivalsPageClient() {
  const [location, setLocation] = useState<LocationData | null>(null);

  useEffect(() => {
    try {
      const raw = localStorage.getItem(LOCATION_KEY);
      if (raw) setLocation(JSON.parse(raw));
    } catch {}
  }, []);

  return (
    <main className="max-w-3xl mx-auto mt-8 px-4 pb-28">
      <header className="text-center mb-6">
        <h1 style={{ color: "var(--nav-bg)", fontWeight: 800, fontSize: "1.5rem", margin: 0 }}>
          పండుగల క్యాలెండర్
        </h1>
        <p style={{ color: "var(--text-muted)", fontSize: ".9rem", margin: ".4rem 0 0" }}>
          ఈ సంవత్సరం పండుగలు, ప్రతి నెలా వచ్చే తిథులు — అన్నీ ఒకే చోట
        </p>
      </header>

      <div className="mb-6">
        <FestivalPosterSection location={location} />
      </div>

      <div className="mb-6">
        <MasaShivaratriSection location={location} />
      </div>

      <div className="mb-6">
        <PurnimaSection location={location} />
      </div>

      <div className="mb-6">
        <AmavasyaSection location={location} />
      </div>
    </main>
  );
}