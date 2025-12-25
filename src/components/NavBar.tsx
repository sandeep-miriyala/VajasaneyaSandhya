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
  CalendarDays,
  Menu,
  User,
  ChevronDown,
  ChevronLeft,
} from "lucide-react";
import { ritualsMantras } from "@/data/ritualsMantras";
import { useThemeMode } from "@/components/ThemeModeContext";

const MAIN_TABS = [
  { key: "aarambham", label: "ఆరంభం", href: "/", icon: Sun },
];

const YOUR_TABS = [
  { key: "pravarform", label: "ప్రవర", href: "/pravarform", icon: BookOpen },
  { key: "panchangamu", label: "పంచాంగము", href: "/panchangamu", icon: CalendarDays },
    { key: "panchangcalcaution", label: "పంచాంగం ఎలా పని చేస్తుంది", href: "/panchangcalcaution", icon: CalendarDays },
  { key: "practicetracker", label: "అనుష్ఠానం", href: "/practicetracker", icon: Clock },
  
  { key: "kshetrasankalpa", label: "క్షేత్ర సంకల్పం", href: "/kshetrasankalpa", icon: Clock },
  { key: "selftest", label: "స్వీయ పరీక్ష", href: "/selftest", icon: Sun },
];

const SILENT_BASE_ROUTES = [
  "/", "/pravarform", "/panchangamu", "/practicetracker", 
  "/kshetrasankalpa", "/selftest"
];

export default function NavBar() {
  const pathname = usePathname() || "/";
  const { mode, setMode } = useThemeMode();
  const ritualKeys = Object.keys(ritualsMantras);

  // Clean state management
  const [mobileOpen, setMobileOpen] = useState(false);
  const [mobileView, setMobileView] = useState<"main" | "your" | "rituals">("main");
  const [dropdowns, setDropdowns] = useState({
    your: false,
    rituals: false,
  });

  const containerRef = useRef<HTMLDivElement>(null);

  // Single outside click handler
  const handleClickOutside = useCallback((event: MouseEvent) => {
    if (containerRef.current && !containerRef.current.contains(event.target as Node)) {
      setDropdowns({ your: false, rituals: false });
    }
  }, []);

  useEffect(() => {
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, [handleClickOutside]);

  // Silent preload (optimized)
  useEffect(() => {
    if (!navigator.onLine || !("serviceWorker" in navigator)) return;
    
    const KEY = "navbar-preload-v1";
    if (sessionStorage.getItem(KEY)) return;
    
    sessionStorage.setItem(KEY, "true");
    
    const ritualRoutes = ritualKeys.slice(0, 10).map(k => `/ritualsMantras/${k}`);
    const allRoutes = [...SILENT_BASE_ROUTES, ...ritualRoutes];
    
    // Staggered preload
    setTimeout(() => {
      allRoutes.forEach((route, index) => {
        setTimeout(() => fetch(route).catch(() => {}), index * 100);
      });
    }, 1000);
  }, [ritualKeys]);

  const closeMobileMenu = useCallback(() => {
    setMobileOpen(false);
    setMobileView("main");
  }, []);

  const toggleDropdown = useCallback((type: 'your' | 'rituals') => {
    setDropdowns(prev => ({
      ...prev,
      [type]: !prev[type],
      [type === 'your' ? 'rituals' : 'your']: false, // Close other dropdown
    }));
  }, []);

  return (
    <nav className="navbar">
      <div className="navbar-container" ref={containerRef}>
        {/* Logo + Theme Toggle */}
        <div className="flex items-center gap-3">
          <Link href="/" className="flex items-center gap-2 p-2 rounded-lg hover:bg-white/10 transition-all">
            <Image
              src="/icons/LogoStand.png"
              alt="వాజసనేయీ సంధ్యావందనం"
              width={44}
              height={44}
              priority
              className="rounded-md shadow-sm"
            />
            <span 
              className="font-black text-xl tracking-tight bg-gradient-to-r from-yellow-400 to-orange-500 bg-clip-text text-transparent"
            >
              వాజసనేయీ సంధ్యావందనం
            </span>
          </Link>

          {/* Theme Toggle - Always visible */}
          <button
            type="button"
            onClick={() => setMode(mode === "dark" ? "light" : "dark")}
            className="p-2 rounded-full border border-yellow-400/30 hover:bg-yellow-400/20 transition-all"
            aria-label={`Switch to ${mode === "dark" ? "light" : "dark"} mode`}
          >
            {mode === "dark" ? (
              <Sun className="w-5 h-5 text-yellow-400" />
            ) : (
              <Moon className="w-5 h-5 text-yellow-400" />
            )}
          </button>
        </div>

        {/* Desktop Menu */}
        <div className="hidden md:flex items-center gap-2">
          {/* Main Tab */}
          {MAIN_TABS.map(tab => (
            <Link
              key={tab.key}
              href={tab.href}
              className={`nav-btn ${pathname === tab.href ? "nav-btn-active" : ""}`}
            >
              <tab.icon size={18} />
              <span>{tab.label}</span>
            </Link>
          ))}

          {/* Your Apps Dropdown */}
          <div className="relative">
            <button
              className="nav-btn flex items-center gap-1"
              onClick={() => toggleDropdown('your')}
            >
              <User size={18} />
              <span>మీవి</span>
              <ChevronDown 
                size={16} 
                className={`transition-transform duration-200 ${dropdowns.your ? 'rotate-180' : ''}`} 
              />
            </button>
            
            {dropdowns.your && (
              <div className="dropdown-menu">
                {YOUR_TABS.map(tab => (
                  <Link
                    key={tab.key}
                    href={tab.href}
                    onClick={() => setDropdowns(prev => ({ ...prev, your: false }))}
                    className={`dropdown-link flex items-center gap-2 p-3 ${
                      pathname === tab.href ? "bg-yellow-500/20 font-medium" : "hover:bg-yellow-500/10"
                    }`}
                  >
                    <tab.icon size={16} />
                    <span>{tab.label}</span>
                  </Link>
                ))}
              </div>
            )}
          </div>

          {/* Rituals Dropdown */}
          <div className="relative">
            <button
              className="nav-btn flex items-center gap-1"
              onClick={() => toggleDropdown('rituals')}
            >
              <Menu size={18} />
              <span>సంధ్యావందనం</span>
              <ChevronDown 
                size={16} 
                className={`transition-transform duration-200 ${dropdowns.rituals ? 'rotate-180' : ''}`} 
              />
            </button>
            
            {dropdowns.rituals && (
              <div className="dropdown-menu scrollable-submenu max-h-80 overflow-y-auto">
                {ritualKeys.slice(0, 15).map(k => (
                  <Link
                    key={k}
                    href={`/ritualsMantras/${k}`}
                    onClick={() => setDropdowns(prev => ({ ...prev, rituals: false }))}
                    className={`dropdown-link flex items-center gap-2 p-3 truncate ${
                      pathname === `/ritualsMantras/${k}` ? "bg-yellow-500/20 font-medium" : "hover:bg-yellow-500/10"
                    }`}
                  >
                    <BookOpen size={16} className="flex-shrink-0" />
                    <span className="truncate">{ritualsMantras[k].title}</span>
                  </Link>
                ))}
                {ritualKeys.length > 15 && (
                  <div className="px-3 py-2 text-xs text-gray-500 text-center border-t">
                    +{ritualKeys.length - 15} మరిన్ని...
                  </div>
                )}
              </div>
            )}
          </div>
        </div>

        {/* Mobile Toggle */}
        <button
          className="md:hidden p-2 rounded-lg hover:bg-white/10 transition-all"
          onClick={() => {
            setMobileOpen(prev => !prev);
            setMobileView("main");
          }}
        >
          <Menu className="w-6 h-6" />
        </button>
      </div>

      {/* Mobile Menu */}
      {mobileOpen && (
        <div className="md:hidden mobile-menu">
          {mobileView === "main" && (
            <div className="p-6 space-y-4">
              {/* Main */}
              <Link 
                href="/" 
                onClick={closeMobileMenu}
                className="mobile-menu-item flex items-center gap-4 p-4"
              >
                <Sun className="w-6 h-6" />
                <span className="text-lg font-semibold">ఆరంభం</span>
              </Link>

              {/* Your Apps */}
              <button 
                className="mobile-menu-item flex items-center gap-4 p-4 w-full text-left"
                onClick={() => setMobileView("your")}
              >
                <User className="w-6 h-6" />
                <span className="text-lg font-semibold">మీవి →</span>
              </button>

              {/* Rituals */}
              <button 
                className="mobile-menu-item flex items-center gap-4 p-4 w-full text-left"
                onClick={() => setMobileView("rituals")}
              >
                <Menu className="w-6 h-6" />
                <span className="text-lg font-semibold">సంధ్యావందనం →</span>
              </button>
            </div>
          )}

          {mobileView === "your" && (
            <div className="p-6 space-y-4 max-h-screen overflow-y-auto">
              <button 
                className="mobile-menu-item flex items-center gap-4 p-4 w-full text-left mb-4"
                onClick={() => setMobileView("main")}
              >
                <ChevronLeft className="w-6 h-6" />
                <span className="text-lg font-semibold">వెనక్కి</span>
              </button>
              {YOUR_TABS.map(tab => (
                <Link
                  key={tab.key}
                  href={tab.href}
                  onClick={closeMobileMenu}
                  className="mobile-menu-item flex items-center gap-4 p-4"
                >
                  <tab.icon className="w-6 h-6" />
                  <span className="text-lg font-semibold">{tab.label}</span>
                </Link>
              ))}
            </div>
          )}

          {mobileView === "rituals" && (
            <div className="p-6 space-y-2 max-h-screen overflow-y-auto">
              <button 
                className="mobile-menu-item flex items-center gap-4 p-4 w-full text-left mb-4"
                onClick={() => setMobileView("main")}
              >
                <ChevronLeft className="w-6 h-6" />
                <span className="text-lg font-semibold">వెనక్కి</span>
              </button>
              {ritualKeys.slice(0, 25).map(k => (
                <Link
                  key={k}
                  href={`/ritualsMantras/${k}`}
                  onClick={closeMobileMenu}
                  className="mobile-menu-item p-4 border-b border-white/10 hover:bg-white/10"
                >
                  <span className="text-base font-medium">{ritualsMantras[k].title}</span>
                </Link>
              ))}
              {ritualKeys.length > 25 && (
                <div className="p-4 text-center text-sm text-gray-400">
                  +{ritualKeys.length - 25} మరిన్ని...
                </div>
              )}
            </div>
          )}
        </div>
      )}
    </nav>
  );
}
