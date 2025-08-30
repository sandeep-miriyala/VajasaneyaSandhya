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
 
};

export default function NavBar() {
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const [mobileMenu, setMobileMenu] = useState(false);
  const [installVisible, setInstallVisible] = useState(true);

  const dropdownRef = useRef<HTMLDivElement>(null);

  const { triggerPopup } = useInstallApp();
  const { isInstalled } = usePWAInstallPrompt();

  const pathname = usePathname() || '/';

  const ritualKeys = Object.keys(rituals);

 const tabs: Omit<Tab, "Icon">[] = [
  { name: "home", label: "Home", href: "/" },
  { name: "pravar", label: "ప్రవర", href: "/PravarForm" },
];


  const activeTab = tabs.find(tab => pathname === tab.href || pathname.startsWith(tab.href + '/')) ?? tabs[0];

  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setDropdownOpen(false);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const toggleDropdown = () => setDropdownOpen(o => !o);
  const toggleMobile = () => setMobileMenu(o => !o);
  const closeMenus = () => {
    setDropdownOpen(false);
    setMobileMenu(false);
  };

  const handleInstallClick = () => {
    triggerPopup();
    setInstallVisible(false);
    closeMenus();
  };

  const handleMouseEnterInstall = () => setInstallVisible(false);
  const handleMouseLeaveInstall = () => {
    if (!isInstalled) setInstallVisible(true);
  };

  return (
    <nav className="bg-white shadow-md">
      <div className="max-w-7xl mx-auto flex items-center justify-between p-4">
        {/* Logo and Title */}
        <Link href="/" className="flex items-center space-x-3" aria-label="వాజసనేయీ సంధ్యావందనం">
          <Image src="/icons/Logo.png" alt="Logo" width={40} height={40} />
          <span className="text-xl font-bold text-yellow-800 select-none">వాజసనేయీ సంధ్యావందనం</span>
        </Link>

        {/* Desktop Navigation */}
        <div className="hidden md:flex items-center space-x-8">
          {tabs.map(({ name, label, href }) => {
            const isActive = name === activeTab.name;
            return (
              <Link
                key={name}
                href={href}
                className={`flex items-center gap-1 px-3 py-2 rounded-md cursor-pointer text-base font-semibold ${
                  isActive ? "bg-yellow-200 text-yellow-900 border-b-2 border-yellow-600" : "text-gray-700 hover:bg-yellow-100 hover:text-yellow-900"
                }`}
                aria-current={isActive ? "page" : undefined}
              >
             {/*    <Icon height={20} width={20} /> */}
                <span>{label}</span>
              </Link>
            );
          })}

          {/* Install App Button */}
          {(!isInstalled && installVisible) && (
            <button
              onClick={handleInstallClick}
              onMouseEnter={handleMouseEnterInstall}
              onMouseLeave={handleMouseLeaveInstall}
              className="flex items-center gap-1 bg-yellow-500 text-white px-3 py-2 rounded-md hover:bg-yellow-600 transition"
              aria-label="యాప్ ఇన్;స్టాల్"
            >
              <ExternalLink height={18} width={18} />
              <span>యాప్ ఇన్;స్టాల్</span>
            </button>
          )}

          {/* Rituals Dropdown */}
          <div ref={dropdownRef} className="relative">
            <button
              onClick={toggleDropdown}
              className="flex items-center gap-1 text-yellow-700 hover:text-yellow-900 focus:outline-yellow-600"
              aria-haspopup="true"
              aria-expanded={dropdownOpen}
              type="button"
            >
              <Menu height={20} width={20} />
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

        {/* Mobile menu button */}
        <div className="md:hidden">
          <button
            onClick={toggleMobile}
            aria-label="Toggle menu"
            aria-expanded={mobileMenu}
            className="p-2 rounded-md text-yellow-700 hover:text-yellow-900 focus:outline-yellow-600"
          >
            {mobileMenu ? <X height={24} width={24} /> : <Menu height={24} width={24} />}
          </button>
        </div>
      </div>

      {/* Mobile menu */}
      {mobileMenu && (
        <div className="bg-cream p-4 border-t border-gray-200 shadow-lg">
          {tabs.map(({ name, label, href }) => {
            const isActive = name === activeTab.name;
            return (
              <Link
                key={name}
                href={href}
                onClick={closeMenus}
                className={`flex items-center gap-1 px-3 py-2 rounded-md mb-2 cursor-pointer ${
                  isActive ? "bg-yellow-200 text-yellow-900" : "text-gray-700 hover:bg-yellow-100 hover:text-yellow-900"
                }`}
              >
              {/*   <Icon height={18} width={18} /> */}
                <span>{label}</span>
              </Link>
            );
          })}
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
          {(!isInstalled && installVisible) && (
            <button
              onClick={() => {
                triggerPopup();
                setInstallVisible(false);
                closeMenus();
              }}
              className="flex items-center gap-1 bg-yellow-500 text-white px-4 py-2 rounded-md mt-4 w-full justify-center hover:bg-yellow-600 transition"
              aria-label="యాప్ ఇన్;స్టాల్"
            >
              <ExternalLink height={18} width={18} />
              <span>యాప్ ఇన్;స్టాల్</span>
            </button>
          )}
        </div>
      )}
    </nav>
  );
}
