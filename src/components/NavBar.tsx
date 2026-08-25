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
  ImageIcon,
  Calendar,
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

/* పంచాంగము — previously defined but never rendered anywhere (dead
   code). Now wired into both the desktop dropdown and mobile sub-view
   below. "పంచాంగం లెక్కింపు" lives here only — removed the duplicate
   copy that was also sitting in LEARNING_TABS, since a menu item
   appearing twice under two different labels is confusing, not
   generous. */
const PANCHANGAM_TABS = [
  { key: "panchangam-today",  label: "ఈరోజు పంచాంగం",     href: "/panchangamu",                icon: Calendar     },
  { key: "panchangam-guide",  label: "పంచాంగం లెక్కింపు",  href: "/panchangamguide",            icon: GraduationCap },
  { key: "panchangam-poster", label: "పంచాంగం పోస్టర్",    href: "/dailyposter?type=panchanga", icon: ImageIcon    },
];

const LEARNING_TABS = [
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

type DropdownKey  = "your" | "panchangam" | "rituals" | "general" | "learning" | "developers";
type MobileView   = "main" | "your" | "panchangam" | "rituals" | "general" | "learning" | "developers";

const ALL_CLOSED: Record<DropdownKey, boolean> = {
  your: false,
  panchangam: false,
  rituals: false,
  general: false,
  learning: false,
  developers: false,
};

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
  const [dropdowns, setDropdowns] = useState<Record<DropdownKey, boolean>>(ALL_CLOSED);

  const containerRef = useRef<HTMLDivElement>(null);

  /* ── Outside-click: close all dropdowns ── */
  const handleClickOutside = useCallback((e: MouseEvent) => {
    if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
      setDropdowns(ALL_CLOSED);
    }
  }, []);

  /* ── Escape key: close whichever menu is open — desktop dropdown
     first, then the mobile drawer. A "world-class" menu is keyboard-
     operable, not just clickable; this was entirely missing before. ── */
  const handleEscape = useCallback((e: KeyboardEvent) => {
    if (e.key !== "Escape") return;
    setDropdowns((prev) => {
      const anyOpen = Object.values(prev).some(Boolean);
      return anyOpen ? ALL_CLOSED : prev;
    });
    setMobileOpen(false);
    setMobileView("main");
  }, []);

  useEffect(() => {
    document.addEventListener("mousedown", handleClickOutside);
    document.addEventListener("keydown", handleEscape);
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
      document.removeEventListener("keydown", handleEscape);
    };
  }, [handleClickOutside, handleEscape]);

  /* ── Helpers ── */
  const toggleDropdown = useCallback(
    (key: DropdownKey) =>
      setDropdowns((prev) => {
        const next = { ...ALL_CLOSED };
        next[key] = !prev[key];
        return next;
      }),
    []
  );

  const closeAllDropdowns = () => setDropdowns(ALL_CLOSED);

  const closeMobileMenu = () => {
    setMobileOpen(false);
    setMobileView("main");
  };

  /** True if the current path matches this href, or (for query-string
      hrefs like /dailyposter?type=panchanga) at least the same path. */
  const isActiveHref = (href: string) => {
    const path = href.split("?")[0];
    return pathname === path;
  };

  /** True if the current path matches ANY item in a tab group — used
      to highlight a dropdown's own trigger button when you're already
      on one of its child pages, so people can see where they are
      without having to open the dropdown first. */
  const groupIsActive = (tabs: { href: string }[]) => tabs.some((t) => isActiveHref(t.href));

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
            aria-label={mode === "dark" ? "లైట్ మోడ్‌కు మార్చండి" : "డార్క్ మోడ్‌కు మార్చండి"}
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
              aria-current={pathname === tab.href ? "page" : undefined}
            >
              <tab.icon size={18} />
              <span>{tab.label}</span>
            </Link>
          ))}

          {/* పంచాంగం dropdown — placed right after the main tab since
             this is a core daily-use feature, not a secondary one. */}
          <DesktopDropdown
            label="పంచాంగం"
            icon={<Calendar size={18} />}
            open={dropdowns.panchangam}
            onToggle={() => toggleDropdown("panchangam")}
            active={groupIsActive(PANCHANGAM_TABS)}
            buttonTestId="nav-panchangam-menu-button"
          >
            {PANCHANGAM_TABS.map((tab) => (
              <Link
                key={tab.key}
                href={tab.href}
                onClick={closeAllDropdowns}
                className="dropdown-link p-3"
                aria-current={isActiveHref(tab.href) ? "page" : undefined}
              >
                <tab.icon size={16} />
                {tab.label}
              </Link>
            ))}
          </DesktopDropdown>

          {/* మీవి (Your) dropdown */}
          <DesktopDropdown
            label="మీవి"
            icon={<User size={18} />}
            open={dropdowns.your}
            onToggle={() => toggleDropdown("your")}
            active={groupIsActive(YOUR_TABS)}
            buttonTestId="nav-your-menu-button"
          >
            {YOUR_TABS.map((tab) => (
              <Link
                key={tab.key}
                href={tab.href}
                onClick={closeAllDropdowns}
                data-testid={tab.key === "pravarform" ? "nav-your-pravarform" : undefined}
                className="dropdown-link p-3"
                aria-current={isActiveHref(tab.href) ? "page" : undefined}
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
            active={pathname.startsWith("/ritualsMantras")}
            scrollable
          >
            {ritualKeys.map((k) => (
              <Link
                key={k}
                href={`/ritualsMantras/${k}`}
                onClick={closeAllDropdowns}
                className="dropdown-link p-3"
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
            active={pathname.startsWith("/generalmantras")}
            scrollable
          >
            {generalKeys.map((k) => (
              <Link
                key={k}
                href={`/generalmantras/${k}`}
                onClick={closeAllDropdowns}
                className="dropdown-link p-3"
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
            active={groupIsActive(LEARNING_TABS)}
            align="right"
            buttonTestId="nav-learning-menu-button"
          >
            {LEARNING_TABS.map((tab) => (
              <Link
                key={tab.key}
                href={tab.href}
                onClick={closeAllDropdowns}
                className="dropdown-link p-3"
                aria-current={isActiveHref(tab.href) ? "page" : undefined}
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
            active={groupIsActive(DEVELOPER_TABS)}
            align="right"
            buttonTestId="nav-developers-menu-button"
          >
            {DEVELOPER_TABS.map((tab) => (
              <Link
                key={tab.key}
                href={tab.href}
                onClick={closeAllDropdowns}
                className="dropdown-link p-3"
                aria-current={isActiveHref(tab.href) ? "page" : undefined}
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
          aria-label={mobileOpen ? "మెనూ మూసివేయండి" : "మెనూ తెరవండి"}
          aria-expanded={mobileOpen}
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

              {(["panchangam", "your", "rituals", "general", "learning", "developers"] as const).map((view) => (
                <button
                  key={view}
                  className="mobile-menu-item py-2.5 px-3 w-full text-left flex justify-between items-center rounded-md"
                  onClick={() => setMobileView(view)}
                >
                  <span>
                    {{
                      panchangam: "పంచాంగం",
                      your: "మీవి",
                      rituals: "సంధ్యావందనం",
                      general: "సాధారణ మంత్రాలు",
                      learning: "నేర్చుకోండి",
                      developers: "డెవలపర్లు",
                    }[view]}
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

          {/* పంచాంగం sub-view */}
          {mobileView === "panchangam" && (
            <MobileSubView title="పంచాంగం" onBack={() => setMobileView("main")}>
              {PANCHANGAM_TABS.map((tab) => (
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

/** Desktop dropdown wrapper — now with real ARIA semantics
    (aria-haspopup/aria-expanded) and an `active` flag so the trigger
    itself can be highlighted when you're on one of its child pages,
    not just when the dropdown happens to be open. */
function DesktopDropdown({
  label,
  icon,
  open,
  onToggle,
  active = false,
  scrollable = false,
  align = "left",
  buttonTestId,
  children,
}: {
  label: string;
  icon: React.ReactNode;
  open: boolean;
  onToggle: () => void;
  active?: boolean;
  scrollable?: boolean;
  /** "left" (default) keeps the menu attached to its trigger's left
      edge, extending rightward — correct for most dropdowns. Use
      "right" only for dropdowns near the right edge of the nav bar,
      where a left-anchored menu would run off-screen instead. */
  align?: "left" | "right";
  buttonTestId?: string;
  children: React.ReactNode;
}) {
  return (
    <div className="relative">
      <button
        data-testid={buttonTestId}
        className={`nav-btn flex items-center gap-1 ${active ? "nav-btn-active" : ""}`}
        onClick={onToggle}
        aria-haspopup="menu"
        aria-expanded={open}
      >
        {icon}
        <span>{label}</span>
        <ChevronDown size={16} style={{ transform: open ? "rotate(180deg)" : undefined, transition: "transform 0.15s" }} />
      </button>

      {open && (
        <div
          role="menu"
          className={`dropdown-menu ${scrollable ? "max-h-80 overflow-y-auto" : ""} ${align === "right" ? "dropdown-menu--right-aligned" : ""}`}
        >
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