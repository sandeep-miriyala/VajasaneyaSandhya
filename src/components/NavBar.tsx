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
  MessageCircle,
  CheckCircle,
  GraduationCap,
  ImageIcon
} from "lucide-react";

import { ritualsMantras } from "@/data/ritualsMantras";
import { shuklaYajurveda } from "@/data/veda/shuklayajurveda";
import { useThemeMode } from "@/components/ThemeModeContext";
import OfflineModeButton from "@/components/OfflineModeButton";

/* ─────────────────────────────────────────
   CONFIG
───────────────────────────────────────── */

const MAIN_TABS = [
  { key: "aarambham", label: "ఆరంభం", href: "/", icon: Sun },
];

const YOUR_TABS = [
  { key: "pravarform",      label: "ప్రవర",          href: "/pravarform",        icon: BookOpen },
  { key: "practicetracker",  label: "అనుష్ఠానం",      href: "/practicetracker",   icon: Clock    },
  { key: "kshetrasankalpa",  label: "క్షేత్ర సంకల్పం", href: "/kshetrasankalpa",   icon: Clock    },
  { key: "QUIZ",             label: "పరీక్ష",          href: "/quiz",              icon: Sun      },
];

const LEARNING_TABS = [
  { key: "panchangam-guide", label: "పంచాంగం లెక్కింపు", href: "/panchangamguide", icon: GraduationCap },
  { key: "శతకాలమాల", label: "శతకాలమాల ", href: "/satakam", icon: GraduationCap },
  { key: "daily-poster", label: "నేటి పోస్టర్", href: "/dailyposter", icon: ImageIcon },
];

const DEVELOPER_TABS = [
  { key: "unit-tests", label: "యూనిట్ టెస్టులు", href: "/unittests", icon: CheckCircle },
  { key: "e2e-tests", label: "E2E స్వీయ పరీక్ష", href: "/selftest", icon: CheckCircle },
];

const FEEDBACK_HREF = "https://forms.gle/HmmAGobm4QVBED6X9";

/* ─────────────────────────────────────────
   TYPES
───────────────────────────────────────── */

type DropdownKey  = "your" | "rituals" | "general" | "learning" | "developers";
type MobileView   = "main" | "your" | "rituals" | "general" | "learning" | "developers";

/* ─────────────────────────────────────────
   COMPONENT
───────────────────────────────────────── */

export default function NavBar() {
  const pathname = usePathname() ?? "/";
  const { mode, setMode } = useThemeMode();

  const ritualKeys = Object.keys(ritualsMantras);
  const generalKeys = Object.keys(shuklaYajurveda);

  // Mobile state
  const [mobileOpen, setMobileOpen] = useState(false);
  const [mobileView, setMobileView] = useState<MobileView>("main");

  // Desktop dropdown state
  const [dropdowns, setDropdowns] = useState<Record<DropdownKey, boolean>>({
    your: false,
    rituals: false,
    general: false,
    learning: false,
    developers: false,
  });

  const containerRef = useRef<HTMLDivElement>(null);

  /* ── Outside-click: close all dropdowns ── */
  const handleClickOutside = useCallback((e: MouseEvent) => {
    if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
      setDropdowns({ your: false, rituals: false, general: false, learning: false, developers: false });
    }
  }, []);

  useEffect(() => {
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, [handleClickOutside]);

  /* ── Helpers ── */
  const toggleDropdown = useCallback(
    (key: DropdownKey) =>
      setDropdowns((prev) => ({
        your:     key === "your"     ? !prev.your     : false,
        rituals:  key === "rituals"  ? !prev.rituals  : false,
        general:  key === "general"  ? !prev.general  : false,
        learning: key === "learning" ? !prev.learning : false,
        developers: key === "developers" ? !prev.developers : false,
      })),
    []
  );

  const closeAllDropdowns = () =>
    setDropdowns({ your: false, rituals: false, general: false, learning: false, developers: false });

  const closeMobileMenu = () => {
    setMobileOpen(false);
    setMobileView("main");
  };

  /* ─────────────────────────────────────────
     RENDER
  ───────────────────────────────────────── */
  return (
    <nav className="navbar">
      <div className="navbar-container" ref={containerRef}>

        {/* ── Logo + Theme Toggle ── */}
        <div className="flex items-center gap-3">
          <Link href="/" data-testid="nav-logo-link" className="flex items-center gap-2 p-2 rounded-lg hover:bg-white/10">
            <Image
              src="/icons/LogoStand.png"
              alt="వాజసనేయీ సంధ్యావందనం"
              width={44}
              height={44}
              priority
              className="rounded-md"
              style={{ width: "44px", height: "44px" }}
            />
            <span className="font-black text-xl" style={{ color: "var(--nav-active-bg)" }}>
              వాజసనేయీ సంధ్యావందనం
            </span>
          </Link>

          <button
            onClick={() => setMode(mode === "dark" ? "light" : "dark")}
            className="p-2 rounded-full border"
            style={{ borderColor: "color-mix(in srgb, var(--focus-ring) 30%, transparent)" }}
            aria-label="Toggle theme"
          >
            {mode === "dark"
              ? <Sun  className="w-5 h-5" style={{ color: "var(--focus-ring)" }} />
              : <Moon className="w-5 h-5" style={{ color: "var(--focus-ring)" }} />
            }
          </button>
        </div>

        {/* ══════════════════════════════════
            DESKTOP NAV
        ══════════════════════════════════ */}
        <div className="hidden md:flex items-center gap-2">

          {/* Main tabs */}
          {MAIN_TABS.map((tab) => (
            <Link
              key={tab.key}
              href={tab.href}
              data-testid={tab.key === "aarambham" ? "nav-main-aarambham" : undefined}
              className={`nav-btn ${pathname === tab.href ? "nav-btn-active" : ""}`}
            >
              <tab.icon size={18} />
              <span>{tab.label}</span>
            </Link>
          ))}

          {/* మీవి (Your) dropdown */}
          <DesktopDropdown
            label="మీవి"
            icon={<User size={18} />}
            open={dropdowns.your}
            onToggle={() => toggleDropdown("your")}
            buttonTestId="nav-your-menu-button"
          >
            {YOUR_TABS.map((tab) => (
              <Link
                key={tab.key}
                href={tab.href}
                onClick={closeAllDropdowns}
                data-testid={tab.key === "pravarform" ? "nav-your-pravarform" : undefined}
                className="dropdown-link p-3 flex items-center gap-2"
              >
                <tab.icon size={16} />
                {tab.label}
              </Link>
            ))}
          </DesktopDropdown>

          {/* సంధ్యావందనం dropdown */}
          <DesktopDropdown
            label="సంధ్యావందనం"
            icon={<Menu size={18} />}
            open={dropdowns.rituals}
            onToggle={() => toggleDropdown("rituals")}
            scrollable
          >
            {ritualKeys.map((k) => (
              <Link
                key={k}
                href={`/ritualsMantras/${k}`}
                onClick={closeAllDropdowns}
                className="dropdown-link p-3 flex items-center gap-2"
              >
                <BookOpen size={16} />
                {ritualsMantras[k].title}
              </Link>
            ))}
          </DesktopDropdown>

          {/* సాధారణ మంత్రాలు dropdown */}
          <DesktopDropdown
            label="సాధారణ మంత్రాలు"
            icon={<BookOpen size={18} />}
            open={dropdowns.general}
            onToggle={() => toggleDropdown("general")}
            scrollable
          >
            {generalKeys.map((k) => (
              <Link
                key={k}
                href={`/generalmantras/${k}`}
                onClick={closeAllDropdowns}
                className="dropdown-link p-3 flex items-center gap-2"
              >
                <BookOpen size={16} />
                {shuklaYajurveda[k].title}
              </Link>
            ))}
          </DesktopDropdown>

          {/* నేర్చుకోండి (Learning) dropdown */}
          <DesktopDropdown
            label="నేర్చుకోండి"
            icon={<GraduationCap size={18} />}
            open={dropdowns.learning}
            onToggle={() => toggleDropdown("learning")}
            buttonTestId="nav-learning-menu-button"
          >
            {LEARNING_TABS.map((tab) => (
              <Link
                key={tab.key}
                href={tab.href}
                onClick={closeAllDropdowns}
                className="dropdown-link p-3 flex items-center gap-2"
              >
                <tab.icon size={16} />
                {tab.label}
              </Link>
            ))}
          </DesktopDropdown>

          <DesktopDropdown
            label="డెవలపర్లు"
            icon={<CheckCircle size={18} />}
            open={dropdowns.developers}
            onToggle={() => toggleDropdown("developers")}
            buttonTestId="nav-developers-menu-button"
          >
            {DEVELOPER_TABS.map((tab) => (
              <Link
                key={tab.key}
                href={tab.href}
                onClick={closeAllDropdowns}
                className="dropdown-link p-3 flex items-center gap-2"
              >
                <tab.icon size={16} />
                {tab.label}
              </Link>
            ))}
          </DesktopDropdown>

          {/* అభిప్రాయం (Feedback) */}
          <a
            href={FEEDBACK_HREF}
            target="_blank"
            rel="noopener noreferrer"
            className="nav-btn flex items-center gap-2"
          >
            <MessageCircle size={18} />
            <span>అభిప్రాయం</span>
          </a>

          <OfflineModeButton compact />

        </div>

        {/* ── Mobile Hamburger ── */}
        <button
          className="md:hidden p-2"
          onClick={() => { setMobileOpen(!mobileOpen); setMobileView("main"); }}
          aria-label="Open menu"
        >
          <Menu className="w-6 h-6" />
        </button>

      </div>

      {/* ══════════════════════════════════
          MOBILE MENU (COMPACT)
      ══════════════════════════════════ */}
      {mobileOpen && (
        <div className="md:hidden mobile-menu max-h-[75vh] overflow-y-auto">

          {/* Main view */}
          {mobileView === "main" && (
            <div className="p-3 space-y-1">
              <Link href="/" onClick={closeMobileMenu} className="mobile-menu-item py-2.5 px-3 block rounded-md">
                ఆరంభం
              </Link>

              {(["your", "rituals", "general", "learning", "developers"] as const).map((view) => (
                <button
                  key={view}
                  className="mobile-menu-item py-2.5 px-3 w-full text-left flex justify-between items-center rounded-md"
                  onClick={() => setMobileView(view)}
                >
                  <span>
                    {{ your: "మీవి", rituals: "సంధ్యావందనం", general: "సాధారణ మంత్రాలు", learning: "నేర్చుకోండి", developers: "డెవలపర్లు" }[view]}
                  </span>
                  <span className="text-xs text-gray-400">→</span>
                </button>
              ))}
              
              <a
                href={FEEDBACK_HREF}
                target="_blank"
                rel="noopener noreferrer"
                onClick={closeMobileMenu}
                className="mobile-menu-item py-2.5 px-3 flex items-center gap-2 rounded-md"
              >
                <MessageCircle size={18} />
                <span>అభిప్రాయం</span>
              </a>
              <div className="pt-2">
                <OfflineModeButton compact />
              </div>
            </div>
          )}

          {/* మీవి sub-view */}
          {mobileView === "your" && (
            <MobileSubView title="మీవి" onBack={() => setMobileView("main")}>
              {YOUR_TABS.map((tab) => (
                <Link
                  key={tab.key}
                  href={tab.href}
                  onClick={closeMobileMenu}
                  className="mobile-menu-item py-2.5 px-3 border-b flex items-center gap-2 rounded-md"
                >
                  <tab.icon size={16} />
                  <span>{tab.label}</span>
                </Link>
              ))}
            </MobileSubView>
          )}

          {/* సంధ్యావందనం sub-view */}
          {mobileView === "rituals" && (
            <MobileSubView title="సంధ్యావందనం" onBack={() => setMobileView("main")}>
              {ritualKeys.map((k) => (
                <Link
                  key={k}
                  href={`/ritualsMantras/${k}`}
                  onClick={closeMobileMenu}
                  className="mobile-menu-item py-2.5 px-3 border-b flex items-center gap-2 rounded-md"
                >
                  <BookOpen size={16} />
                  <span>{ritualsMantras[k]?.title}</span>
                </Link>
              ))}
            </MobileSubView>
          )}

          {/* సాధారణ మంత్రాలు sub-view */}
          {mobileView === "general" && (
            <MobileSubView title="సాధారణ మంత్రాలు" onBack={() => setMobileView("main")}>
              {generalKeys.map((k) => (
                <Link
                  key={k}
                  href={`/generalmantras/${k}`}
                  onClick={closeMobileMenu}
                  className="mobile-menu-item py-2.5 px-3 border-b block rounded-md"
                >
                  {shuklaYajurveda[k].title}
                </Link>
              ))}
            </MobileSubView>
          )}

          {/* నేర్చుకోండి sub-view */}
          {mobileView === "learning" && (
            <MobileSubView title="నేర్చుకోండి" onBack={() => setMobileView("main")}>
              {LEARNING_TABS.map((tab) => (
                <Link
                  key={tab.key}
                  href={tab.href}
                  onClick={closeMobileMenu}
                  className="mobile-menu-item py-2.5 px-3 border-b flex items-center gap-2 rounded-md"
                >
                  <tab.icon size={16} />
                  <span>{tab.label}</span>
                </Link>
              ))}
            </MobileSubView>
          )}

          {/* డెవలపర్లు sub-view */}
          {mobileView === "developers" && (
            <MobileSubView title="డెవలపర్లు" onBack={() => setMobileView("main")}>
              {DEVELOPER_TABS.map((tab) => (
                <Link
                  key={tab.key}
                  href={tab.href}
                  onClick={closeMobileMenu}
                  className="mobile-menu-item py-2.5 px-3 border-b flex items-center gap-2 rounded-md"
                >
                  <tab.icon size={16} />
                  <span>{tab.label}</span>
                </Link>
              ))}
            </MobileSubView>
          )}

        </div>
      )}
    </nav>
  );
}

/* ─────────────────────────────────────────
   SUB-COMPONENTS
───────────────────────────────────────── */

/** Desktop dropdown wrapper */
function DesktopDropdown({
  label,
  icon,
  open,
  onToggle,
  scrollable = false,
  buttonTestId,
  children,
}: {
  label: string;
  icon: React.ReactNode;
  open: boolean;
  onToggle: () => void;
  scrollable?: boolean;
  buttonTestId?: string;
  children: React.ReactNode;
}) {
  return (
    <div className="relative">
      <button
        data-testid={buttonTestId}
        className="nav-btn flex items-center gap-1"
        onClick={onToggle}
      >
        {icon}
        <span>{label}</span>
        <ChevronDown size={16} />
      </button>

      {open && (
        <div className={`dropdown-menu ${scrollable ? "max-h-80 overflow-y-auto" : ""}`}>
          {children}
        </div>
      )}
    </div>
  );
}

/** Mobile sub-view with compact back button */
function MobileSubView({
  onBack,
  children,
}: {
  title: string;
  onBack: () => void;
  children: React.ReactNode;
}) {
  return (
    <div className="p-3">
      <button className="mobile-menu-item py-2 px-3 mb-2 font-medium text-sm flex items-center gap-1 text-gray-500 hover:text-gray-800 dark:hover:text-white" onClick={onBack}>
        ← వెనక్కి
      </button>
      <div className="space-y-1">{children}</div>
    </div>
  );
}