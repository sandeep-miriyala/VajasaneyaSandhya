"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import Image from "next/image";
import React, {
  useState,
  useRef,
  useEffect,
  useCallback,
} from "react";

import { SunIcon as Sun, MoonIcon as Moon, BookIcon as BookOpen, ClockIcon as Clock, MenuIcon as Menu, PersonIcon as User, SortDownIcon as ChevronDown, ChatIcon as MessageCircle, ImageIcon as ImageIcon, CalendarIcon as Calendar, FileIcon as FileText, ArrowLeftIcon as ArrowLeft, LayoutIcon as LayoutDashboard } from "@yuktishaalaa/yuktai/icons";
import { SchoolIcon as GraduationCap, RobotIcon as Bot, HeartIcon as Heart, UsersIcon as Users } from "@yuktishaalaa/yuktai/icons";

import { ritualsMantras } from "@/data/ritualsMantras";
import { shuklaYajurveda } from "@/data/veda/shuklayajurveda";
import { useThemeMode } from "@/components/ThemeModeContext";
import OfflineModeButton from "@/components/OfflineModeButton";
import NavColorPicker from "@/components/NavColorPicker";

/* ═══════════════════════════════════════════
   TOP-LEVEL NAVIGATION

   1. ఆరంభం
   2. సంధ్యావందనం
   3. స్తోత్రాలు
   4. నేర్చుకోండి
   5. మీవి
══════════════════════════════════════════ */

const MAIN_TABS = [
  {
    key: "aarambham",
    label: "ఆరంభం",
    href: "/",
    icon: Sun,
  },
];

/* ─────────────────────────────────────────
   మీవి
───────────────────────────────────────── */

const YOUR_TABS = [
  {
    key: "pravarform",
    label: "ప్రవర",
    href: "/pravarform",
    icon: BookOpen,
  },
  {
    key: "practicetracker",
    label: "అనుష్ఠానం",
    href: "/practicetracker",
    icon: Clock,
  },
  {
    key: "tithulu",
    label: "మన తిథులు",
    href: "/tithulu",
    icon: Users,
  },
];

/* ─────────────────────────────────────────
   నేర్చుకోండి

   All additional user-facing pages are kept
   inside this single learning module.
───────────────────────────────────────── */

const LEARNING_TABS = [
  /* Panchangam */
  {
    key: "panchangam-month",
    label: "పంచాంగం (నెల క్యాలెండర్)",
    href: "/panchangam",
    icon: Calendar,
  },
  {
    key: "panchangam-today",
    label: "ఈరోజు పంచాంగం",
    href: "/panchangamu",
    icon: Calendar,
  },
  {
    key: "kshetrasankalpa",
    label: "క్షేత్ర సంకల్పం",
    href: "/kshetrasankalpa",
    icon: Clock,
  },
  {
    key: "panchangam-guide",
    label: "పంచాంగం లెక్కింపు",
    href: "/panchangamguide",
    icon: GraduationCap,
  },
  {
    key: "masa-tithi-finder",
    label: "మాసం & తిథి వెతకండి",
    href: "/MasaTithiFinder",
    icon: Calendar,
  },
  {
    key: "festivals-calendar",
    label: "పండుగల క్యాలెండర్",
    href: "/festivals",
    icon: Calendar,
  },
  {
    key: "ten-year-calendar",
    label: "10 సంవత్సరాల క్యాలెండర్",
    href: "/calendar",
    icon: Calendar,
  },

  /* Posters */
  {
    key: "daily-poster",
    label: "నేటి పోస్టర్",
    href: "/dailyposter",
    icon: ImageIcon,
  },
  {
    key: "panchangam-poster",
    label: "పంచాంగం పోస్టర్",
    href: "/dailyposter?type=panchanga",
    icon: ImageIcon,
  },

  /* Spiritual learning */
  {
    key: "rishis",
    label: "మంత్ర ద్రష్ట ఋషులు",
    href: "/rishis",
    icon: User,
  },
  {
    key: "satakam",
    label: "శతకాలమాల",
    href: "/satakam",
    icon: GraduationCap,
  },
  {
    key: "srihari",
    label: "శ్రీహరి విశేషాలు",
    href: "/srihari",
    icon: FileText,
  },

  /* Tests */
  {
    key: "selftest",
    label: "స్వీయ పరీక్ష",
    href: "/selftest",
    icon: GraduationCap,
  },
  {
    key: "quiz",
    label: "పరీక్ష",
    href: "/quiz",
    icon: Sun,
  },

  /* User-facing utilities */
  {
    key: "chat",
    label: "చాట్",
    href: "/chat",
    icon: Bot,
  },
  {
    key: "dashboard",
    label: "డాష్‌బోర్డ్",
    href: "/dashboard",
    icon: LayoutDashboard,
  },
  {
    key: "dedication",
    label: "అంకితం",
    href: "/dedication",
    icon: Heart,
  },
];

/* Backward-compatible alias */
const PANCHANGAM_TABS = LEARNING_TABS;

const FEEDBACK_HREF =
  "https://forms.gle/HmmAGobm4QVBED6X9";

/* ═══════════════════════════════════════════
   TYPES
══════════════════════════════════════════ */

type DropdownKey =
  | "rituals"
  | "general"
  | "panchangam"
  | "your";

type MobileView =
  | "main"
  | "rituals"
  | "general"
  | "panchangam"
  | "your";

const ALL_CLOSED: Record<DropdownKey, boolean> = {
  rituals: false,
  general: false,
  panchangam: false,
  your: false,
};

/* ═══════════════════════════════════════════
   NAVBAR
══════════════════════════════════════════ */

export default function NavBar() {
  const pathname = usePathname() ?? "/";
  const { mode, setMode } = useThemeMode();

  const ritualKeys = Object.keys(ritualsMantras);
  const generalKeys = Object.keys(shuklaYajurveda);

  /* ── Mobile state ── */

  const [mobileOpen, setMobileOpen] =
    useState(false);

  const [mobileView, setMobileView] =
    useState<MobileView>("main");

  /* ── Desktop dropdown state ── */

  const [dropdowns, setDropdowns] =
    useState<Record<DropdownKey, boolean>>(
      ALL_CLOSED
    );

  const containerRef =
    useRef<HTMLDivElement>(null);

  /* ═══════════════════════════════════════
     CLOSE MENUS WHEN ROUTE CHANGES
  ═══════════════════════════════════════ */

  useEffect(() => {
    setDropdowns(ALL_CLOSED);
    setMobileOpen(false);
    setMobileView("main");
  }, [pathname]);

  /* ═══════════════════════════════════════
     OUTSIDE CLICK
  ═══════════════════════════════════════ */

  const handleClickOutside = useCallback(
    (event: MouseEvent) => {
      if (
        containerRef.current &&
        !containerRef.current.contains(
          event.target as Node
        )
      ) {
        setDropdowns(ALL_CLOSED);
      }
    },
    []
  );

  /* ═══════════════════════════════════════
     ESCAPE KEY
  ═══════════════════════════════════════ */

  const handleEscape = useCallback(
    (event: KeyboardEvent) => {
      if (event.key !== "Escape") return;

      setDropdowns(ALL_CLOSED);
      setMobileOpen(false);
      setMobileView("main");
    },
    []
  );

  useEffect(() => {
    document.addEventListener(
      "mousedown",
      handleClickOutside
    );

    document.addEventListener(
      "keydown",
      handleEscape
    );

    return () => {
      document.removeEventListener(
        "mousedown",
        handleClickOutside
      );

      document.removeEventListener(
        "keydown",
        handleEscape
      );
    };
  }, [
    handleClickOutside,
    handleEscape,
  ]);

  /* ═══════════════════════════════════════
     HELPERS
  ═══════════════════════════════════════ */

  const toggleDropdown = useCallback(
    (key: DropdownKey) => {
      setDropdowns((previous) => {
        const next = {
          ...ALL_CLOSED,
        };

        next[key] = !previous[key];

        return next;
      });
    },
    []
  );

  const closeAllDropdowns = useCallback(() => {
    setDropdowns(ALL_CLOSED);
  }, []);

  const closeMobileMenu = useCallback(() => {
    setMobileOpen(false);
    setMobileView("main");
  }, []);

  /**
   * Exact path + query-string aware active check.
   *
   * Examples:
   * /dailyposter
   *
   * /dailyposter?type=panchanga
   *
   * are treated as separate active routes.
   */
  const isActiveHref = useCallback(
    (href: string) => {
      const [hrefPath, hrefQuery] =
        href.split("?");

      if (pathname !== hrefPath) {
        return false;
      }

      if (!hrefQuery) {
        return true;
      }

      if (typeof window === "undefined") {
        return false;
      }

      const currentQuery =
        window.location.search.replace(
          /^\?/,
          ""
        );

      return currentQuery === hrefQuery;
    },
    [pathname]
  );

  const groupIsActive = useCallback(
    (tabs: { href: string }[]) =>
      tabs.some((tab) =>
        isActiveHref(tab.href)
      ),
    [isActiveHref]
  );

  return (
    <nav
      className="navbar"
      aria-label="ప్రధాన నావిగేషన్"
    >
      <div
        className="navbar-container"
        ref={containerRef}
      >

        {/* ══════════════════════════════════
            LOGO + THEME
        ══════════════════════════════════ */}

        <div className="flex items-center gap-3">

          <Link
            href="/"
            data-testid="nav-logo-link"
            aria-label="వాజసనేయీ సంధ్యావందనం - ఆరంభం"
            className="flex items-center gap-2 p-2 rounded-lg hover:bg-white/10 focus:outline-none focus:ring-2"
          >
            <Image
              src="/icons/LogoStand.png"
              alt="వాజసనేయీ సంధ్యావందనం"
              width={44}
              height={44}
              priority
              className="rounded-md"
              style={{
                width: "44px",
                height: "44px",
              }}
            />

            <span
              className="font-black text-xl"
              style={{
                color:
                  "var(--nav-brand, var(--nav-active-bg))",
              }}
            >
              వాజసనేయీ సంధ్యావందనం
            </span>
          </Link>

          {/* Theme toggle */}

          <button
            type="button"
            onClick={() =>
              setMode(
                mode === "dark"
                  ? "light"
                  : "dark"
              )
            }
            className="p-2 rounded-full border focus:outline-none focus:ring-2"
            style={{
              borderColor:
                "color-mix(in srgb, var(--focus-ring) 30%, transparent)",
            }}
            aria-label={
              mode === "dark"
                ? "లైట్ మోడ్‌కు మార్చండి"
                : "డార్క్ మోడ్‌కు మార్చండి"
            }
            title={
              mode === "dark"
                ? "లైట్ మోడ్"
                : "డార్క్ మోడ్"
            }
          >
            {mode === "dark" ? (
              <Sun
                className="w-5 h-5"
                style={{
                  color:
                    "var(--focus-ring)",
                }}
              />
            ) : (
              <Moon
                className="w-5 h-5"
                style={{
                  color:
                    "var(--focus-ring)",
                }}
              />
            )}
          </button>

          {/* Menu colour */}
          <NavColorPicker />
        </div>

        {/* ══════════════════════════════════
            DESKTOP NAV

            ఆరంభం
              ↓
            సంధ్యావందనం
              ↓
            స్తోత్రాలు
              ↓
            నేర్చుకోండి
              ↓
            మీవి
        ══════════════════════════════════ */}

        <div className="hidden md:flex items-center gap-2">

          {/* 1. ఆరంభం */}

          {MAIN_TABS.map((tab) => (
            <Link
              key={tab.key}
              href={tab.href}
              data-testid="nav-main-aarambham"
              className={`nav-btn ${
                pathname === tab.href
                  ? "nav-btn-active"
                  : ""
              }`}
              aria-current={
                pathname === tab.href
                  ? "page"
                  : undefined
              }
            >
              <tab.icon size={18} />
              <span>{tab.label}</span>
            </Link>
          ))}

          {/* 2. సంధ్యావందనం */}

          <DesktopDropdown
            label="సంధ్యావందనం"
            icon={<Menu size={18} />}
            open={dropdowns.rituals}
            onToggle={() =>
              toggleDropdown("rituals")
            }
            active={pathname.startsWith(
              "/ritualsMantras"
            )}
            scrollable
            ariaLabel="సంధ్యావందనం మెనూ"
          >
            {ritualKeys.map((key) => (
              <Link
                key={key}
                href={`/ritualsMantras/${key}`}
                onClick={closeAllDropdowns}
                className="dropdown-link p-3"
                role="menuitem"
                aria-current={
                  pathname ===
                  `/ritualsMantras/${key}`
                    ? "page"
                    : undefined
                }
              >
                <BookOpen size={16} />

                <span className="flex-1">
                  {ritualsMantras[key]?.title}
                </span>

                {pathname ===
                  `/ritualsMantras/${key}` && (
                  <span
                    aria-hidden="true"
                    className="text-xs"
                  >
                    ✓
                  </span>
                )}
              </Link>
            ))}
          </DesktopDropdown>

          {/* 3. స్తోత్రాలు */}

          <DesktopDropdown
            label="స్తోత్రాలు"
            icon={<BookOpen size={18} />}
            open={dropdowns.general}
            onToggle={() =>
              toggleDropdown("general")
            }
            active={pathname.startsWith(
              "/generalmantras"
            )}
            scrollable
            ariaLabel="స్తోత్రాల మెనూ"
          >
            {generalKeys.map((key) => (
              <Link
                key={key}
                href={`/generalmantras/${key}`}
                onClick={closeAllDropdowns}
                className="dropdown-link p-3"
                role="menuitem"
                aria-current={
                  pathname ===
                  `/generalmantras/${key}`
                    ? "page"
                    : undefined
                }
              >
                <BookOpen size={16} />

                <span className="flex-1">
                  {shuklaYajurveda[key]?.title}
                </span>

                {pathname ===
                  `/generalmantras/${key}` && (
                  <span
                    aria-hidden="true"
                    className="text-xs"
                  >
                    ✓
                  </span>
                )}
              </Link>
            ))}
          </DesktopDropdown>

          {/* 4. నేర్చుకోండి */}

          <DesktopDropdown
            label="నేర్చుకోండి"
            icon={
              <GraduationCap size={18} />
            }
            open={dropdowns.panchangam}
            onToggle={() =>
              toggleDropdown("panchangam")
            }
            active={groupIsActive(
              LEARNING_TABS
            )}
            buttonTestId="nav-learning-menu-button"
            ariaLabel="నేర్చుకోండి మెనూ"
            scrollable
          >
            {LEARNING_TABS.map((tab) => {
              const active =
                isActiveHref(tab.href);

              return (
                <Link
                  key={tab.key}
                  href={tab.href}
                  onClick={closeAllDropdowns}
                  className={`dropdown-link p-3 ${
                    active
                      ? "nav-dropdown-active"
                      : ""
                  }`}
                  role="menuitem"
                  aria-current={
                    active
                      ? "page"
                      : undefined
                  }
                >
                  <tab.icon size={16} />

                  <span className="flex-1">
                    {tab.label}
                  </span>

                  {active && (
                    <span
                      aria-hidden="true"
                      className="text-xs"
                    >
                      ✓
                    </span>
                  )}
                </Link>
              );
            })}
          </DesktopDropdown>

          {/* 5. మీవి */}

          <DesktopDropdown
            label="మీవి"
            icon={<User size={18} />}
            open={dropdowns.your}
            onToggle={() =>
              toggleDropdown("your")
            }
            active={groupIsActive(
              YOUR_TABS
            )}
            buttonTestId="nav-your-menu-button"
            ariaLabel="మీవి మెనూ"
          >
            {YOUR_TABS.map((tab) => {
              const active =
                isActiveHref(tab.href);

              return (
                <Link
                  key={tab.key}
                  href={tab.href}
                  onClick={closeAllDropdowns}
                  data-testid={
                    tab.key === "pravarform"
                      ? "nav-your-pravarform"
                      : undefined
                  }
                  className={`dropdown-link p-3 ${
                    active
                      ? "nav-dropdown-active"
                      : ""
                  }`}
                  role="menuitem"
                  aria-current={
                    active
                      ? "page"
                      : undefined
                  }
                >
                  <tab.icon size={16} />

                  <span className="flex-1">
                    {tab.label}
                  </span>

                  {active && (
                    <span
                      aria-hidden="true"
                      className="text-xs"
                    >
                      ✓
                    </span>
                  )}
                </Link>
              );
            })}
          </DesktopDropdown>

          {/* Feedback */}

          <a
            href={FEEDBACK_HREF}
            target="_blank"
            rel="noopener noreferrer"
            className="nav-btn flex items-center gap-2"
            aria-label="అభిప్రాయం పంపండి"
          >
            <MessageCircle size={18} />
            <span>అభిప్రాయం</span>
          </a>

          <OfflineModeButton compact />
        </div>

        {/* ══════════════════════════════════
            MOBILE BUTTON
        ══════════════════════════════════ */}

        <button
          type="button"
          className="md:hidden p-2 rounded-lg focus:outline-none focus:ring-2"
          onClick={() => {
            setMobileOpen(
              (previous) => !previous
            );
            setMobileView("main");
          }}
          aria-label={
            mobileOpen
              ? "మెనూ మూసివేయండి"
              : "మెనూ తెరవండి"
          }
          aria-expanded={mobileOpen}
          aria-controls="mobile-navigation"
        >
          {mobileOpen ? (
            <span
              className="text-xl leading-none"
              aria-hidden="true"
            >
              ×
            </span>
          ) : (
            <Menu
              className="w-6 h-6"
              aria-hidden="true"
            />
          )}
        </button>
      </div>

      {/* ══════════════════════════════════
          MOBILE NAVIGATION
      ══════════════════════════════════ */}

      {mobileOpen && (
        <div
          id="mobile-navigation"
          className="md:hidden mobile-menu max-h-[75vh] overflow-y-auto"
          aria-label="మొబైల్ నావిగేషన్"
        >

          {/* MAIN MOBILE VIEW */}

          {mobileView === "main" && (
            <div className="p-3 space-y-1">

              {/* 1. ఆరంభం */}

              <MobileMainLink
                href="/"
                label="ఆరంభం"
                icon={<Sun size={18} />}
                active={pathname === "/"}
                onClick={closeMobileMenu}
              />

              {/* 2. సంధ్యావందనం */}

              <MobileMenuButton
                label="సంధ్యావందనం"
                icon={<Menu size={18} />}
                active={pathname.startsWith(
                  "/ritualsMantras"
                )}
                onClick={() =>
                  setMobileView("rituals")
                }
              />

              {/* 3. స్తోత్రాలు */}

              <MobileMenuButton
                label="స్తోత్రాలు"
                icon={<BookOpen size={18} />}
                active={pathname.startsWith(
                  "/generalmantras"
                )}
                onClick={() =>
                  setMobileView("general")
                }
              />

              {/* 4. నేర్చుకోండి */}

              <MobileMenuButton
                label="నేర్చుకోండి"
                icon={
                  <GraduationCap size={18} />
                }
                active={groupIsActive(
                  LEARNING_TABS
                )}
                onClick={() =>
                  setMobileView("panchangam")
                }
              />

              {/* 5. మీవి */}

              <MobileMenuButton
                label="మీవి"
                icon={<User size={18} />}
                active={groupIsActive(
                  YOUR_TABS
                )}
                onClick={() =>
                  setMobileView("your")
                }
              />

              {/* Feedback */}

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

              {/* Offline */}

              <div className="pt-2">
                <OfflineModeButton compact />
              </div>
            </div>
          )}

          {/* ═════════════════════════════
              సంధ్యావందనం
          ═════════════════════════════ */}

          {mobileView === "rituals" && (
            <MobileSubView
              title="సంధ్యావందనం"
              icon={<Menu size={18} />}
              onBack={() =>
                setMobileView("main")
              }
            >
              {ritualKeys.map((key) => {
                const active =
                  pathname ===
                  `/ritualsMantras/${key}`;

                return (
                  <Link
                    key={key}
                    href={`/ritualsMantras/${key}`}
                    onClick={closeMobileMenu}
                    className={`mobile-menu-item py-2.5 px-3 border-b flex items-center gap-2 rounded-md ${
                      active
                        ? "nav-dropdown-active"
                        : ""
                    }`}
                    aria-current={
                      active
                        ? "page"
                        : undefined
                    }
                  >
                    <BookOpen size={16} />

                    <span className="flex-1">
                      {
                        ritualsMantras[key]
                          ?.title
                      }
                    </span>

                    {active && (
                      <span aria-hidden="true">
                        ✓
                      </span>
                    )}
                  </Link>
                );
              })}
            </MobileSubView>
          )}

          {/* ═════════════════════════════
              స్తోత్రాలు
          ═════════════════════════════ */}

          {mobileView === "general" && (
            <MobileSubView
              title="స్తోత్రాలు"
              icon={<BookOpen size={18} />}
              onBack={() =>
                setMobileView("main")
              }
            >
              {generalKeys.map((key) => {
                const active =
                  pathname ===
                  `/generalmantras/${key}`;

                return (
                  <Link
                    key={key}
                    href={`/generalmantras/${key}`}
                    onClick={closeMobileMenu}
                    className={`mobile-menu-item py-2.5 px-3 border-b flex items-center gap-2 rounded-md ${
                      active
                        ? "nav-dropdown-active"
                        : ""
                    }`}
                    aria-current={
                      active
                        ? "page"
                        : undefined
                    }
                  >
                    <BookOpen size={16} />

                    <span className="flex-1">
                      {
                        shuklaYajurveda[key]
                          ?.title
                      }
                    </span>

                    {active && (
                      <span aria-hidden="true">
                        ✓
                      </span>
                    )}
                  </Link>
                );
              })}
            </MobileSubView>
          )}

          {/* ═════════════════════════════
              నేర్చుకోండి
          ═════════════════════════════ */}

          {mobileView === "panchangam" && (
            <MobileSubView
              title="నేర్చుకోండి"
              icon={
                <GraduationCap size={18} />
              }
              onBack={() =>
                setMobileView("main")
              }
            >
              {LEARNING_TABS.map((tab) => {
                const active =
                  isActiveHref(tab.href);

                return (
                  <Link
                    key={tab.key}
                    href={tab.href}
                    onClick={closeMobileMenu}
                    className={`mobile-menu-item py-2.5 px-3 border-b flex items-center gap-2 rounded-md ${
                      active
                        ? "nav-dropdown-active"
                        : ""
                    }`}
                    aria-current={
                      active
                        ? "page"
                        : undefined
                    }
                  >
                    <tab.icon size={16} />

                    <span className="flex-1">
                      {tab.label}
                    </span>

                    {active && (
                      <span aria-hidden="true">
                        ✓
                      </span>
                    )}
                  </Link>
                );
              })}
            </MobileSubView>
          )}

          {/* ═════════════════════════════
              మీవి
          ═════════════════════════════ */}

          {mobileView === "your" && (
            <MobileSubView
              title="మీవి"
              icon={<User size={18} />}
              onBack={() =>
                setMobileView("main")
              }
            >
              {YOUR_TABS.map((tab) => {
                const active =
                  isActiveHref(tab.href);

                return (
                  <Link
                    key={tab.key}
                    href={tab.href}
                    onClick={closeMobileMenu}
                    className={`mobile-menu-item py-2.5 px-3 border-b flex items-center gap-2 rounded-md ${
                      active
                        ? "nav-dropdown-active"
                        : ""
                    }`}
                    aria-current={
                      active
                        ? "page"
                        : undefined
                    }
                  >
                    <tab.icon size={16} />

                    <span className="flex-1">
                      {tab.label}
                    </span>

                    {active && (
                      <span aria-hidden="true">
                        ✓
                      </span>
                    )}
                  </Link>
                );
              })}
            </MobileSubView>
          )}
        </div>
      )}
    </nav>
  );
}

/* ═══════════════════════════════════════════
   DESKTOP DROPDOWN
═══════════════════════════════════════════ */

function DesktopDropdown({
  label,
  icon,
  open,
  onToggle,
  active = false,
  scrollable = false,
  align = "left",
  buttonTestId,
  ariaLabel,
  children,
}: {
  label: string;
  icon: React.ReactNode;
  open: boolean;
  onToggle: () => void;
  active?: boolean;
  scrollable?: boolean;
  align?: "left" | "right";
  buttonTestId?: string;
  ariaLabel?: string;
  children: React.ReactNode;
}) {
  return (
    <div className="relative">

      <button
        type="button"
        data-testid={buttonTestId}
        className={`nav-btn flex items-center gap-1 ${
          active
            ? "nav-btn-active"
            : ""
        }`}
        onClick={onToggle}
        aria-haspopup="menu"
        aria-expanded={open}
        aria-label={ariaLabel ?? label}
      >
        {icon}

        <span>{label}</span>

        <ChevronDown
          size={16}
          aria-hidden="true"
          style={{
            transform: open
              ? "rotate(180deg)"
              : undefined,
            transition:
              "transform 0.15s ease",
          }}
        />
      </button>

      {open && (
        <div
          role="menu"
          aria-label={label}
          className={`dropdown-menu ${
            scrollable
              ? "max-h-80 overflow-y-auto"
              : ""
          } ${
            align === "right"
              ? "dropdown-menu--right-aligned"
              : ""
          }`}
        >
          {children}
        </div>
      )}
    </div>
  );
}

/* ═══════════════════════════════════════════
   MOBILE MAIN LINK
═══════════════════════════════════════════ */

function MobileMainLink({
  href,
  label,
  icon,
  active,
  onClick,
}: {
  href: string;
  label: string;
  icon: React.ReactNode;
  active?: boolean;
  onClick: () => void;
}) {
  return (
    <Link
      href={href}
      onClick={onClick}
      className={`mobile-menu-item py-2.5 px-3 flex items-center gap-2 rounded-md ${
        active
          ? "nav-dropdown-active"
          : ""
      }`}
      aria-current={
        active ? "page" : undefined
      }
    >
      {icon}

      <span className="flex-1">
        {label}
      </span>

      {active && (
        <span aria-hidden="true">
          ✓
        </span>
      )}
    </Link>
  );
}

/* ═══════════════════════════════════════════
   MOBILE MENU BUTTON
═══════════════════════════════════════════ */

function MobileMenuButton({
  label,
  icon,
  active,
  onClick,
}: {
  label: string;
  icon: React.ReactNode;
  active?: boolean;
  onClick: () => void;
}) {
  return (
    <button
      type="button"
      className={`mobile-menu-item py-2.5 px-3 w-full text-left flex items-center gap-2 rounded-md ${
        active
          ? "nav-dropdown-active"
          : ""
      }`}
      onClick={onClick}
      aria-label={`${label} మెనూ తెరవండి`}
    >
      {icon}

      <span className="flex-1">
        {label}
      </span>

      {active && (
        <span
          aria-hidden="true"
          className="mr-1"
        >
          ✓
        </span>
      )}

      <span
        className="text-sm opacity-60"
        aria-hidden="true"
      >
        →
      </span>
    </button>
  );
}

/* ═══════════════════════════════════════════
   MOBILE SUB VIEW
═══════════════════════════════════════════ */

function MobileSubView({
  title,
  icon,
  onBack,
  children,
}: {
  title: string;
  icon?: React.ReactNode;
  onBack: () => void;
  children: React.ReactNode;
}) {
  return (
    <div className="p-3">

      {/* Header */}

      <div className="flex items-center gap-2 mb-2">

        <button
          type="button"
          className="mobile-menu-item p-2 rounded-md flex items-center justify-center"
          onClick={onBack}
          aria-label="ప్రధాన మెనూకు వెనక్కి వెళ్లండి"
          title="వెనక్కి"
        >
          <ArrowLeft
            size={18}
            aria-hidden="true"
          />
        </button>

        <div className="flex items-center gap-2 font-semibold">
          {icon}
          <span>{title}</span>
        </div>
      </div>

      {/* Items */}

      <div className="space-y-1">
        {children}
      </div>
    </div>
  );
}