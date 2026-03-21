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
import { shuklaYajurveda } from "@/data/veda/shuklayajurveda";
import { useThemeMode } from "@/components/ThemeModeContext";
import { MessageCircle } from "lucide-react";


/* ================= CONFIG ================= */

const MAIN_TABS = [
  { key: "aarambham", label: "ఆరంభం", href: "/", icon: Sun },
    
  { key: "research", label: "dashboard", href: "/dashboard", icon: BookOpen },
  { key: "research", label: "పరిశోధన", href: "/dedication", icon: BookOpen },
];

const YOUR_TABS = [
  { key: "pravarform", label: "ప్రవర", href: "/pravarform", icon: BookOpen },
  { key: "practicetracker", label: "అనుష్ఠానం", href: "/practicetracker", icon: Clock },
  { key: "kshetrasankalpa", label: "క్షేత్ర సంకల్పం", href: "/kshetrasankalpa", icon: Clock },
  { key: "QUIZ", label: "పరీక్ష", href: "/quiz", icon: Sun },
  { key: "Test", label: "e2E", href: "/selftest", icon: Clock },
];

export default function NavBar() {
  const pathname = usePathname() || "/";
  const { mode, setMode } = useThemeMode();

  const ritualKeys = Object.keys(ritualsMantras);
  const generalKeys = Object.keys(shuklaYajurveda);

  const [mobileOpen, setMobileOpen] = useState(false);
  const [mobileView, setMobileView] =
    useState<"main" | "your" | "rituals" | "general">("main");

  const [dropdowns, setDropdowns] = useState({
    your: false,
    rituals: false,
    general: false,
  });

  const containerRef = useRef<HTMLDivElement>(null);

  /* ===== Outside click close ===== */
  const handleClickOutside = useCallback((event: MouseEvent) => {
    if (
      containerRef.current &&
      !containerRef.current.contains(event.target as Node)
    ) {
      setDropdowns({ your: false, rituals: false, general: false });
    }
  }, []);

  useEffect(() => {
    document.addEventListener("mousedown", handleClickOutside);
    return () =>
      document.removeEventListener("mousedown", handleClickOutside);
  }, [handleClickOutside]);

  /* ===== Dropdown Toggle ===== */
  const toggleDropdown = useCallback(
    (type: "your" | "rituals" | "general") => {
      setDropdowns({
        your: type === "your" ? !dropdowns.your : false,
        rituals: type === "rituals" ? !dropdowns.rituals : false,
        general: type === "general" ? !dropdowns.general : false,
      });
    },
    [dropdowns]
  );

  const closeMobileMenu = () => {
    setMobileOpen(false);
    setMobileView("main");
  };

  return (
    <nav className="navbar">
      <div className="navbar-container" ref={containerRef}>
        {/* Logo */}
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
            className="p-2 rounded-full border border-yellow-400/30"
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

          {/* YOUR */}
          <div className="relative">
            <button
              className="nav-btn flex items-center gap-1"
              onClick={() => toggleDropdown("your")}
            >
              <User size={18} />
              <span>మీవి</span>
              <ChevronDown size={16} />
            </button>

            {dropdowns.your && (
              <div className="dropdown-menu">
                {YOUR_TABS.map((tab) => (
                  <Link
                    key={tab.key}
                    href={tab.href}
                    onClick={() =>
                      setDropdowns({ your: false, rituals: false, general: false })
                    }
                    className="dropdown-link p-3 flex items-center gap-2"
                  >
                    <tab.icon size={16} />
                    {tab.label}
                  </Link>
                ))}
              </div>
            )}
          </div>



          {/* RITUALS */}
          <div className="relative">
            <button
              className="nav-btn flex items-center gap-1"
              onClick={() => toggleDropdown("rituals")}
            >
              <Menu size={18} />
              <span>సంధ్యావందనం</span>
              <ChevronDown size={16} />
            </button>

            {dropdowns.rituals && (
              <div className="dropdown-menu max-h-80 overflow-y-auto">
                {ritualKeys.map((k) => (
                  <Link
                    key={k}
                    href={`/ritualsMantras/${k}`}
                    onClick={() =>
                      setDropdowns({ your: false, rituals: false, general: false })
                    }
                    className="dropdown-link p-3 flex items-center gap-2"
                  >
                    <BookOpen size={16} />
                    {ritualsMantras[k].title}
                  </Link>
                ))}
              </div>
            )}
          </div>

          {/* GENERAL MANTRAS */}
          <div className="relative">
            <button
              className="nav-btn flex items-center gap-1"
              onClick={() => toggleDropdown("general")}
            >
              <BookOpen size={18} />
              <span>సాధారణ మంత్రాలు</span>
              <ChevronDown size={16} />
            </button>

            {dropdowns.general && (
              <div className="dropdown-menu max-h-80 overflow-y-auto">
                {generalKeys.map((k) => (
                  <Link
                    key={k}
                    href={`/generalmantras/${k}`}
                    onClick={() =>
                      setDropdowns({ your: false, rituals: false, general: false })
                    }
                    className="dropdown-link p-3 flex items-center gap-2"
                  >
                    <BookOpen size={16} />
                    {shuklaYajurveda[k].title}
                  </Link>
                ))}
              </div>
            )}
          </div>
          {/* FEEDBACK */}
            <a
              href="https://forms.gle/HmmAGobm4QVBED6X9"
              target="_blank"
              rel="noopener noreferrer"
              className="nav-btn flex items-center gap-2"
            >
              <MessageCircle size={18} />
              <span>అభిప్రాయం</span>
            </a>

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
              <Link href="/" onClick={closeMobileMenu} className="mobile-menu-item p-4">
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

              <button
                className="mobile-menu-item p-4 w-full text-left"
                onClick={() => setMobileView("general")}
              >
                సాధారణ మంత్రాలు →
              </button>
              
            {/* ADD FEEDBACK HERE */}
            <a
              href="https://forms.gle/HmmAGobm4QVBED6X9"
              target="_blank"
              rel="noopener noreferrer"
              onClick={closeMobileMenu}
              className="mobile-menu-item p-4 flex items-center gap-2"
            >
              <MessageCircle size={18} />
              అభిప్రాయం
            </a>
            </div>
          )}
          {mobileView === "your" && (
            <div className="p-6 max-h-screen overflow-y-auto">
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
                  className="mobile-menu-item p-4 border-b flex items-center gap-2"
                >
                  <tab.icon size={16} />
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
                  className="mobile-menu-item p-4 border-b flex items-center gap-2"
                >
                  <BookOpen size={16} />
                  {ritualsMantras[k]?.title}
                </Link>
              ))}
            </div>
          )}
          {mobileView === "general" && (
            <div className="p-6 max-h-screen overflow-y-auto">
              <button
                className="mobile-menu-item p-4 mb-4"
                onClick={() => setMobileView("main")}
              >
                ← వెనక్కి
              </button>

              {generalKeys.map((k) => (
                <Link
                  key={k}
                  href={`/generalmantras/${k}`}
                  onClick={closeMobileMenu}
                  className="mobile-menu-item p-4 border-b"
                >
                  {shuklaYajurveda[k].title}
                </Link>
              ))}
            </div>
          )}
      

        </div>
      )}
    </nav>
  );
}
