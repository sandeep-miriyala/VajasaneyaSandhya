"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import Image from "next/image";
import React, { useState, useEffect, useRef } from "react";
import { Menu, ExternalLink, X, Sun, BookOpen, Clock, User, CalendarDays } from "lucide-react";

import { ritualsMantras } from "@/data/ritualsMantras";

interface BeforeInstallPromptEvent extends Event {
  readonly platforms: string[];
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: "accepted" | "dismissed"; platform: string }>;
}

const individualTabs = [
  { name: "home", label: "Home", href: "/" },
];

const yourTabs = [
  { name: "pravar", label: "ప్రవర", href: "/PravarForm" },
  { name: "panchangamu", label: "పంచాంగము", href: "/panchangamu" },
  { name: "practicetracker", label: "అనుష్ఠానం", href: "/practicetracker" },
  { name: "KshetraSankalpa", label: "క్షేత్ర సంకల్పాః", href: "/KshetraSankalpa" },

];

export default function NavBar() {
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const [mobileMenu, setMobileMenu] = useState(false);
  const [yourOpen, setYourOpen] = useState(false);

  const [installVisible, setInstallVisible] = useState(false);
  const [deferredPrompt, setDeferredPrompt] = useState<BeforeInstallPromptEvent | null>(null);

  const dropdownRef = useRef<HTMLDivElement>(null);
  const yourRef = useRef<HTMLDivElement>(null);

  const pathname = usePathname() || "/";
  const ritualKeys = Object.keys(ritualsMantras);

  // Identify active tab for highlight
  const activeTab =
    individualTabs.find(tab => tab.href && pathname.startsWith(tab.href)) ||
    yourTabs.find(tab => tab.href && pathname.startsWith(tab.href)) ||
    individualTabs[0];

  // Icons per tab - added panchangamu with CalendarDays icon
  const tabIcons: Record<string, React.ReactNode> = {
    home: <Sun className="inline mr-1" size={16} aria-hidden="true" />,
    pravar: <BookOpen className="inline mr-1" size={16} aria-hidden="true" />,
    practicetracker: <Clock className="inline mr-1" size={16} aria-hidden="true" />,
    KshetraSankalpa: <BookOpen className="inline mr-1" size={16} aria-hidden="true" />,
    panchangamu: <CalendarDays className="inline mr-1" size={16} aria-hidden="true" />,
  };

  // beforeinstallprompt logic remains unchanged
  useEffect(() => {
    function handleBeforeInstallPrompt(e: BeforeInstallPromptEvent) {
      e.preventDefault();
      setDeferredPrompt(e);
      setInstallVisible(true);
    }
    window.addEventListener("beforeinstallprompt", handleBeforeInstallPrompt as EventListener);
    return () => {
      window.removeEventListener("beforeinstallprompt", handleBeforeInstallPrompt as EventListener);
    };
  }, []);

  useEffect(() => {
    if (localStorage.getItem("pwa-install-dismissed") === "true") {
      setInstallVisible(false);
      setDeferredPrompt(null);
    }
  }, []);

  // Click outside dropdown handlers
  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) setDropdownOpen(false);
      if (yourRef.current && !yourRef.current.contains(event.target as Node)) setYourOpen(false);
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const toggleDropdown = () => setDropdownOpen(open => !open);
  const toggleYour = () => setYourOpen(open => !open);
  const toggleMobile = () => setMobileMenu(open => !open);
  const closeMenus = () => {
    setDropdownOpen(false);
    setMobileMenu(false);
    setYourOpen(false);
  };

  const handleInstallClick = async () => {
    if (!deferredPrompt) return;
    deferredPrompt.prompt();
    setInstallVisible(false);
    setDeferredPrompt(null);
    localStorage.setItem("pwa-install-dismissed", "true");
    closeMenus();
  };

  return (
    <nav className="navbar" aria-label="ప్రధాన నావిగేషన్">
      <div className="navbar-container">
       {/* Logo/title */}
<Link
  href="/"
  className="flex items-center gap-4 bg-[#fff9c4] rounded-xl p-2 pr-6 shadow transition-none"
  aria-label="హోమ్ పేజీకి వెళ్ళండి"
  style={{ minWidth: 0 }}
>
  <Image
    src="/icons/LogoStand.png" // Use your actual logo image path
    alt="వాజసనేయీ సంధ్యావందనం లోగో"
    width={80}
    height={58}
    priority
    className="object-contain w-20 h-auto rounded-md"
    // w-20 = 80px, you may adjust as per your needs
  />
  <div className="flex flex-col min-w-0">
    <span
      className="select-none font-extrabold text-[#ffe062] text-xl sm:text-3xl md:text-4xl tracking-tight leading-6 sm:leading-10 drop-shadow"
      style={{ fontFamily: "'Noto Sans Telugu', 'Poppins', sans-serif" }}
    >
      వాజసనేయీ సంధ్యావందనం
    </span>
    <span
      className="select-none font-semibold text-[#fff8e1] text-base sm:text-xl mt-2 leading-snug bg-yellow-500 bg-opacity-70 rounded px-3 py-1 shadow-md"
      style={{
        fontFamily: "'Noto Sans Telugu', sans-serif",
        textShadow: "0 1px 8px #dfa000, 0 1px 2px rgba(0,0,0,0.08)"
      }}
    >
      సంధ్యా వందనం చేయండి - చేయించండి
    </span>
  </div>
</Link>




        {/* Desktop menu */}
        <div className="hidden md:flex right-items" role="menubar">
          {/* Home tab */}
          {individualTabs.map(tab => (
            <Link
              key={tab.name}
              href={tab.href ?? "#"}
              className={`nav-btn ${
                activeTab?.name?.toLowerCase() === tab.name?.toLowerCase()
                  ? "bg-yellow-200 text-yellow-900 border-b-2 border-yellow-600"
                  : "text-[#4e342e] hover:bg-yellow-100 hover:text-yellow-900"
              }`}
              aria-current={activeTab?.name?.toLowerCase() === tab.name?.toLowerCase() ? "page" : undefined}
              role="menuitem"
              tabIndex={0}
            >
              {tabIcons[tab.name?.toLowerCase() ?? ""] ?? null}
              <span>{tab.label}</span>
            </Link>
          ))}

          {/* Your submenu */}
          <div ref={yourRef} className="relative" role="menu" aria-label="Your submenu">
            <button
              onClick={toggleYour}
              className={`nav-btn flex items-center gap-1 ${
                yourTabs.some(tab => tab.href && pathname.startsWith(tab.href))
                  ? "bg-yellow-200 text-yellow-900 border-b-2 border-yellow-600"
                  : "text-[#4e342e] hover:bg-yellow-100 hover:text-yellow-900"
              }`}
              aria-haspopup="true"
              aria-expanded={yourOpen}
              type="button"
              aria-controls="your-dropdown"
            >
              <User size={16} aria-hidden="true" />
              <span>సద్వినియోగం</span>
              <Menu size={14} className="ml-1" aria-hidden="true" />
            </button>
            {yourOpen && (
              <div
                id="your-dropdown"
                className="dropdown-menu scrollable-submenu absolute z-10 mt-1 bg-[#fff8e1] border border-yellow-300 shadow-lg rounded"
                style={{ minWidth: "180px" }}
                role="menu"
              >
                {yourTabs.map(tab => (
                  <Link
                    key={tab.name}
                    href={tab.href ?? "#"}
                    className={`dropdown-link flex items-center gap-2 px-3 py-2 ${
                      tab.href && pathname.startsWith(tab.href)
                        ? "bg-yellow-100 text-yellow-900"
                        : "text-[#4e342e] hover:bg-yellow-50"
                    }`}
                    onClick={() => setYourOpen(false)}
                    role="menuitem"
                    tabIndex={0}
                  >
                    {tabIcons[tab.name?.toLowerCase() ?? ""] ?? null}
                    {tab.label}
                  </Link>
                ))}
              </div>
            )}
          </div>

          {/* PWA Install button */}
          {installVisible && deferredPrompt && (
            <button
              onClick={handleInstallClick}
              className="install-link flex items-center gap-1 px-3 py-1 rounded border border-yellow-600 text-yellow-700 hover:bg-yellow-100 focus:outline-yellow-400 transition"
              aria-label="అప్ ను ఇన్స్థాల్ చేయండి."
              title="అప్ ను ఇన్స్థాల్"
              type="button"
            >
              <ExternalLink className="icon-external-link" aria-hidden="true" size={18} />
              <span>Install App</span>
            </button>
          )}

          {/* Rituals dropdown */}
          <div ref={dropdownRef} className="relative" role="menu" aria-label="సంధ్యావందనం మెను">
            <button
              onClick={toggleDropdown}
              className="dropdown-button focus:outline-yellow-400 flex items-center gap-1"
              aria-haspopup="true"
              aria-expanded={dropdownOpen}
              type="button"
              aria-controls="ritual-dropdown"
            >
              <Menu aria-hidden="true" />
              <span>సంధ్యావందనం</span>
            </button>
            {dropdownOpen && (
              <div
                id="ritual-dropdown"
                className="dropdown-menu scrollable-submenu"
                style={{ maxHeight: "60vh", overflowY: "auto" }}
                role="menu"
              >
                {ritualKeys.map(k => (
                  <Link
                    key={k}
                    href={`/ritualsMantras/${k}`}
                    onClick={() => setDropdownOpen(false)}
                    className="dropdown-link flex items-center gap-2"
                    role="menuitem"
                    tabIndex={0}
                  >
                    <BookOpen size={14} className="text-yellow-600" aria-hidden="true" />
                    {ritualsMantras[k].title}
                  </Link>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Mobile menu toggle */}
        <div className="md:hidden">
          <button
            onClick={toggleMobile}
            aria-label={mobileMenu ? "మెనూను మూసేయి" : "మెను తెరవండి"}
            aria-expanded={mobileMenu}
            className="text-yellow-700 hover:text-yellow-900 focus:outline-yellow-400 p-2 rounded-md"
            type="button"
          >
            {mobileMenu ? <X aria-hidden="true" /> : <Menu aria-hidden="true" />}
          </button>
        </div>
      </div>

      {/* Mobile menu */}
      {mobileMenu && (
        <div className="bg-[#fff8e1] p-4 border-t border-yellow-300 shadow-lg" role="menu" aria-label="మొబైల్ నావిగేషన్ మెను">
          {/* Home tab */}
          {individualTabs.map(tab => (
            <Link
              key={tab.name}
              href={tab.href ?? "#"}
              onClick={closeMenus}
              className={`block px-3 py-2 rounded-md mb-2 font-semibold flex items-center gap-2 ${
                activeTab?.name?.toLowerCase() === tab.name?.toLowerCase()
                  ? "bg-yellow-200 text-yellow-900"
                  : "text-[#4e342e] hover:bg-yellow-100 hover:text-yellow-900"
              }`}
              role="menuitem"
              tabIndex={0}
            >
              {tabIcons[tab.name?.toLowerCase() ?? ""] ?? null}
              {tab.label}
            </Link>
          ))}

          {/* 'Your' submenu for mobile */}
          <div className="mt-2">
            <h3 className="text-yellow-900 font-semibold mb-1 flex items-center gap-1">
              <User size={16} aria-hidden="true" /> సద్వినియోగం
            </h3>
            {yourTabs.map(tab => (
              <Link
                key={tab.name}
                href={tab.href ?? "#"}
                onClick={closeMenus}
                className={`block px-3 py-2 rounded-md mb-2 flex items-center gap-2 text-[#4e342e] hover:bg-yellow-100${
                  tab.href && pathname.startsWith(tab.href) ? " bg-yellow-100 text-yellow-900" : ""
                }`}
                role="menuitem"
                tabIndex={0}
              >
                {tabIcons[tab.name?.toLowerCase() ?? ""] ?? null}
                {tab.label}
              </Link>
            ))}
          </div>

          {/* PWA Install button */}
          {installVisible && deferredPrompt && (
            <button
              onClick={handleInstallClick}
              className="install-link w-full flex justify-center mb-3 gap-2 border border-yellow-600 text-yellow-700 rounded px-3 py-2 hover:bg-yellow-100 focus:outline-yellow-400 transition"
              aria-label="అప్ ను ఇన్ స్థాల్ చేయండి"
              type="button"
            >
              <ExternalLink className="icon-external-link" aria-hidden="true" size={18} />
              <span>Install App</span>
            </button>
          )}

          <div className="mt-4 scrollable-submenu" style={{ maxHeight: "60vh", overflowY: "auto" }} role="menu" aria-label="సంధ్యావందనం లింకులు">
            <h3 className="text-yellow-800 font-semibold mb-2 flex items-center gap-1">
              <BookOpen size={16} aria-hidden="true" />
              సంధ్యా వందనం
            </h3>
            {ritualKeys.map(k => (
              <Link
                key={k}
                href={`/ritualsMantras/${k}`}
                onClick={closeMenus}
                className="block px-3 py-2 rounded-md text-yellow-900 hover:bg-yellow-100 flex items-center gap-2"
                role="menuitem"
                tabIndex={0}
              >
                <BookOpen size={14} className="text-yellow-600" aria-hidden="true" />
                {ritualsMantras[k].title}
              </Link>
            ))}
          </div>
        </div>
      )}
    </nav>
  );
}
