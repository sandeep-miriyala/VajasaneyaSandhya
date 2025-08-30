"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import Image from "next/image";
import React, { useState, useEffect, useRef } from "react";
import { Menu, ExternalLink, X, Home, User } from "lucide-react";

import { rituals } from '@/data/rituals';
import { useInstallApp } from '@/components/InstallAppContext';
import { usePWAInstallPrompt } from '@/components/usePWAInstallPrompt'; // Adjust path
type Tab = {
  name: "home" | "pravar";
  label: string;
  href: string;
  Icon: React.ComponentType<React.SVGProps<SVGSVGElement>>;
};

export default function NavBar() {
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const [mobileMenu, setMobileMenu] = useState(false);
  const [installVisible, setInstallVisible] = useState(true);

  const ritualKeys = Object.keys(rituals);
  const dropdownRef = useRef<HTMLDivElement>(null);

  const { triggerPopup } = useInstallApp();
  const { isInstalled } = usePWAInstallPrompt();

  const pathname = usePathname() || '/';

  const tabs: Tab[] = [
    { name: "home", label: "ముఖద్వారం", href: "/", Icon: Home },
    { name: "pravar", label: "ప్రవర", href: "/PravarForm", Icon: User },
  ];

  const activeTab = tabs.find(tab => pathname === tab.href || pathname.startsWith(tab.href + '/')) || tabs[0];

  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setDropdownOpen(false);
      }
    }
    document.addEventListener('mousedown', handleClickOutside);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, []);

  const toggleDropdown = () => setDropdownOpen(o => !o);
  const toggleMobile = () => setMobileMenu(o => !o);
  const closeMenus = () => {
    setDropdownOpen(false);
    setMobileMenu(false);
  };

  const handleInstallMouseEnter = () => setInstallVisible(false);
  const handleInstallMouseLeave = () => setInstallVisible(true);

  return (
    <nav className="navbar">
      <div className="navbar-container">

        {/* Logo and Title */}
        <Link href="/" className="logo-title" aria-label="వాజసనేయీ సంధ్యావందనం">
          <Image src="/icons/Logo.png" alt="Logo" width={36} height={36} className="logo-img" />
          <span className="title-text select-none">వాజసనేయీ సంధ్యావందనం</span>
        </Link>

        {/* Desktop Navigation */}
        <div className="flex items-center space-x-4">

          {/* Tabs */}
          <div className="hidden md:flex space-x-8">
            {tabs.map(({ name, label, href, Icon }) => {
              const isActive = activeTab.name === name;
              return (
                <Link
                  key={name}
                  href={href}
                  className={`navbtn flex items-center gap-2 ${isActive ? 'text-yellow-400 border-b-2 border-yellow-400 font-semibold' : 'text-brown-800'}`}
                  aria-current={isActive ? 'page' : undefined}
                >
                  <Icon height={18} width={18} />
                  {label}
                </Link>
              );
            })}

            {/* Install Button */}
            {!isInstalled && installVisible && (
              <button
                onClick={triggerPopup}
                onMouseEnter={handleInstallMouseEnter}
                onMouseLeave={handleInstallMouseLeave}
                className="install-btn ml-4 flex items-center gap-1 text-yellow-700 hover:text-yellow-600 transition-colors"
                aria-label="యాప్ ఇన్‌స్టాల్"
              >
                <ExternalLink className="icon" />
                యాప్ ఇన్‌స్టాల్
              </button>
            )}

            {/* Rituals Dropdown */}
            <div className="relative" ref={dropdownRef}>
              <button
                onClick={toggleDropdown}
                aria-haspopup="true"
                aria-expanded={dropdownOpen}
                className="dropdown-btn flex items-center gap-2 text-yellow-700 hover:text-yellow-600 transition-colors"
                type="button"
              >
                <Menu height={18} width={18} />
                <span className="hidden md:inline"> సంధ్యా వందనం</span>
              </button>
              {dropdownOpen && (
                <div className="dropdown-menu max-h-64 overflow-auto" role="menu" aria-orientation="vertical">
                  {ritualKeys.map(k => (
                    <Link key={k} href={`/rituals/${k}`} onClick={() => setDropdownOpen(false)} className="dropdown-link" role="menuitem" tabIndex={0}>
                      {rituals[k].title}
                    </Link>
                  ))}
                </div>
              )}
            </div>
          </div>

          {/* Mobile Toggle */}
          <div className="md:hidden">
            <button
              onClick={toggleMobile}
              className="p-2 rounded-md text-yellow-700 hover:text-yellow-600 transition-colors"
              aria-label="మెను టోగ్గుల్"
              aria-expanded={mobileMenu}
            >
              {mobileMenu ? <X height={24} width={24} /> : <Menu height={24} width={24} />}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile Menu */}
      {mobileMenu && (
        <div className="mobile-menu bg-cream rounded shadow-lg mt-2 p-4">

          {/* Tabs */}
          {tabs.map(({ name, label, href, Icon }) => (
            <Link
              key={name}
              href={href}
              onClick={closeMenus}
              className={`mobile-link flex items-center gap-2 mb-2 ${activeTab.name === name ? 'text-yellow-400 font-semibold' : 'text-brown-800'}`}
            >
              <Icon height={18} width={18} />
              {label}
            </Link>
          ))}

          {/* Rituals List */}
          <div className="mt-4">
            <h4 className="text-yellow-700 font-semibold mb-2">సంధ్యా వందనం</h4>
            {ritualKeys.map(k => (
              <Link
                key={k}
                href={`/rituals/${k}`}
                onClick={closeMenus}
                className="block mb-1 text-yellow-700 hover:text-yellow-600"
              >
                {rituals[k].title}
              </Link>
            ))}
          </div>

          {/* Mobile Install Button */}
          {!isInstalled && (
            <button
              onClick={() => { triggerPopup(); closeMenus(); }}
              className="install-btn mt-4 flex items-center gap-1 text-yellow-700 hover:text-yellow-600 transition-colors"
              aria-label="యాప్ ఇన్‌స్టాల్"
            >
              <ExternalLink className="icon" />
              యాప్ ఇన్‌స్టాల్
            </button>
          )}
        </div>
      )}
    </nav>
  );
}
