"use client";

import React, { useState, useEffect, useMemo, useRef } from "react";
import { Speed as SpeedIcon } from "../lib/yuktai-icons";
import { SunriseIcon, SunIcon, SunsetIcon, MoonIcon } from "@yuktishaalaa/yuktai/icons";
import { usePathname } from "next/navigation";

const SANDHYA_PERIODS: { start: number; end: number; label: string; Icon: React.ComponentType<{ size?: number }> }[] = [
  { start: 4,  end: 11, label: "ప్రాతః", Icon: SunriseIcon },
  { start: 11, end: 16, label: "మాధ్యాహ్నిక", Icon: SunIcon },
  { start: 16, end: 20, label: "సాయంత్ర", Icon: SunsetIcon },
  { start: 20, end: 4,  label: "రాత్రి", Icon: MoonIcon }, // wraps past midnight
];

function getSandhyaPeriod(date: Date) {
  const h = date.getHours();
  return SANDHYA_PERIODS.find(({ start, end }) => (start < end ? h >= start && h < end : h >= start || h < end));
}

function getSandhyaLabel(date: Date) {
  const h = date.getHours();
  const period = SANDHYA_PERIODS.find(({ start, end }) =>
    start < end ? h >= start && h < end : h >= start || h < end
  );
  return period?.label ?? "";
}

const FOOTER_LINKS = [
  { href: "/ritualsMantras/YajnavalkyaPrarthana", label: "సంధ్యావందనం" },
  { href: "/panchangamu", label: "నేటి పంచాంగం" },
  { href: "/calendar", label: "10 సం. క్యాలెండర్" },
  { href: "/festivals", label: "పండుగలు" },
  { href: "/practicetracker", label: "సాధన ట్రాకర్" },
  { href: "/pravarform", label: "ప్రవర" },
  { href: "/tithulu", label: "మన తిథులు" },
];

/** Build సమయం (next.config.js) — Vercel లో ప్రతి deploy కి మారుతుంది */
const BUILD_TIME = process.env.NEXT_PUBLIC_BUILD_TIME ?? "";

function formatPublished(iso: string): string {
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return "";
  const date = d.toLocaleDateString("te-IN", { day: "numeric", month: "long", year: "numeric" });
  const h = d.getHours();
  const suf = h < 4 ? "రా" : h < 12 ? "ఉ" : h < 16 ? "మ" : h < 19 ? "సా" : "రా";
  return `${date}, ${suf} ${String(h % 12 || 12).padStart(2, "0")}:${String(d.getMinutes()).padStart(2, "0")}`;
}

const LOAD_THRESHOLDS_MS = { fast: 500, ok: 1500 };

function loadColor(ms: number): "success" | "warning" | "error" {
  if (ms < LOAD_THRESHOLDS_MS.fast) return "success";
  if (ms < LOAD_THRESHOLDS_MS.ok) return "warning";
  return "error";
}

function formatLoadMs(ms: number) {
  return ms < 1000 ? `${ms}ms` : `${(ms / 1000).toFixed(1)}s`;
}

const Footer: React.FC = () => {
  const pathname = usePathname();

  const [now,       setNow]       = useState<Date | null>(null);
  const [loadMs,    setLoadMs]    = useState<number | null>(null);
  const [measuring, setMeasuring] = useState(false);

  const startRef      = useRef<number | null>(null);
  const isFirstRender  = useRef(true);

  // clock — update on the minute, synced to wall-clock boundaries
  useEffect(() => {
    setNow(new Date());

    let interval: ReturnType<typeof setInterval>;
    const msToNextMinute = 60000 - (Date.now() % 60000);

    const timeout = setTimeout(() => {
      setNow(new Date());
      interval = setInterval(() => setNow(new Date()), 60000);
    }, msToNextMinute);

    return () => {
      clearTimeout(timeout);
      if (interval) clearInterval(interval);
    };
  }, []);

  // load timing: first render uses Navigation Timing; later runs are
  // route-change measurements. Merged into one effect so they can't race.
  useEffect(() => {
    if (isFirstRender.current) {
      isFirstRender.current = false;
      const nav = performance.getEntriesByType("navigation")[0] as
        | PerformanceNavigationTiming
        | undefined;
      if (nav?.domInteractive) {
        setLoadMs(Math.round(nav.domInteractive));
      }
      return;
    }

    startRef.current = performance.now();
    setMeasuring(true);
    setLoadMs(null);
  }, [pathname]);

  useEffect(() => {
    if (!measuring || startRef.current === null) return;
    const raf = requestAnimationFrame(() => {
      setLoadMs(Math.round(performance.now() - (startRef.current ?? 0)));
      setMeasuring(false);
    });
    return () => cancelAnimationFrame(raf);
  }, [measuring]);

  const sandhya = useMemo(() => (now ? getSandhyaLabel(now) : ""), [now]);
  // పరికర సమయ మండలంలో చూపించాలి కాబట్టి mount అయ్యాకే
  const published = useMemo(() => (now && BUILD_TIME ? formatPublished(BUILD_TIME) : ""), [now]);

  const loadLabel = measuring
    ? "…"
    : loadMs !== null
      ? formatLoadMs(loadMs)
      : null;

  if (!now) return null;

  return (
    <footer className="site-footer" data-own-size>
      <div className="site-footer-inner">
        <div className="site-footer-brand">
          <p className="site-footer-name">వాజసనేయీ సంధ్యావందనం</p>
          <p className="site-footer-motto">సంధ్యావందనం చేయండి — చేయించండి — ఉపదేశించండి</p>
          <p className="site-footer-free">ఉచితం · ప్రకటనలు లేవు · మీ వివరాలు మీ పరికరంలోనే</p>
        </div>

        <nav className="site-footer-links" aria-label="ముఖ్య పేజీలు">
          {FOOTER_LINKS.map((l) => (
            <a key={l.href} href={l.href}>{l.label}</a>
          ))}
        </nav>

        <div className="site-footer-meta">
          {published && (
            <p>
              చివరి నవీకరణ: <time dateTime={BUILD_TIME}>{published}</time>
            </p>
          )}
          <p className="site-footer-row">
            <span className="site-footer-sandhya">
              {now && (() => { const P = getSandhyaPeriod(now); return P ? <P.Icon size={15} /> : null; })()} {sandhya} సంధ్య
            </span>
            {loadLabel && (
              <span
                className={`site-footer-load is-${measuring || loadMs === null ? "default" : loadColor(loadMs)}`}
                title="ఈ పేజీ తెరుచుకోవడానికి పట్టిన సమయం"
                aria-label={`పేజీ లోడ్ సమయం: ${loadLabel}`}
              >
                <SpeedIcon sx={{ fontSize: 13 }} /> {loadLabel}
              </span>
            )}
          </p>
          <p>
            © {now.getFullYear()} · <a href="https://www.npmjs.com/package/@yuktishaalaa/yuktai" target="_blank" rel="noopener noreferrer">YuktAI</a> తో నిర్మించబడింది · <a href="/techstack">సాంకేతికత</a>
          </p>
        </div>
      </div>
    </footer>
  );
};

export default Footer;