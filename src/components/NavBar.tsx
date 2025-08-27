'use client';

import Link from 'next/link';
import { useState, useEffect, useRef, MouseEvent } from 'react'; // Import MouseEvent
import { rituals } from '@/data/rituals';
import { Menu, Download, ExternalLink } from 'lucide-react';
import Image from 'next/image';
import { useInstallApp } from '@/components/InstallAppContext';
import { downloadFile } from '@/components/DownloadFile';

export default function NavBar() {
  const [isOpen, setIsOpen] = useState(false);
  const ritualLinks = Object.keys(rituals);
  const dropdownRef = useRef<HTMLDivElement>(null); // Optional: Add a type for the ref
  const { triggerPopup } = useInstallApp();

  useEffect(() => {
    // Add the MouseEvent type to the 'event' parameter
    function handleClickOutside(event: MouseEvent) {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setIsOpen(false);
      }
    }
    document.addEventListener('mousedown', handleClickOutside as unknown as EventListener);
    return () => document.removeEventListener('mousedown', handleClickOutside as unknown as EventListener);
  }, []);

  const handleMenuClick = () => {
    setIsOpen(!isOpen);
  };

  return (
    <nav className="bg-[#b71c1c] text-white p-4 sticky top-0 z-50 shadow-lg">
      <div className="container mx-auto flex justify-between items-center">

        {/* Logo + Title */}
        <Link href="/" className="flex items-center gap-3">
          <Image
            src="/icons/Logo.png"
            alt="Logo"
            width={36}
            height={36}
            className="rounded-full border border-yellow-400 shadow"
          />
          <span className="text-xl font-extrabold tracking-wide">వాజసనేయీ సంధ్యావందనం</span>
        </Link>

        <div className="flex items-center gap-4">

          {/* Install App Link */}
          <a
            onClick={triggerPopup}
            className="cursor-pointer flex items-center gap-1 bg-yellow-100 text-[#4e342e] px-3 py-1 rounded-lg font-medium hover:bg-yellow-200 transition"
          >
            <ExternalLink className="w-4 h-4" />
            <span className="hidden sm:inline">యాప్ ఇన్‌స్టాల్</span>
          </a>

          {/* Sandhyavandanam Dropdown Menu */}
          <div className="relative" ref={dropdownRef}>
            <button
              onClick={handleMenuClick}
              className="flex items-center gap-2 bg-[#880e4f] px-4 py-2 rounded-lg hover:bg-[#ad1457] transition"
              aria-expanded={isOpen}
              aria-controls="sandhya-menu"
            >
              <Menu className="w-5 h-5" />
              <span className="hidden sm:inline">సంధ్యావందనం</span>
            </button>

            {isOpen && (
              <div
                id="sandhya-menu"
                className="absolute right-0 mt-2 w-56 bg-[#fff8e1] text-[#4e342e] rounded-md shadow-lg py-2 z-50"
              >
                {/* Download option in dropdown */}
                <a
                  onClick={() => {
                    downloadFile();
                    setIsOpen(false);
                  }}
                  className="cursor-pointer block px-4 py-2 hover:bg-yellow-100 hover:text-[#b71c1c] transition font-medium flex items-center gap-2"
                >
                  <Download className="w-4 h-4" />
                  పుస్తకం డౌన్‌లోడ్
                </a>
                
                {/* Ritual links */}
                {ritualLinks.map((slug) => (
                  <Link
                    key={slug}
                    href={`/rituals/${slug}`}
                    onClick={() => setIsOpen(false)}
                    className="block px-4 py-2 hover:bg-yellow-100 hover:text-[#b71c1c] transition font-medium"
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