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
  ArrowLeft,
} from "lucide-react";

import { ritualsMantras } from "@/data/ritualsMantras";
import HamburgerIcon from "@/components/HamburgerIcon";

/* ------------------ MENU DATA ------------------ */

const MAIN_TABS = [
  { key: "home", label: "Home", href: "/", icon: Sun },
];

const YOUR_TABS = [
  { key: "pravar", label: "ప్రవర", href: "/PravarForm", icon: BookOpen },
  { key: "panchangamu", label: "పంచాంగము", href: "/panchangamu", icon: CalendarDays },
  { key: "practicetracker", label: "అనుష్ఠానం", href: "/practicetracker", icon: Clock },
];

type MobileView = "main" | "rituals";

/* ------------------ COMPONENT ------------------ */

export default function NavBar() {
  const pathname = usePathname() || "/";
  const ritualKeys = Object.keys(ritualsMantras);

  const [mobileOpen, setMobileOpen] = useState(false);
  const [mobileView, setMobileView] = useState<MobileView>("main");

  const [ritualOpen, setRitualOpen] = useState(false);
  const [theme, setTheme] = useState<"light" | "dark">("light");

  const ritualRef = useRef<HTMLDivElement>(null);

  /* ---------- Restore Theme ---------- */
  useEffect(() => {
    const saved = localStorage.getItem("theme") as "light" | "dark" | null;
    const t = saved ?? "light";
    setTheme(t);
    document.documentElement.setAttribute("data-theme", t);
  }, []);

  const toggleTheme = () => {
    const next = theme === "light" ? "dark" : "light";
    setTheme(next);
    document.documentElement.setAttribute("data-theme", next);
    localStorage.setItem("theme", next);
  };

  /* ---------- Close dropdown on outside click (Desktop) ---------- */
  useEffect(() => {
    function handleClickOutside(e: MouseEvent) {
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

        {/* LOGO */}
        <Link href="/" className="flex items-center gap-2 p-2">
          <Image src="/icons/LogoStand.png" alt="Logo" width={48} height={34} />
          <span className="font-bold text-xl text-[#b45309]">
            వాజసనేయీ సంధ్యావందనం
          </span>
        </Link>

        {/* DESKTOP MENU */}
        <div className="hidden md:flex right-items">

          {/* THEME FIRST */}
          <button onClick={toggleTheme} className="nav-btn">
            {theme === "light" ? <Moon size={16} /> : <Sun size={16} />}
          </button>

          {/* HOME */}
          {MAIN_TABS.map(tab => {
            const Icon = tab.icon;
            return (
              <Link
                key={tab.key}
                href={tab.href}
                className={`nav-btn ${pathname === tab.href ? "bg-yellow-200" : ""}`}
              >
                <Icon size={16} />
                {tab.label}
              </Link>
            );
          })}

          {/* RITUALS (DESKTOP DROPDOWN) */}
          <div ref={ritualRef} className="relative">
            <button
              onClick={() => setRitualOpen(v => !v)}
              className="nav-btn"
            >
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
                    <BookOpen size={14} />
                    {ritualsMantras[k].title}
                  </Link>
                ))}
              </div>
            )}
          </div>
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

      {/* ---------------- MOBILE MENU ---------------- */}
      {mobileOpen && (
        <div className="md:hidden mobile-menu">

          {/* HEADER */}
          <div className="flex items-center gap-2 p-4 border-b">
            {mobileView !== "main" && (
              <button onClick={() => setMobileView("main")}>
                <ArrowLeft />
              </button>
            )}
            <span className="font-bold">
              {mobileView === "main" ? "మెనూ" : "సంధ్యావందనం"}
            </span>
          </div>

          {/* MAIN VIEW */}
          {mobileView === "main" && (
            <div className="p-4 space-y-2">

              <button
                onClick={toggleTheme}
                className="mobile-menu-item justify-center"
              >
                {theme === "light" ? <Moon size={16} /> : <Sun size={16} />}
                {theme === "light" ? "Dark Mode" : "Light Mode"}
              </button>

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

              <button
                onClick={() => setMobileView("rituals")}
                className="mobile-menu-item"
              >
                <BookOpen size={18} />
                సంధ్యావందనం
              </button>
            </div>
          )}

          {/* RITUALS VIEW */}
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
