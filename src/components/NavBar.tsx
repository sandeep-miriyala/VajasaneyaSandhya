"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import Image from "next/image";
import React, { useState, useRef, useEffect, useCallback } from "react";
import {
  Sun,
  Moon,
  BookOpen,
  Clock,
  Menu,
  User,
  ChevronDown,
} from "lucide-react";
import { ritualsMantras } from "@/data/ritualsMantras";
import { useThemeMode } from "@/components/ThemeModeContext";

/* ================= CONFIG ================= */

const MAIN_TABS = [
  { key: "aarambham", label: "ఆరంభం", href: "/", icon: Sun },
  { key: "research", label: "పరిశోధన", href: "/dedication", icon: BookOpen }, 
];

const YOUR_TABS = [
  { key: "pravarform", label: "ప్రవర", href: "/pravarform", icon: BookOpen },
  { key: "practicetracker", label: "అనుష్ఠానం", href: "/practicetracker", icon: Clock },
  { key: "kshetrasankalpa", label: "క్షేత్ర సంకల్పం", href: "/kshetrasankalpa", icon: Clock },
  { key: "QUIZ", label: "పరీక్ష", href: "/quiz", icon: Sun },
  { key: "Test", label: "e2E", href: "/selftest", icon: Clock },
];

const SILENT_BASE_ROUTES = [
  "/",
  "/pravarform",
  "/practicetracker",
  "/kshetrasankalpa",
  "/selftest",
  "/quiz",
];

/* ================= COMPONENT ================= */

export default function NavBar() {
  const pathname = usePathname() || "/";
  const { mode, setMode } = useThemeMode();
  const ritualKeys = Object.keys(ritualsMantras);

  const [mobileOpen, setMobileOpen] = useState(false);
  const [mobileView, setMobileView] =
    useState<"main" |"dedication" | "your" | "rituals">("main");

  const [dropdowns, setDropdowns] = useState({
    your: false,
    rituals: false,
  });

  const containerRef = useRef<HTMLDivElement>(null);

  /* ===== Outside click close ===== */
  const handleClickOutside = useCallback((event: MouseEvent) => {
    if (
      containerRef.current &&
      !containerRef.current.contains(event.target as Node)
    ) {
      setDropdowns({ your: false, rituals: false });
    }
  }, []);

  useEffect(() => {
    document.addEventListener("mousedown", handleClickOutside);
    return () =>
      document.removeEventListener("mousedown", handleClickOutside);
  }, [handleClickOutside]);

  /* ===== Silent preload ===== */
  useEffect(() => {
    if (!navigator.onLine || !("serviceWorker" in navigator)) return;

    const KEY = "navbar-preload-v1";
    if (sessionStorage.getItem(KEY)) return;
    sessionStorage.setItem(KEY, "true");

    const ritualRoutes = ritualKeys.slice(0, 10).map(
      (k) => `/ritualsMantras/${k}`
    );
    const allRoutes = [...SILENT_BASE_ROUTES, ...ritualRoutes];

    setTimeout(() => {
      allRoutes.forEach((route, i) => {
        setTimeout(() => fetch(route).catch(() => {}), i * 100);
      });
    }, 1000);
  }, [ritualKeys]);

  const closeMobileMenu = useCallback(() => {
    setMobileOpen(false);
    setMobileView("main");
  }, []);

  const toggleDropdown = useCallback(
    (type: "your" | "rituals") => {
      setDropdowns((prev) => ({
        ...prev,
        [type]: !prev[type],
        [type === "your" ? "rituals" : "your"]: false,
      }));
    },
    []
  );

  /* ================= JSX ================= */

  return (
    <nav className="navbar">
      <div className="navbar-container" ref={containerRef}>
        {/* Logo + Theme */}
        <div className="flex items-center gap-3">
          <Link
            href="/"
            className="flex items-center gap-2 p-2 rounded-lg hover:bg-white/10"
          >
            <Image
              src="/icons/LogoStand.png"
              alt="వాజసనేయీ సంధ్యావందనం"
              width={44}
              height={44}
              priority
              className="rounded-md"
            />
            <span className="font-black text-xl bg-gradient-to-r from-yellow-400 to-orange-500 bg-clip-text text-transparent">
              వాజసనేయీ సంధ్యావందనం
            </span>
          </Link>

          <button
            onClick={() => setMode(mode === "dark" ? "light" : "dark")}
            className="p-2 rounded-full border border-yellow-400/30 hover:bg-yellow-400/20"
          >
            {mode === "dark" ? (
              <Sun className="w-5 h-5 text-yellow-400" />
            ) : (
              <Moon className="w-5 h-5 text-yellow-400" />
            )}
          </button>
        </div>

        {/* ================= DESKTOP ================= */}
        <div className="hidden md:flex items-center gap-2">
          {MAIN_TABS.map((tab) => (
            <Link
              key={tab.key}
              href={tab.href}
              className={`nav-btn ${
                pathname === tab.href ? "nav-btn-active" : ""
              }`}
            >
              <tab.icon size={18} />
              <span>{tab.label}</span>
            </Link>
          ))}

          {/* Your */}
          <div className="relative">
            <button
              className="nav-btn flex items-center gap-1"
              onClick={() => toggleDropdown("your")}
            >
              <User size={18} />
              <span>మీవి</span>
              <ChevronDown
                size={16}
                className={dropdowns.your ? "rotate-180" : ""}
              />
            </button>

            {dropdowns.your && (
              <div className="dropdown-menu">
                {YOUR_TABS.map((tab) => (
                  <Link
                    key={tab.key}
                    href={tab.href}
                    onClick={() =>
                      setDropdowns({ your: false, rituals: false })
                    }
                    className="dropdown-link flex items-center gap-2 p-3"
                  >
                    <tab.icon size={16} />
                    {tab.label}
                  </Link>
                ))}
              </div>
            )}
          </div>

          {/* Rituals */}
          <div className="relative">
            <button
              className="nav-btn flex items-center gap-1"
              onClick={() => toggleDropdown("rituals")}
            >
              <Menu size={18} />
              <span>సంధ్యావందనం</span>
              <ChevronDown
                size={16}
                className={dropdowns.rituals ? "rotate-180" : ""}
              />
            </button>

            {dropdowns.rituals && (
              <div className="dropdown-menu max-h-80 overflow-y-auto">
                {ritualKeys.map((k) => (
                  <Link
                    key={k}
                    href={`/ritualsMantras/${k}`}
                    onClick={() =>
                      setDropdowns({ your: false, rituals: false })
                    }
                    className="dropdown-link flex items-center gap-2 p-3"
                  >
                    <BookOpen size={16} />
                    {ritualsMantras[k].title}
                  </Link>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* ================= MOBILE TOGGLE ================= */}
        <button
          className="md:hidden p-2"
          onClick={() => {
            setMobileOpen(!mobileOpen);
            setMobileView("main");
          }}
        >
          <Menu className="w-6 h-6" />
        </button>
      </div>

      {/* ================= MOBILE MENU ================= */}
      {mobileOpen && (
        <div className="md:hidden mobile-menu">
          {mobileView === "main" && (
            <div className="p-6 space-y-4">
              <Link
                href="/"
                onClick={closeMobileMenu}
                className="mobile-menu-item p-4"
              >
                ఆరంభం
              </Link>
                  
              <button
                className="mobile-menu-item p-4 w-full text-left"
                onClick={() => setMobileView("your")}
              >
                మీవి →
              </button>

              <button
                className="mobile-menu-item p-4 w-full text-left"
                onClick={() => setMobileView("rituals")}
              >
                సంధ్యావందనం →
              </button>
            </div>
          )}

          {mobileView === "your" && (
            <div className="p-6">
              <button
                className="mobile-menu-item p-4 mb-4"
                onClick={() => setMobileView("main")}
              >
                ← వెనక్కి
              </button>

              {YOUR_TABS.map((tab) => (
                <Link
                  key={tab.key}
                  href={tab.href}
                  onClick={closeMobileMenu}
                  className="mobile-menu-item p-4"
                >
                  {tab.label}
                </Link>
              ))}
            </div>
          )}

          {mobileView === "rituals" && (
            <div className="p-6 max-h-screen overflow-y-auto">
              <button
                className="mobile-menu-item p-4 mb-4"
                onClick={() => setMobileView("main")}
              >
                ← వెనక్కి
              </button>

              {ritualKeys.map((k) => (
                <Link
                  key={k}
                  href={`/ritualsMantras/${k}`}
                  onClick={closeMobileMenu}
                  className="mobile-menu-item p-4 border-b"
                >
                  {ritualsMantras[k].title}
                </Link>
              ))}
            </div>
          )}
            <Link
                href="/dedication"
                onClick={closeMobileMenu}
                className="mobile-menu-item p-4"
              >
                పరిశోధన
              </Link>
        </div>
      )}
    </nav>
  );
}
