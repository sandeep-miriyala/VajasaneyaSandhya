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

  // Compose tabs array dynamically: include install button as a tab if appropriate
  const tabs: Tab[] = [
    { name: 'home', label: 'Home', href: '/' },
    { name: 'pravar', label: 'ప్రవర', href: '/PravarForm' },
  ];

  if (!isInstalled && isReady && installVisible) {
    tabs.push({ name: 'install', label: 'Install App', isInstall: true });
  }

  const activeTab = tabs.find(tab => tab.href && (pathname === tab.href || pathname.startsWith(tab.href))) || tabs[0];

  useEffect(() => {
    // Close dropdown on outside click
    function handleClickOutside(event: MouseEvent) {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setDropdownOpen(false);
      }
    }
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  // Persist dismiss status to localStorage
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
    <nav className="bg-white shadow-md">
      <div className="max-w-7xl mx-auto flex items-center justify-between p-4">
        {/* Logo and title */}
        <Link href="/" className="flex items-center space-x-3" aria-label="వాజసనేయీ సంధ్యావందనం">
          <Image src="/icons/Logo.png" alt="Logo" width={40} height={40} />
          <span className="text-xl font-bold text-yellow-800 select-none">వాజసనేయీ సంధ్యావందనం</span>
        </Link>

        {/* Desktop Nav */}
        <div className="hidden md:flex items-center space-x-8">
          {tabs.map(tab => (
            tab.isInstall ? (
              <button
                key="install"
                onClick={handleInstallClick}
                className="flex items-center gap-1 bg-yellow-500 text-white px-3 py-2 rounded-md hover:bg-yellow-600 transition text-base font-semibold"
                aria-label="Install App"
                type="button"
              >
                <ExternalLink />
                <span>{tab.label}</span>
              </button>
            ) : (
              <Link
                key={tab.name}
                href={tab.href!}
                className={`flex items-center gap-1 px-3 py-2 rounded-md cursor-pointer text-base font-semibold ${
                  activeTab.name === tab.name
                    ? 'bg-yellow-200 text-yellow-900 border-b-2 border-yellow-600'
                    : 'text-gray-700 hover:bg-yellow-100 hover:text-yellow-900'
                }`}
                aria-current={activeTab.name === tab.name ? 'page' : undefined}
              >
                <span>{tab.label}</span>
              </Link>
            )
          ))}

          {/* Rituals Dropdown */}
          <div ref={dropdownRef} className="relative">
            <button
              onClick={toggleDropdown}
              className="flex items-center gap-1 text-yellow-700 hover:text-yellow-900 focus:outline-yellow-600"
              aria-haspopup="true"
              aria-expanded={dropdownOpen}
              type="button"
            >
              <Menu />
              <span>సంధ్యావందనం</span>
            </button>
            {dropdownOpen && (
              <div className="absolute right-0 mt-2 w-48 bg-white border border-gray-200 rounded-md shadow-lg max-h-64 overflow-auto z-30">
                {ritualKeys.map(k => (
                  <Link
                    key={k}
                    href={`/rituals/${k}`}
                    onClick={() => setDropdownOpen(false)}
                    className="block px-4 py-2 text-gray-700 hover:bg-yellow-100 hover:text-yellow-900"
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
            className="p-2 rounded-md text-yellow-700 hover:text-yellow-900 focus:outline-yellow-600"
            type="button"
          >
            {mobileMenu ? <X /> : <Menu />}
          </button>
        </div>
      </div>

      {/* Mobile Menu */}
      {mobileMenu && (
        <div className="bg-cream p-4 border-t border-gray-200 shadow-lg">
          {tabs.map(tab => (
            tab.isInstall ? (
              <button
                key="install-mobile"
                onClick={handleInstallClick}
                className="flex items-center gap-1 bg-yellow-500 text-white px-3 py-2 rounded-md mb-2 w-full justify-center hover:bg-yellow-600 transition text-base font-semibold"
                aria-label="Install App"
                type="button"
              >
                <ExternalLink />
                <span>{tab.label}</span>
              </button>
            ) : (
              <Link
                key={tab.name}
                href={tab.href!}
                onClick={closeMenus}
                className={`flex items-center gap-1 px-3 py-2 rounded-md mb-2 cursor-pointer text-base font-semibold ${
                  activeTab.name === tab.name
                    ? 'bg-yellow-200 text-yellow-900'
                    : 'text-gray-700 hover:bg-yellow-100 hover:text-yellow-900'
                }`}
              >
                <span>{tab.label}</span>
              </Link>
            )
          ))}

          <div className="mt-4">
            <h3 className="text-yellow-800 font-semibold mb-1">సంధ్యావందనం</h3>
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
