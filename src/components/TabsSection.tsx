'use client';

import React, { useState, useEffect } from 'react';
import { FiHome, FiDownload, FiHeart } from 'react-icons/fi';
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
  | 'library'
  | 'dedication';

type LibraryTab = 'audio' | 'books' | 'wallpapers';

type TabConfig = {
  name: TabName;
  label: string;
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
    name: 'library',
    label: 'సంపూర్ణ గ్రంథాలయం',
    icon: <FiDownload size={20} />,
    title: 'ఆడియో • గ్రంథాలు • వాల్‌పేపర్లు • ఆఫ్‌లైన్ ప్యాక్',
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
  const [libraryTab, setLibraryTab] = useState<LibraryTab>('audio');
  const [isMounted, setIsMounted] = useState(false);

  /* Restore state */
  useEffect(() => {
    setIsMounted(true);

    const savedTab = localStorage.getItem('activeTab') as TabName | null;
    const savedLibraryTab = localStorage.getItem('libraryTab') as LibraryTab | null;

    if (savedTab && tabs.some(t => t.name === savedTab)) {
      setActiveTab(savedTab);
    }
    if (savedLibraryTab) {
      setLibraryTab(savedLibraryTab);
    }
  }, []);

  /* Persist state */
  useEffect(() => {
    if (isMounted) {
      localStorage.setItem('activeTab', activeTab);
      localStorage.setItem('libraryTab', libraryTab);
    }
  }, [activeTab, libraryTab, isMounted]);

  /* Hydration safety */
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

        {/* ================= TOP TABS ================= */}
        <div role="tablist" className="flex flex-wrap justify-center border-b border-gray-200">
          {tabs.map(tab => (
            <button
              key={tab.name}
              role="tab"
              aria-selected={activeTab === tab.name}
              onClick={() => setActiveTab(tab.name)}
              title={tab.title}
              className={`
                py-2 px-4 font-bold text-lg transition
                ${activeTab === tab.name
                  ? 'text-indigo-700 border-b-2 border-indigo-600'
                  : 'text-gray-600 hover:text-indigo-700'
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

          {/* HOME */}
          {activeTab === 'home' && (
            <StartSandhyavandanamButton className="mt-12" showLogo />
          )}

          {/* YAGNAVALKYA */}
          {activeTab === 'yagnavalkyaInfo' && <YagnavalkyaInfo />}

          {/* DEDICATION */}
          {activeTab === 'dedication' && <DedicationSection />}

          {/* ================= LIBRARY ================= */}
          {activeTab === 'library' && (
            <div className="bg-gradient-to-br from-slate-50 to-indigo-50 p-8 rounded-2xl shadow-xl">

              <h2 className="text-3xl font-black text-center text-indigo-700 mb-4">
                🏛️ సంపూర్ణ గ్రంథాలయం
              </h2>

              <p className="text-center text-lg text-gray-700 mb-6">
                ఆడియో • గ్రంథాలు • వాల్‌పేపర్లు
              </p>

             

              {/* ===== LIBRARY CHILD TABS ===== */}
              <div className="flex justify-center gap-6 border-b mb-8">
                {[
                  { key: 'audio', label: '🎧 ఆడియో' },
                  { key: 'books', label: '📘 గ్రంథాలు' },
                  { key: 'wallpapers', label: '🖼️ వాల్‌పేపర్లు' },
                ].map(tab => (
                  <button
                    key={tab.key}
                    onClick={() => setLibraryTab(tab.key as LibraryTab)}
                    className={`
                      pb-2 font-bold text-lg transition
                      ${libraryTab === tab.key
                        ? 'text-indigo-700 border-b-2 border-indigo-600'
                        : 'text-gray-600 hover:text-indigo-700'
                      }
                    `}
                  >
                    {tab.label}
                  </button>
                ))}
              </div>

              {/* ===== LIBRARY CONTENT ===== */}
              {libraryTab === 'audio' && (
                <section>
                  <h3 className="text-2xl font-bold text-indigo-700 mb-4">
                    🎧 ఆడియో పఠనం
                  </h3>
                  <SimpleAudioPlayer />
                </section>
              )}

              {libraryTab === 'books' && (
                <section>
                  <h3 className="text-2xl font-bold text-indigo-700 mb-4">
                    📘 గ్రంథాలు
                  </h3>
                  <DownloadFile />
                </section>
              )}

              {libraryTab === 'wallpapers' && (
                <section>
                  <h3 className="text-2xl font-bold text-indigo-700 mb-4">
                    🖼️ ధార్మిక వాల్‌పేపర్లు
                  </h3>
                  <WallpapersSection />
                </section>
              )}

            </div>
          )}

        </div>
      </div>
    </section>
  );
};

export default TabsSection;
