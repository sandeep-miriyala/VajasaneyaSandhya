'use client';

import Link from 'next/link';
import { useState, useEffect, useRef, MouseEvent } from 'react'; 
import { rituals } from '@/data/rituals';
import { Menu, ExternalLink } from 'lucide-react';
import Image from 'next/image';
import { useInstallApp } from '@/components/InstallAppContext';
import { usePWAInstallPrompt } from '@/components/usePWAInstallPrompt'; // Adjust path

export default function NavBar() {
  const [isOpen, setIsOpen] = useState(false);
  const ritualLinks = Object.keys(rituals);
  const dropdownRef = useRef<HTMLDivElement>(null);
  
  // Get install popup trigger and install status
  const { triggerPopup } = useInstallApp();
  const { isInstalled } = usePWAInstallPrompt();

  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setIsOpen(false);
      }
    }
    document.addEventListener('mousedown', handleClickOutside as unknown as EventListener);
    return () => document.removeEventListener('mousedown', handleClickOutside as unknown as EventListener);
  }, []);

  const handleMenuClick = () => setIsOpen(!isOpen);

  return (
    <nav className="navbar">
      <div className="navbar-container">
        {/* Logo + Title */}
        <Link href="/" className="logo-title">
          <Image
            src="/icons/Logo.png"
            alt="Logo"
            width={36}
            height={36}
            className="logo-img"
          />
          <span className="title-text">వాజసనేయీ సంధ్యావందనం</span>
        </Link>

        <div className="right-items">
          {/* Show install app link only if not installed */}
          {!isInstalled && (
            <a
              onClick={triggerPopup}
              className="install-link"
            >
              <ExternalLink className="icon-external-link" />
              <span>యాప్ ఇన్‌స్టాల్</span>
            </a>
          )}

          {/* Sandhyavandanam Dropdown */}
          <div className="relative" ref={dropdownRef}>
            <button
              onClick={handleMenuClick}
              className="dropdown-button"
              aria-expanded={isOpen}
              aria-controls="sandhya-menu"
            >
              <Menu className="w-5 h-5" />
              <span className="hidden sm:inline">సంధ్యావందనం</span>
            </button>

            {isOpen && (
             <div
  id="sandhya-menu"
  className="dropdown-menu max-h-64 w-56 sm:w-56 overflow-y-auto rounded-md shadow-lg py-2 z-50 bg-[#fff8e1] text-[#4e342e] absolute right-0 mt-2"
>

                {ritualLinks.map((slug) => (
                  <Link
                    key={slug}
                    href={`/rituals/${slug}`}
                    onClick={() => setIsOpen(false)}
                    className="dropdown-link"
                  >
                    {rituals[slug].title}
                  </Link>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </nav>
  );
}
