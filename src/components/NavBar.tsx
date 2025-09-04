"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import Image from "next/image";
import React, { useState, useEffect, useRef } from "react";
import { Menu, ExternalLink, X, Sun, BookOpen, Clock } from "lucide-react";

import { ritualsMantras } from "@/data/ritualsMantras";

interface BeforeInstallPromptEvent extends Event {
  readonly platforms: string[];
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: "accepted" | "dismissed"; platform: string }>;
}

type Tab = {
  name: string;
  label: string;
  href?: string;
  isInstall?: boolean;
};

export default function NavBar() {
  // State to manage dropdown and mobile menu open/close
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const [mobileMenu, setMobileMenu] = useState(false);

  // State for PWA install prompt visibility and deferred prompt event
  const [installVisible, setInstallVisible] = useState(false);
  const [deferredPrompt, setDeferredPrompt] =
    useState<BeforeInstallPromptEvent | null>(null);

  // Dropdown ref to detect clicks outside dropdown to close it
  const dropdownRef = useRef<HTMLDivElement>(null);

  // Current pathname for active tab highlight
  const pathname = usePathname() || "/";

  const ritualKeys = Object.keys(ritualsMantras);

  // Navigation tabs definition
  const tabs: Tab[] = [
    { name: "home", label: "Home", href: "/" },
    { name: "pravar", label: "ప్రవర", href: "/PravarForm" },
    { name: "practicetracker", label: "అనుష్ఠానం", href: "/practicetracker" },
     { name: "KshetraSankalpa", label: "క్షేత్రసంకల్పాః", href: "/KshetraSankalpa" },
  ];

  // Listen for native beforeinstallprompt event to show custom install button
  useEffect(() => {
    function handleBeforeInstallPrompt(e: BeforeInstallPromptEvent) {
      e.preventDefault(); // Prevent default prompt to allow custom prompt
      setDeferredPrompt(e);
      setInstallVisible(true);
    }

    window.addEventListener("beforeinstallprompt", handleBeforeInstallPrompt as EventListener);

    return () => {
      window.removeEventListener("beforeinstallprompt", handleBeforeInstallPrompt as EventListener);
    };
  }, []);

  // Check if install prompt dismissed previously and hide install button if so
  useEffect(() => {
    if (localStorage.getItem("pwa-install-dismissed") === "true") {
      setInstallVisible(false);
      setDeferredPrompt(null);
    }
  }, []);

  // Close dropdown if clicking outside it
  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setDropdownOpen(false);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const toggleDropdown = () => setDropdownOpen((open) => !open);
  const toggleMobile = () => setMobileMenu((open) => !open);
  const closeMenus = () => {
    setDropdownOpen(false);
    setMobileMenu(false);
  };

  // Trigger native install prompt and handle user choice
  const handleInstallClick = async () => {
    if (!deferredPrompt) return;

    deferredPrompt.prompt();

    setInstallVisible(false);
    setDeferredPrompt(null);

    // Remember dismissal to not show install button again
    localStorage.setItem("pwa-install-dismissed", "true");

    closeMenus();
  };

  // Determine active tab based on current pathname
  const activeTab =
    tabs.find(
      (tab) =>
        tab.href &&
        (pathname === tab.href || pathname.startsWith(tab.href))
    ) || tabs[0];

  // Icons mapped to tab names (lowercase)
  const tabIcons: Record<string, React.ReactNode> = {
    home: <Sun className="inline mr-1" size={16} aria-hidden="true" />,
    provar: <BookOpen className="inline mr-1" size={16} aria-hidden="true" />,
    practicetracker: <Clock className="inline mr-1" size={16} aria-hidden="true" />,
  };

  return (
    <nav className="navbar" aria-label="ప్రధాన నావిగేషన్">
      <div className="navbar-container">
        {/* Logo and title */}
        <Link
          href="/"
          className="logo-title"
          aria-label="వాజసనేయీ సంధ్యావందనం హోమ్ పేజీకి వెళ్ళండి"
        >
          <Image
            src="/icons/Logo.png"
            alt="వాజసనేయీ సంధ్యావందనం లో"
            width={36}
            height={36}
            className="logo-img"
          />
          <span className="title-text select-none">వాజసనేయీ సంధ్యావందనం</span>
        </Link>

        {/* Desktop menu */}
        <div className="hidden md:flex right-items" role="menubar">
          {tabs.map((tab) => (
            <Link
              key={tab.name}
              href={tab.href ?? "#"}
              className={`nav-btn ${
                activeTab.name.toLowerCase() === tab.name.toLowerCase()
                  ? "bg-yellow-200 text-yellow-900 border-b-2 border-yellow-600"
                  : "text-[#4e342e] hover:bg-yellow-100 hover:text-yellow-900"
              }`}
              aria-current={
                activeTab.name.toLowerCase() === tab.name.toLowerCase()
                  ? "page"
                  : undefined
              }
              role="menuitem"
              tabIndex={0}
            >
              {tabIcons[tab.name.toLowerCase()] ?? null}
              <span>{tab.label}</span>
            </Link>
          ))}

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
          <div
            ref={dropdownRef}
            className="relative"
            role="menu"
            aria-label="సంధ్యావందనం మెను"
          >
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
                {ritualKeys.map((k) => (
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
        <div
          className="bg-[#fff8e1] p-4 border-t border-yellow-300 shadow-lg"
          role="menu"
          aria-label="మొబైల్ నావిగేషన్ మెను"
        >
          {tabs.map((tab) => (
            <Link
              key={tab.name}
              href={tab.href ?? "#"}
              onClick={closeMenus}
              className={`block px-3 py-2 rounded-md mb-2 font-semibold flex items-center gap-2 ${
                activeTab.name.toLowerCase() === tab.name.toLowerCase()
                  ? "bg-yellow-200 text-yellow-900"
                  : "text-[#4e342e] hover:bg-yellow-100 hover:text-yellow-900"
              }`}
              role="menuitem"
              tabIndex={0}
            >
              {tabIcons[tab.name.toLowerCase()] ?? null}
              {tab.label}
            </Link>
          ))}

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

          <div
            className="mt-4 scrollable-submenu"
            style={{ maxHeight: "60vh", overflowY: "auto" }}
            role="menu"
            aria-label="సంధ్యావందనం లింకులు"
          >
            <h3 className="text-yellow-800 font-semibold mb-2 flex items-center gap-1">
              <BookOpen size={16} aria-hidden="true" />
              సంధ్యా వందనం
            </h3>
            {ritualKeys.map((k) => (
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
