"use client";

// హోమ్ పేజీ పై భాగం: brand banner + జయంతి రోజుల్లో ప్రత్యేక ribbon.
// జయంతి ribbon: 19 నవంబర్ 2026 00:00 నుంచి 20 నవంబర్ 2026 23:59 వరకు (పరికర సమయం).
import { useEffect, useState } from "react";
import Link from "next/link";
import { BookmarkIcon, QuoteIcon, SunriseIcon, CalendarIcon } from "@yuktishaalaa/yuktai/icons";

type JayantiState = "today" | "yesterday" | null;

function jayantiState(now: Date): JayantiState {
  const d19 = new Date(2026, 10, 19, 0, 0, 0);
  const d20 = new Date(2026, 10, 20, 0, 0, 0);
  const d21 = new Date(2026, 10, 21, 0, 0, 0);
  if (now >= d19 && now < d20) return "today";
  if (now >= d20 && now < d21) return "yesterday";
  return null;
}

/** ShowHideSection ని తెరిచి, దాని దగ్గరికి scroll చేస్తుంది */
function openSection(id: string) {
  const btn = document.querySelector<HTMLButtonElement>(`button[aria-controls="${id}"]`);
  if (!btn) return;
  if (btn.getAttribute("aria-expanded") === "false") btn.click();
  setTimeout(() => btn.scrollIntoView({ behavior: "smooth", block: "start" }), 150);
}

export default function HeroBanner() {
  // సర్వర్‌లో తేదీ తెలియదు: పేజీ తెరిచాక మాత్రమే ribbon నిర్ణయం
  const [jayanti, setJayanti] = useState<JayantiState>(null);
  useEffect(() => setJayanti(jayantiState(new Date())), []);

  return (
    <header className="hero-banner" aria-labelledby="page-title">
      {jayanti && (
        <div className="hero-jayanti" role="note">
          <p className="hero-jayanti-kicker">
            {jayanti === "today" ? "ఈరోజు" : "నిన్న జరిగిన"} · కార్తీక శుక్ల దశమి
          </p>
          <p className="hero-jayanti-title">
            🙏 శ్రీ యాజ్ఞవల్క్య మహర్షి జయంతి
          </p>
          <div className="hero-jayanti-actions">
            <button type="button" onClick={() => openSection("yajnavalkya-namavali")}>
              <BookmarkIcon size={16} /> నామావళి (12 · 108)
            </button>
            <button type="button" onClick={() => openSection("yajnavalkya-ashtakam")}>
              <QuoteIcon size={16} /> అష్టకం
            </button>
          </div>
        </div>
      )}

      <div className="hero-main">
        <span className="hero-om" aria-hidden="true">ॐ</span>

        <h1 id="page-title" className="hero-title">
          వాజసనేయీ సంధ్యావందనం
        </h1>

        <p className="hero-motto">
          సంధ్యావందనం చేయండి — చేయించండి — ఉపదేశించండి.
        </p>

        <p className="hero-sub">
          యోగీశ్వర శ్రీ యాజ్ఞవల్క్య మహర్షి బోధించిన శుక్ల యజుర్వేద సంప్రదాయం —
          తెలుగులో, సులభంగా, ఆఫ్‌లైన్‌లో కూడా.
        </p>

        <div className="hero-actions">
          <Link href="/ritualsMantras/YajnavalkyaPrarthana" className="hero-btn hero-btn-primary">
            <SunriseIcon size={18} /> సంధ్యావందనం ప్రారంభించండి
          </Link>
          <a href="#today-title" className="hero-btn hero-btn-ghost">
            <CalendarIcon size={18} /> ఈరోజు పంచాంగం
          </a>
        </div>
      </div>
    </header>
  );
}
