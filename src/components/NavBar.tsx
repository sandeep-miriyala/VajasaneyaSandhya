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

  const closeMobileMenu = () => {
    setMobileOpen(false);
    setMobileView("main");
  };

  return (
    <nav className="navbar">
      <div className="navbar-container">

        {/* LEFT: LOGO + THEME */}
        <div className="flex items-center gap-3">

          {/* LOGO */}
          <Link href="/" className="flex items-center gap-2 p-2">
            <Image
              src="/icons/LogoStand.png"
              alt="Logo"
              width={48}
              height={34}
              priority
            />
            <span
              className="font-extrabold text-2xl tracking-wide"
              style={{
                color: "#ffeb99",
                textShadow: "0 0 4px rgba(0,0,0,0.6)",
              }}
            >
              వాజసనేయీ సంధ్యావందనం
            </span>
          </Link>

          {/* 🌗 THEME TOGGLE (Desktop only) */}
          <div className="hidden md:flex items-center gap-1">
            <button
              onClick={() => setMode("auto")}
              title="Auto (System)"
              className={`nav-btn p-2 ${mode === "auto" ? "bg-yellow-300 text-black" : ""}`}
            >
              <SettingsIcon size={16} />
            </button>

            <button
              onClick={() => setMode("light")}
              title="Light Mode"
              className={`nav-btn p-2 ${mode === "light" ? "bg-yellow-300 text-black" : ""}`}
            >
              <SunIcon size={16} />
            </button>

            <button
              onClick={() => setMode("dark")}
              title="Dark Mode"
              className={`nav-btn p-2 ${mode === "dark" ? "bg-yellow-300 text-black" : ""}`}
            >
              <MoonIcon size={16} />
            </button>
          </div>
        </div>

        {/* RIGHT: DESKTOP MENU */}
        <div className="hidden md:flex right-items">

          {/* HOME */}
          {MAIN_TABS.map(tab => {
            const Icon = tab.icon;
            return (
              <Link
                key={tab.key}
                href={tab.href}
                className={`nav-btn ${pathname === tab.href ? "bg-yellow-200 text-black" : ""}`}
              >
                <Icon size={16} />
                {tab.label}
              </Link>
            );
          })}

          {/* YOUR MENU */}
          <div ref={yourRef} className="relative">
            <button onClick={() => setYourOpen(v => !v)} className="nav-btn">
              <User size={16} />
              సద్వినియోగం
            </button>

            {yourOpen && (
              <div className="dropdown-menu">
                {YOUR_TABS.map(tab => {
                  const Icon = tab.icon;
                  return (
                    <Link
                      key={tab.key}
                      href={tab.href}
                      onClick={() => setYourOpen(false)}
                      className="dropdown-link flex items-center gap-2"
                    >
                      <Icon size={14} />
                      {tab.label}
                    </Link>
                  );
                })}
              </div>
            )}
          </div>

          {/* RITUALS */}
          <div ref={ritualRef} className="relative">
            <button onClick={() => setRitualOpen(v => !v)} className="nav-btn">
              <Menu size={16} />
              సంధ్యావందనం
            </button>

            {ritualOpen && (
              <div className="dropdown-menu scrollable-submenu">
                {ritualKeys.map(k => (
                  <Link
                    key={k}
                    href={`/ritualsMantras/${k}`}
                    onClick={() => setRitualOpen(false)}
                    className="dropdown-link flex items-center gap-2"
                  >
                    <BookOpen size={14} />
                    {ritualsMantras[k].title}
                  </Link>
                ))}
              </div>
            )}
          </div>
        </div>
{/* 🌗 MOBILE THEME TOGGLE (visible only on mobile) */}
<div className="flex md:hidden items-center gap-1">
  <button
    onClick={() => setMode("auto")}
    className={`nav-btn p-2 ${mode === "auto" ? "bg-yellow-300 text-black" : ""}`}
    title="Auto"
  >
    <SettingsIcon size={16} />
  </button>

  <button
    onClick={() => setMode("light")}
    className={`nav-btn p-2 ${mode === "light" ? "bg-yellow-300 text-black" : ""}`}
    title="Light"
  >
    <SunIcon size={16} />
  </button>

  <button
    onClick={() => setMode("dark")}
    className={`nav-btn p-2 ${mode === "dark" ? "bg-yellow-300 text-black" : ""}`}
    title="Dark"
  >
    <MoonIcon size={16} />
  </button>
</div>

        {/* MOBILE TOGGLE */}
        <button
          className="md:hidden p-2"
          onClick={() => setMobileOpen(v => !v)}
          aria-label="Toggle menu"
        >
          <HamburgerIcon open={mobileOpen} />
        </button>
      </div>

      {/* ---------------- MOBILE MENU (UNCHANGED) ---------------- */}
      {mobileOpen && (
        <div className="md:hidden mobile-menu">
          <div className="flex items-center gap-2 p-4 border-b">
            {mobileView !== "main" && (
              <button onClick={() => setMobileView("main")}>
                <ArrowLeft />
              </button>
            )}
            <span className="font-bold">
              {mobileView === "main"
                ? "మెనూ"
                : mobileView === "your"
                ? "సద్వినియోగం"
                : "సంధ్యావందనం"}
            </span>
          </div>

          {mobileView === "main" && (
            <div className="p-4 space-y-2">
              {MAIN_TABS.map(tab => {
                const Icon = tab.icon;
                return (
                  <Link
                    key={tab.key}
                    href={tab.href}
                    onClick={closeMobileMenu}
                    className="mobile-menu-item"
                  >
                    <Icon size={18} />
                    {tab.label}
                  </Link>
                );
              })}

              <button onClick={() => setMobileView("your")} className="mobile-menu-item">
                <User size={18} />
                సద్వినియోగం
              </button>

              <button onClick={() => setMobileView("rituals")} className="mobile-menu-item">
                <BookOpen size={18} />
                సంధ్యావందనం
              </button>
            </div>
          )}

          {mobileView === "your" && (
            <div className="p-4 space-y-2">
              {YOUR_TABS.map(tab => {
                const Icon = tab.icon;
                return (
                  <Link
                    key={tab.key}
                    href={tab.href}
                    onClick={closeMobileMenu}
                    className="mobile-menu-item"
                  >
                    <Icon size={16} />
                    {tab.label}
                  </Link>
                );
              })}
            </div>
          )}

          {mobileView === "rituals" && (
            <div className="p-4 mobile-menu-scroll">
              {ritualKeys.map(k => (
                <Link
                  key={k}
                  href={`/ritualsMantras/${k}`}
                  onClick={closeMobileMenu}
                  className="mobile-menu-item"
                >
                  <BookOpen size={14} />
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
