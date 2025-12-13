"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import Image from "next/image";
import React, { useState, useRef, useEffect } from "react";
import {
  Sun,
  BookOpen,
  Clock,
  User,
  CalendarDays,
  Menu,
} from "lucide-react";

import { ritualsMantras } from "@/data/ritualsMantras";
import { useInstallApp } from "@/components/InstallAppContext";
import HamburgerIcon from "@/components/HamburgerIcon";

/* ------------------ MENU DATA ------------------ */

const MAIN_TABS = [
  { key: "home", label: "Home", href: "/", icon: Sun },
];

const YOUR_TABS = [
  { key: "pravar", label: "ప్రవర", href: "/PravarForm", icon: BookOpen },
  { key: "panchangamu", label: "పంచాంగము", href: "/panchangamu", icon: CalendarDays },
  { key: "practicetracker", label: "అనుష్ఠానం", href: "/practicetracker", icon: Clock },
  { key: "KshetraSankalpa", label: "క్షేత్ర సంకల్పాః", href: "/KshetraSankalpa", icon: BookOpen },
];

export default function NavBar() {
  const pathname = usePathname() || "/";
  const ritualKeys = Object.keys(ritualsMantras);
  const { openInstall } = useInstallApp();

  const [mobileOpen, setMobileOpen] = useState(false);
  const [yourOpen, setYourOpen] = useState(false);
  const [ritualOpen, setRitualOpen] = useState(false);

  const yourRef = useRef<HTMLDivElement>(null);
  const ritualRef = useRef<HTMLDivElement>(null);

  /* ---------- Click outside ---------- */
  useEffect(() => {
    function handleClickOutside(e: MouseEvent) {
      if (yourRef.current && !yourRef.current.contains(e.target as Node)) {
        setYourOpen(false);
      }
      if (ritualRef.current && !ritualRef.current.contains(e.target as Node)) {
        setRitualOpen(false);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const isActive = (href: string) => pathname === href;

  return (
    <nav className="navbar">
      <div className="navbar-container">

        {/* LOGO */}
        <Link href="/" className="flex items-center gap-2 p-2">
          <Image src="/icons/LogoStand.png" alt="Logo" width={48} height={34} />
          <span className="font-bold text-xl text-[#b45309]">
            వాజసనేయీ సంధ్యావందనం
          </span>
        </Link>

        {/* DESKTOP MENU */}
        <div className="hidden md:flex right-items">

          {MAIN_TABS.map(tab => {
            const Icon = tab.icon;
            return (
              <Link
                key={tab.key}
                href={tab.href}
                className={`nav-btn ${isActive(tab.href) ? "bg-yellow-200" : ""}`}
              >
                <Icon size={16} />
                {tab.label}
              </Link>
            );
          })}

          {/* YOUR MENU */}
          <div ref={yourRef} className="relative">
            <button
              onClick={() => setYourOpen(v => !v)}
              className="nav-btn"
            >
              <User size={16} /> సద్వినియోగం <Menu size={14} />
            </button>

            {yourOpen && (
              <div className="dropdown-menu">
                {YOUR_TABS.map(tab => {
                  const Icon = tab.icon;
                  return (
                    <Link
                      key={tab.key}
                      href={tab.href}
                      onClick={() => setYourOpen(false)}
                      className="dropdown-link"
                    >
                      <Icon size={14} /> {tab.label}
                    </Link>
                  );
                })}
              </div>
            )}
          </div>

          {/* INSTALL 
          <button
            onClick={() => openInstall("navbar")}
            className="install-link"
          >
            Install App
          </button>
*/}
          {/* RITUALS */}
          <div ref={ritualRef} className="relative">
            <button
              onClick={() => setRitualOpen(v => !v)}
              className="nav-btn"
            >
              <Menu /> సంధ్యావందనం
            </button>

            {ritualOpen && (
              <div className="dropdown-menu scrollable-submenu">
                {ritualKeys.map(k => (
                  <Link
                    key={k}
                    href={`/ritualsMantras/${k}`}
                    onClick={() => setRitualOpen(false)}
                    className="dropdown-link"
                  >
                    <BookOpen size={14} /> {ritualsMantras[k].title}
                  </Link>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* MOBILE TOGGLE */}
        <button
          className="md:hidden p-2"
          onClick={() => setMobileOpen(v => !v)}
          aria-label="Toggle menu"
          aria-expanded={mobileOpen}
        >
          <HamburgerIcon open={mobileOpen} />
        </button>
      </div>

      {/* ---------------- MOBILE MENU ---------------- */}
      {mobileOpen && (
        <div className="md:hidden mobile-menu animate-slideDown">

          {/* MAIN */}
          <div className="p-4 space-y-2">
            {MAIN_TABS.map(tab => {
              const Icon = tab.icon;
              return (
                <Link
                  key={tab.key}
                  href={tab.href}
                  onClick={() => setMobileOpen(false)}
                  className="mobile-menu-item"
                >
                  <Icon size={18} />
                  {tab.label}
                </Link>
              );
            })}
          </div>

          {/* YOUR */}
          <div className="p-4 border-t border-yellow-200">
            <p className="mobile-menu-title">
              <User size={16} /> సద్వినియోగం
            </p>

            {YOUR_TABS.map(tab => {
              const Icon = tab.icon;
              return (
                <Link
                  key={tab.key}
                  href={tab.href}
                  onClick={() => setMobileOpen(false)}
                  className="mobile-menu-item"
                >
                  <Icon size={16} />
                  {tab.label}
                </Link>
              );
            })}
          </div>

          {/* RITUALS */}
          <div className="p-4 border-t border-yellow-200 mobile-menu-scroll">
            <p className="mobile-menu-title">
              <BookOpen size={16} /> సంధ్యావందనం
            </p>

            {ritualKeys.map(k => (
              <Link
                key={k}
                href={`/ritualsMantras/${k}`}
                onClick={() => setMobileOpen(false)}
                className="mobile-menu-item"
              >
                <BookOpen size={14} />
                {ritualsMantras[k].title}
              </Link>
            ))}
          </div>
        </div>
      )}
    </nav>
  );
}
