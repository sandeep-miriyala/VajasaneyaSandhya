"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import Image from "next/image";
import React, { useState, useEffect, useRef } from "react";
import { Menu, ExternalLink, X } from "lucide-react";

import { rituals } from '@/data/rituals';
import { useInstallApp } from '@/components/InstallAppContext';
import { usePWAInstallPrompt } from '@/components/usePWAInstallPrompt'; // Adjust path

type Tab = {
  name: string;
  label: string;
  href?: string;
  isInstall?: boolean;
};

export default function NavBar() {
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const [mobileMenu, setMobileMenu] = useState(false);
  const [installVisible, setInstallVisible] = useState(true);

  const dropdownRef = useRef<HTMLDivElement>(null);

  const { triggerPopup } = useInstallApp();
  const { isInstalled, isReady } = usePWAInstallPrompt();

  const pathname = usePathname() || '/';

  const ritualKeys = Object.keys(rituals);

  const tabs: Tab[] = [
    { name: 'home', label: 'Home', href: '/' },
    { name: 'pravar', label: 'ప్రవర', href: '/PravarForm' },
  ];

  if (!isInstalled && isReady && installVisible) {
    tabs.push({ name: 'install', label: 'Install App', isInstall: true });
  }

  const activeTab = tabs.find(tab => tab.href && (pathname === tab.href || pathname.startsWith(tab.href))) || tabs[0];

  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setDropdownOpen(false);
      }
    }
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  useEffect(() => {
    const dismissed = localStorage.getItem('pwa-install-dismissed');
    if (dismissed === 'true' || isInstalled) {
      setInstallVisible(false);
    } else {
      setInstallVisible(true);
    }
  }, [isInstalled]);

  const toggleDropdown = () => setDropdownOpen(o => !o);
  const toggleMobile = () => setMobileMenu(o => !o);
  const closeMenus = () => {
    setDropdownOpen(false);
    setMobileMenu(false);
  };

  const handleInstallClick = () => {
    triggerPopup();
    localStorage.setItem('pwa-install-dismissed', 'true');
    setInstallVisible(false);
    closeMenus();
  };

  return (
    <nav className="navbar">
      <div className="navbar-container">
        {/* Logo and title */}
        <Link href="/" className="logo-title" aria-label="వాజసనేయీ సంధ్యావందనం">
          <Image src="/icons/Logo.png" alt="Logo" width={36} height={36} className="logo-img" />
          <span className="title-text select-none">వాజసనేయీ సంధ్యావందనం</span>
        </Link>

        {/* Desktop Nav */}
        <div className="hidden md:flex right-items">
          {tabs.map(tab =>
            tab.isInstall ? (
              <button
                key="install"
                onClick={handleInstallClick}
                className="install-link"
                aria-label="Install App"
                type="button"
              >
                <ExternalLink className="icon-external-link" />
                <span>{tab.label}</span>
              </button>
            ) : (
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
            )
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
              <div className="dropdown-menu">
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

        {/* Mobile Menu Toggle */}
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

      {/* Mobile Menu */}
      {mobileMenu && (
        <div className="bg-[#fff8e1] p-4 border-t border-yellow-300 shadow-lg">
          {tabs.map(tab =>
            tab.isInstall ? (
              <button
                key="install-mobile"
                onClick={handleInstallClick}
                className="install-link w-full flex justify-center mb-3 gap-2"
                aria-label="Install App"
                type="button"
              >
                <ExternalLink className="icon-external-link" />
                <span>{tab.label}</span>
              </button>
            ) : (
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
            )
          )}

          <div className="mt-4 scrollable-submenu">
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
