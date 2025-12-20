"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import Image from "next/image";
import React, { useState, useRef, useEffect } from "react";
import {
  Sun,
  Moon,
  BookOpen,
  Clock,
  CalendarDays,
  Menu,
  User,
} from "lucide-react";

import { ritualsMantras } from "@/data/ritualsMantras";
import HamburgerIcon from "@/components/HamburgerIcon";
import { useThemeMode } from "@/components/ThemeModeContext";

/* ------------------ MENU DATA ------------------ */

const MAIN_TABS = [
  { key: "aarambham", label: "ఆరంభం", href: "/", icon: Sun },
];

const YOUR_TABS = [
  { key: "pravarform", label: "ప్రవర", href: "/pravarform", icon: BookOpen },
  { key: "panchangamu", label: "పంచాంగము", href: "/panchangamu", icon: CalendarDays },
  { key: "practicetracker", label: "అనుష్ఠానం", href: "/practicetracker", icon: Clock },
  { key: "kshetrasankalpa", label: "kshetrasankalpa", href: "/kshetrasankalpa", icon: Clock },
  { key: "selftest", label: "సైట్ స్వీయ పరీక్ష", href: "/selftest", icon: Sun },
];

/* ✅ SILENT PRELOAD BASE ROUTES */
const SILENT_BASE_ROUTES = [
  "/",
  "/pravarform",
  "/panchangamu",
  "/practicetracker",
  "/kshetrasankalpa",
  "/selftest",
];

/* ------------------ COMPONENT ------------------ */

export default function NavBar() {
  const pathname = usePathname() || "/";
  const ritualKeys = Object.keys(ritualsMantras);

  const [mobileOpen, setMobileOpen] = useState(false);
  const [yourOpen, setYourOpen] = useState(false);
  const [ritualOpen, setRitualOpen] = useState(false);

  const yourRef = useRef<HTMLDivElement>(null);
  const ritualRef = useRef<HTMLDivElement>(null);

  const { mode, setMode } = useThemeMode();
  const [mobileView, setMobileView] = useState<"main" | "your" | "rituals">("main");

  /* ---------- Close dropdowns on outside click ---------- */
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

  /* ---------- ✅ SILENT PRELOAD (ONE TIME) ---------- */
  useEffect(() => {
    if (!navigator.onLine) return;
    if (!("serviceWorker" in navigator)) return;

    const KEY = "navbar-preload-done";
    if (sessionStorage.getItem(KEY)) return;
    sessionStorage.setItem(KEY, "true");

    const ritualRoutes = ritualKeys.map(k => `/ritualsMantras/${k}`);
    const ALL_ROUTES = [...SILENT_BASE_ROUTES, ...ritualRoutes];

    setTimeout(() => {
      ALL_ROUTES.forEach(route => {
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
        {/* LEFT: LOGO */}
        <div className="flex items-center gap-3">
          <Link
            href="/"
            className="flex items-center gap-2 p-2"
            data-testid="nav-logo-link"
          >
            <Image
              src="/icons/LogoStand.png"
              alt="Logo"
              width={48}
              height={34}
              priority
            />
            <span
              className="font-extrabold text-2xl tracking-wide"
              style={{ color: "#ffeb99" }}
            >
              వాజసనేయీ సంధ్యావందనం
            </span>
          </Link>

          {/* Theme toggle – visible on both desktop and mobile */}
          <button
            type="button"
            onClick={() => setMode(mode === "dark" ? "light" : "dark")}
            className="p-2 rounded-full border border-yellow-400/40 hover:bg-yellow-400/10 transition-colors"
            aria-label="థీమ్ మార్చు"
            data-testid="nav-theme-toggle"
          >
            {mode === "dark" ? (
              <Sun className="w-5 h-5 text-yellow-300" />
            ) : (
              <Moon className="w-5 h-5 text-yellow-300" />
            )}
          </button>
        </div>

        {/* DESKTOP MENU */}
        <div className="hidden md:flex right-items gap-2">
          {/* MAIN */}
          {MAIN_TABS.map(tab => (
            <Link
              key={tab.key}
              href={tab.href}
              className={`nav-btn ${pathname === tab.href ? "active" : ""}`}
              data-testid={`nav-main-${tab.key}`}
            >
              <tab.icon size={16} />
              {tab.label}
            </Link>
          ))}

          {/* YOUR */}
          <div ref={yourRef} className="relative">
            <button
              onClick={() => setYourOpen(v => !v)}
              className="nav-btn"
              data-testid="nav-your-menu-button"
            >
              <User size={16} /> మీవి
            </button>

            {yourOpen && (
              <div className="dropdown-menu" data-testid="nav-your-menu">
                {YOUR_TABS.map(tab => (
                  <Link
                    key={tab.key}
                    href={tab.href}
                    onClick={() => setYourOpen(false)}
                    className={`dropdown-link ${
                      pathname === tab.href ? "active" : ""
                    }`}
                    data-testid={`nav-your-${tab.key}`}
                  >
                    <tab.icon size={14} /> {tab.label}
                  </Link>
                ))}
              </div>
            )}
          </div>

          {/* RITUALS */}
          <div ref={ritualRef} className="relative">
            <button
              onClick={() => setRitualOpen(v => !v)}
              className="nav-btn"
              data-testid="nav-rituals-menu-button"
            >
              <Menu size={16} /> సంధ్యావందనం
            </button>

            {ritualOpen && (
              <div
                className="dropdown-menu scrollable-submenu"
                data-testid="nav-rituals-menu"
              >
                {ritualKeys.map(k => (
                  <Link
                    key={k}
                    href={`/ritualsMantras/${k}`}
                    onClick={() => setRitualOpen(false)}
                    className="dropdown-link"
                    data-testid={
                      k === "sandhyavandanam"
                        ? "nav-ritual-sandhyavandanam"
                        : `nav-ritual-${k}`
                    }
                  >
                    <BookOpen size={14} /> {ritualsMantras[k].title}
                  </Link>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* MOBILE TOGGLE */}
        <button
          className="md:hidden p-2"
          onClick={() => {
            setMobileOpen(v => !v);
            setMobileView("main");
          }}
          data-testid="nav-mobile-toggle"
        >
          <HamburgerIcon open={mobileOpen} />
        </button>
      </div>

      {/* MOBILE MENU */}
      {mobileOpen && (
        <div
          className="md:hidden mobile-menu p-4"
          data-testid="nav-mobile-menu"
        >
          {mobileView === "main" && (
            <div className="space-y-3">
              {MAIN_TABS.map(tab => (
                <Link
                  key={tab.key}
                  href={tab.href}
                  onClick={closeMobileMenu}
                  className="mobile-menu-item"
                  data-testid={`nav-mobile-main-${tab.key}`}
                >
                  {tab.label}
                </Link>
              ))}

              <button
                className="mobile-menu-item text-left"
                onClick={() => setMobileView("your")}
                data-testid="nav-mobile-your-switch"
              >
                మీవి →
              </button>

              <button
                className="mobile-menu-item text-left"
                onClick={() => setMobileView("rituals")}
                data-testid="nav-mobile-rituals-switch"
              >
                సంధ్యావందనం →
              </button>
            </div>
          )}

          {mobileView === "your" && (
            <div className="space-y-3">
              <button
                onClick={() => setMobileView("main")}
                className="mobile-menu-item text-left"
                data-testid="nav-mobile-your-back"
              >
                ← Back
              </button>

              {YOUR_TABS.map(tab => (
                <Link
                  key={tab.key}
                  href={tab.href}
                  onClick={closeMobileMenu}
                  className="mobile-menu-item"
                  data-testid={`nav-mobile-your-${tab.key}`}
                >
                  {tab.label}
                </Link>
              ))}
            </div>
          )}

          {mobileView === "rituals" && (
            <div className="space-y-3">
              <button
                onClick={() => setMobileView("main")}
                className="mobile-menu-item text-left"
                data-testid="nav-mobile-rituals-back"
              >
                ← Back
              </button>

              {ritualKeys.map(k => (
                <Link
                  key={k}
                  href={`/ritualsMantras/${k}`}
                  onClick={closeMobileMenu}
                  className="mobile-menu-item"
                  data-testid={`nav-mobile-ritual-${k}`}
                >
                  {ritualsMantras[k].title}
                </Link>
              ))}
            </div>
          )}
        </div>
      )}
    </nav>
  );
}
