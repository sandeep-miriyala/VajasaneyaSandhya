'use client';

import React, { useState, useEffect } from 'react';
import { FiHome, FiDownload, FiMusic, FiHeart, FiImage } from 'react-icons/fi';
import { FaUserTie } from 'react-icons/fa';

import DedicationSection from './DedicationSection';
import DownloadFile from './DownloadFile';
import YagnavalkyaInfo from './YagnavalkyaInfo';
import SimpleAudioPlayer from './SimpleAudioPlayer';
import StartSandhyavandanamButton from './StartSandhyavandanamButton';
import WallpapersSection from './WallpapersSection';

/* ================= TYPES ================= */

type TabName =
  | 'home'
  | 'yagnavalkyaInfo'
  | 'downloads'
  | 'audio'
  | 'wallpapers'
  | 'dedication';

type TabConfig = {
  name: TabName;
  label?: string;
  icon: React.ReactElement;
  title?: string;
};

/* ================= TAB DEFINITIONS ================= */

const tabs: readonly TabConfig[] = [
  { name: 'home', label: 'ఆరంభం', icon: <FiHome size={20} /> },

  {
    name: 'yagnavalkyaInfo',
    label: 'యాజ్ఞవల్క్య',
    icon: <FaUserTie size={20} />,
    title: 'యాజ్ఞవల్క్య మహర్షి సమాచారం',
  },

  {
    name: 'downloads',
    label: 'డౌన్లోడ్లు',
    icon: <FiDownload size={20} />,
    title: 'ఫైళ్ళు డౌన్లోడ్ చేసుకోండి',
  },

  {
    name: 'audio',
    label: 'ఆడియో',
    icon: <FiMusic size={20} />,
    title: 'ఆడియో మంత్రాలు',
  },

  {
    name: 'wallpapers',
    label: 'వాల్‌పేపర్లు',
    icon: <FiImage size={20} />,
    title: 'ధార్మిక వాల్‌పేపర్లు',
  },

  {
    name: 'dedication',
    label: 'అంకితం',
    icon: <FiHeart size={20} />,
    title: 'అంకితం',
  },
] as const;

/* ================= COMPONENT ================= */

const TabsSection: React.FC = () => {
  const [activeTab, setActiveTab] = useState<TabName>('home');
  const [isMounted, setIsMounted] = useState(false);

  /* Restore last tab (client-only) */
  useEffect(() => {
    setIsMounted(true);

    const saved = localStorage.getItem('activeTab') as TabName | null;
    if (saved && tabs.some(t => t.name === saved)) {
      setActiveTab(saved);
    }
  }, []);

  /* Persist tab */
  useEffect(() => {
    if (isMounted) {
      localStorage.setItem('activeTab', activeTab);
    }
  }, [activeTab, isMounted]);

  /* 🔒 Hydration safety */
  if (!isMounted) {
    return (
      <section className="mt-8 px-4">
        <div className="max-w-4xl mx-auto">
          <div className="h-12 bg-gray-200 rounded animate-pulse mb-6" />
          <div className="h-40 bg-gray-100 rounded animate-pulse" />
        </div>
      </section>
    );
  }

  return (
    <section className="mt-8 px-4 sm:px-6 lg:px-8">
      <div className="max-w-4xl mx-auto">

        {/* ================= TAB HEADER ================= */}
        <div
          role="tablist"
          aria-label="Content Tabs"
          className="flex flex-wrap justify-center border-b border-gray-200"
        >
          {tabs.map(tab => (
            <button
              key={tab.name}
              role="tab"
              aria-selected={activeTab === tab.name}
              onClick={() => setActiveTab(tab.name)}
              title={tab.title}
              className={`
                py-2 px-4 font-bold text-lg transition-colors duration-200
                ${activeTab === tab.name
                  ? 'text-[#b71c1c] border-b-2 border-[#b71c1c]'
                  : 'text-gray-500 hover:text-[#b71c1c]'
                }
              `}
            >
              <span className="flex items-center gap-2">
                {tab.icon}
                {tab.label}
              </span>
            </button>
          ))}
        </div>

        {/* ================= TAB CONTENT ================= */}
        <div className="mt-8">

          {activeTab === 'home' && (
            <StartSandhyavandanamButton className="mt-12" showLogo />
          )}

          {activeTab === 'yagnavalkyaInfo' && <YagnavalkyaInfo />}

          {activeTab === 'downloads' && <DownloadFile />}

          {activeTab === 'audio' && (
            <div className="bg-gradient-to-br from-[#fff8e1] to-[#fff3cd] p-6 rounded-xl shadow-xl">
              <h2 className="text-3xl font-black text-center mb-6 text-[#b71c1c]">
                ఆడియో మంత్రాలు
              </h2>
              <SimpleAudioPlayer />
            </div>
          )}

          {/* ✅ WALLPAPERS (SERVER COMPONENT) */}
          {activeTab === 'wallpapers' && <WallpapersSection />}

          {activeTab === 'dedication' && <DedicationSection />}

        </div>
      </div>
    </section>
  );
};

export default TabsSection;
