"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import Image from "next/image";
import React, { useState, useEffect, useRef } from "react";
import { Menu, ExternalLink, X } from "lucide-react";

import { rituals } from '@/data/rituals';



// Define typing for PWA beforeinstallprompt event
interface BeforeInstallPromptEvent extends Event {
  readonly platforms: string[];
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: 'accepted' | 'dismissed'; platform: string }>;
}

type Tab = {
  name: string;
  label: string;
  href?: string;
  isInstall?: boolean;
};

export default function NavBar() {
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const [mobileMenu, setMobileMenu] = useState(false);
  const [installVisible, setInstallVisible] = useState(false);
  const [deferredPrompt, setDeferredPrompt] = useState<BeforeInstallPromptEvent | null>(null);

  const dropdownRef = useRef<HTMLDivElement>(null);
  const pathname = usePathname() || '/';
  const ritualKeys = Object.keys(rituals);

  const tabs: Tab[] = [
    { name: 'home', label: 'Home', href: '/' },
    { name: 'pravar', label: 'ప్రవర', href: '/PravarForm' },
    { name: 'PracticeTracker', label: 'సాధన రోజువారి ట్రాకింగ్', href: '/practicetracker' },
  ];

  useEffect(() => {
    function handleBeforeInstallPrompt(e: BeforeInstallPromptEvent) {
      e.preventDefault();
      setDeferredPrompt(e);
      setInstallVisible(true);
    }

    window.addEventListener('beforeinstallprompt', handleBeforeInstallPrompt as EventListener);

  const isStandalone = window.matchMedia('(display-mode: standalone)').matches || window.navigator.standalone === true;

    return () => {
      window.removeEventListener('beforeinstallprompt', handleBeforeInstallPrompt as EventListener);
    };
  }, []);

  useEffect(() => {
    const dismissed = localStorage.getItem('pwa-install-dismissed') === 'true';
    if (dismissed) {
      setInstallVisible(false);
      setDeferredPrompt(null);
    }
  }, []);

  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setDropdownOpen(false);
      }
    }
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const toggleDropdown = () => setDropdownOpen(o => !o);
  const toggleMobile = () => setMobileMenu(o => !o);
  const closeMenus = () => {
    setDropdownOpen(false);
    setMobileMenu(false);
  };

  const handleInstallClick = async () => {
    if (!deferredPrompt) return;

    deferredPrompt.prompt();
    // You can await and handle the user's choice if needed:
    // const choiceResult = await deferredPrompt.userChoice;

    setInstallVisible(false);
    setDeferredPrompt(null);
    localStorage.setItem('pwa-install-dismissed', 'true');
    closeMenus();
  };

  const activeTab = tabs.find(tab => tab.href && (pathname === tab.href || pathname.startsWith(tab.href))) || tabs[0];

  return (
    <nav className="navbar">
      <div className="navbar-container">
        {/* Logo and site title */}
        <Link href="/" className="logo-title" aria-label="వాజసనేయీ సంధ్యావందనం">
          <Image src="/icons/Logo.png" alt="Logo" width={36} height={36} className="logo-img" />
          <span className="title-text select-none">వాజసనేయీ సంధ్యావందనం</span>
        </Link>

        {/* Desktop nav */}
        <div className="hidden md:flex right-items">
          {tabs.map(tab => (
            <Link
              key={tab.name}
              href={tab.href!}
              className={`nav-btn ${
                activeTab.name === tab.name
                  ? 'bg-yellow-200 text-yellow-900 border-b-2 border-yellow-600'
                  : 'text-[#4e342e] hover:bg-yellow-100 hover:text-yellow-900'
              }`}
              aria-current={activeTab.name === tab.name ? 'page' : undefined}
            >
              <span>{tab.label}</span>
            </Link>
          ))}

          {installVisible && deferredPrompt && (
            <button
              onClick={handleInstallClick}
              className="install-link"
              aria-label="Install App"
              type="button"
            >
              <ExternalLink className="icon-external-link" />
              <span>Install App</span>
            </button>
          )}

          {/* Rituals Dropdown */}
          <div ref={dropdownRef} className="relative">
            <button
              onClick={toggleDropdown}
              className="dropdown-button focus:outline-yellow-400"
              aria-haspopup="true"
              aria-expanded={dropdownOpen}
              type="button"
            >
              <Menu />
              <span>సంధ్యావందనం</span>
            </button>
            {dropdownOpen && (
              <div className="dropdown-menu scrollable-submenu" style={{ maxHeight: '60vh', overflowY: 'auto' }}>
                {ritualKeys.map(k => (
                  <Link
                    key={k}
                    href={`/rituals/${k}`}
                    onClick={() => setDropdownOpen(false)}
                    className="dropdown-link"
                  >
                    {rituals[k].title}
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
            aria-label="Toggle menu"
            aria-expanded={mobileMenu}
            className="text-yellow-700 hover:text-yellow-900 focus:outline-yellow-400 p-2 rounded-md"
            type="button"
          >
            {mobileMenu ? <X /> : <Menu />}
          </button>
        </div>
      </div>

      {/* Mobile menu */}
      {mobileMenu && (
        <div className="bg-[#fff8e1] p-4 border-t border-yellow-300 shadow-lg">
          {tabs.map(tab => (
            <Link
              key={tab.name}
              href={tab.href!}
              onClick={closeMenus}
              className={`block px-3 py-2 rounded-md mb-2 font-semibold ${
                activeTab.name === tab.name
                  ? 'bg-yellow-200 text-yellow-900'
                  : 'text-[#4e342e] hover:bg-yellow-100 hover:text-yellow-900'
              }`}
            >
              {tab.label}
            </Link>
          ))}

          {installVisible && deferredPrompt && (
            <button
              onClick={handleInstallClick}
              className="install-link w-full flex justify-center mb-3 gap-2"
              aria-label="Install App"
              type="button"
            >
              <ExternalLink className="icon-external-link" />
              <span>Install App</span>
            </button>
          )}

          <div className="mt-4 scrollable-submenu" style={{ maxHeight: '60vh', overflowY: 'auto' }}>
            <h3 className="text-yellow-800 font-semibold mb-2">సంధ్యావందనం</h3>
            {ritualKeys.map(k => (
              <Link
                key={k}
                href={`/rituals/${k}`}
                onClick={closeMenus}
                className="block px-3 py-2 rounded-md text-yellow-900 hover:bg-yellow-100"
              >
                {rituals[k].title}
              </Link>
            ))}
          </div>
        </div>
      )}
    </nav>
  );
}
