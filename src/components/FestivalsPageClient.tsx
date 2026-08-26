"use client";

import { useEffect, useState } from "react";
import FestivalPosterSection from "@/components/FestivalPosterSection";
import MasaShivaratriSection from "@/components/MasaShivaratriSection";
import PurnimaSection from "@/components/PurnimaSection";
import AmavasyaSection from "@/components/AmavasyaSection";

type LocationData = { lat: number; lng: number; city?: string };
const LOCATION_KEY = "vsv_location";

type TabKey = "festivals" | "shivaratri" | "purnima" | "amavasya";

interface TabOption {
  key: TabKey;
  label: string;
}

const TABS: TabOption[] = [
  { key: "festivals", label: "పండుగలు" },
  { key: "shivaratri", label: "మాస శివరాత్రి" },
  { key: "purnima", label: "పౌర్ణమి" },
  { key: "amavasya", label: "అమావాస్య" },
];

export default function FestivalsPageClient() {
  const [location, setLocation] = useState<LocationData | null>(null);
  const [activeTab, setActiveTab] = useState<TabKey>("festivals");

  useEffect(() => {
    try {
      const raw = localStorage.getItem(LOCATION_KEY);
      if (raw) setLocation(JSON.parse(raw));
    } catch {}
  }, []);

  return (
    <main className="max-w-3xl mx-auto mt-6 px-4 pb-28">
      {/* Header */}
      <header className="text-center mb-6">
        <h1 style={{ color: "var(--nav-bg)", fontWeight: 800, fontSize: "1.5rem", margin: 0 }}>
          పండుగల క్యాలెండర్
        </h1>
        <p style={{ color: "var(--text-muted)", fontSize: ".9rem", margin: ".4rem 0 0" }}>
          ఈ సంవత్సరం పండుగలు, ప్రతి నెలా వచ్చే తిథులు — అన్నీ ఒకే చోట
        </p>
      </header>

      {/* Navigation Tabs */}
      <div 
        className="flex items-center justify-between p-1.5 mb-6 rounded-2xl"
        style={{
          background: "var(--bg-subtle)",
          border: "1px solid var(--border-color)",
        }}
      >
        {TABS.map((tab) => {
          const isActive = activeTab === tab.key;
          return (
            <button
              key={tab.key}
              type="button"
              onClick={() => setActiveTab(tab.key)}
              className="flex-1 py-2 px-1 text-center rounded-xl text-xs sm:text-sm font-bold transition-all duration-200"
              style={{
                background: isActive ? "var(--nav-bg)" : "transparent",
                color: isActive ? "var(--text-onNav)" : "var(--text-muted)",
                boxShadow: isActive ? "0 2px 8px var(--shadow)" : "none",
                border: "none",
                cursor: "pointer",
              }}
            >
              {tab.label}
            </button>
          );
        })}
      </div>

      {/* Dynamic Tab Content */}
      <div className="tab-content">
        {activeTab === "festivals" && <FestivalPosterSection location={location} />}
        {activeTab === "shivaratri" && <MasaShivaratriSection location={location} />}
        {activeTab === "purnima" && <PurnimaSection location={location} />}
        {activeTab === "amavasya" && <AmavasyaSection location={location} />}
      </div>
    </main>
  );
}