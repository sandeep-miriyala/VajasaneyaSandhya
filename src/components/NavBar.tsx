"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import Image from "next/image";
import React, { useState, useRef, useEffect } from "react";
import {
  Sun,
  BookOpen,
  Clock,
  CalendarDays,
  Menu,
  ArrowLeft,
  User,
  Sun as SunIcon,
  Moon as MoonIcon,
  Settings as SettingsIcon,
} from "lucide-react";

import { ritualsMantras } from "@/data/ritualsMantras";
import HamburgerIcon from "@/components/HamburgerIcon";
import { useThemeMode } from "@/components/ThemeModeContext";

/* ------------------ MENU DATA ------------------ */

const MAIN_TABS = [
  { key: "aarambham", label: "ఆరంభం", href: "/", icon: Sun },
];

const YOUR_TABS = [
  { key: "pravar", label: "ప్రవర", href: "/PravarForm", icon: BookOpen },
  { key: "panchangamu", label: "పంచాంగము", href: "/panchangamu", icon: CalendarDays },
  { key: "practicetracker", label: "అనుష్ఠానం", href: "/practicetracker", icon: Clock },
  { key: "KshetraSankalpa", label: "KshetraSankalpa", href: "/KshetraSankalpa", icon: Clock },
];

/* ✅ SILENT PRELOAD BASE ROUTES */
const SILENT_BASE_ROUTES = [
  "/",
  "/PravarForm",
  "/panchangamu",
  "/practicetracker",
  "/KshetraSankalpa",
];

type MobileView = "main" | "your" | "rituals";

/* ------------------ COMPONENT ------------------ */

export default function NavBar() {
  const pathname = usePathname() || "/";
  const ritualKeys = Object.keys(ritualsMantras);

  const [mobileOpen, setMobileOpen] = useState(false);
  const [mobileView, setMobileView] = useState<MobileView>("main");
  const [yourOpen, setYourOpen] = useState(false);
  const [ritualOpen, setRitualOpen] = useState(false);

  const yourRef = useRef<HTMLDivElement>(null);
  const ritualRef = useRef<HTMLDivElement>(null);

  const { mode, setMode } = useThemeMode();

  /* ---------- Close desktop dropdowns on outside click ---------- */
  useEffect(() => {
    function handleClickOutside(e: MouseEvent) {
      if (yourRef.current && !yourRef.current.contains(e.target as Node)) {
        setYourOpen(false);
      }
      if (ritualRef.current && !ritualRef.current.contains(e.target as Node)) {
        setRitualOpen(false);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  /* ---------- ✅ SILENT NAVBAR + RITUAL PRELOAD (ONE TIME) ---------- */
  useEffect(() => {
    if (!navigator.onLine) return;
    if (!("serviceWorker" in navigator)) return;

    const KEY = "navbar-preload-done";
    if (sessionStorage.getItem(KEY)) return;
    sessionStorage.setItem(KEY, "true");

    const ritualRoutes = ritualKeys.map(
      (k) => `/ritualsMantras/${k}`
    );

    const ALL_ROUTES = [
      ...SILENT_BASE_ROUTES,
      ...ritualRoutes,
    ];

    // wait for SW to activate
    setTimeout(() => {
      ALL_ROUTES.forEach((route) => {
        fetch(route).catch(() => {});
      });
    }, 2000);
  }, [ritualKeys]);

  const closeMobileMenu = () => {
    setMobileOpen(false);
    setMobileView("main");
  };

  return (
    <nav className="navbar">
      <div className="navbar-container">

        {/* LEFT: LOGO + THEME */}
        <div className="flex items-center gap-3">
          <Link href="/" className="flex items-center gap-2 p-2">
            <Image src="/icons/LogoStand.png" alt="Logo" width={48} height={34} priority />
            <span className="font-extrabold text-2xl tracking-wide" style={{ color: "#ffeb99" }}>
              వాజసనేయీ సంధ్యావందనం
            </span>
          </Link>
        </div>

        {/* RIGHT: DESKTOP MENU */}
        <div className="hidden md:flex right-items">
          {MAIN_TABS.map(tab => (
            <Link key={tab.key} href={tab.href} className="nav-btn">
              <tab.icon size={16} />
              {tab.label}
            </Link>
          ))}

          <div ref={ritualRef} className="relative">
            <button onClick={() => setRitualOpen(v => !v)} className="nav-btn">
              <Menu size={16} /> సంధ్యావందనం
            </button>

            {ritualOpen && (
              <div className="dropdown-menu scrollable-submenu">
                {ritualKeys.map(k => (
                  <Link
                    key={k}
                    href={`/ritualsMantras/${k}`}
                    onClick={() => setRitualOpen(false)}
                    className="dropdown-link"
                  >
                    <BookOpen size={14} /> {ritualsMantras[k].title}
                  </Link>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* MOBILE TOGGLE */}
        <button className="md:hidden p-2" onClick={() => setMobileOpen(v => !v)}>
          <HamburgerIcon open={mobileOpen} />
        </button>
      </div>

      {/* MOBILE MENU */}
      {mobileOpen && (
        <div className="md:hidden mobile-menu">
          <div className="p-4 mobile-menu-scroll">
            {ritualKeys.map(k => (
              <Link
                key={k}
                href={`/ritualsMantras/${k}`}
                onClick={closeMobileMenu}
                className="mobile-menu-item"
              >
                <BookOpen size={14} /> {ritualsMantras[k].title}
              </Link>
            ))}
          </div>
        </div>
      )}
    </nav>
  );
}
