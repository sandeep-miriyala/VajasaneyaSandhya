'use client';

import React, { useState, useEffect } from 'react';
import { FiHome, FiDownload, FiMusic, FiHeart } from 'react-icons/fi';
import { FaUserTie } from 'react-icons/fa';

import DedicationSection from './DedicationSection';
import DownloadFile from './DownloadFile';
import YagnavalkyaInfo from './YagnavalkyaInfo';
import SimpleAudioPlayer from './SimpleAudioPlayer';

/* ================= TYPES ================= */

type TabName =
  | 'home'
  | 'yagnavalkyaInfo'
  | 'downloads'
  | 'dedication'
  | 'audio';

type TabConfig = {
  name: TabName;
  label?: string;
  icon: React.ReactElement;
  title?: string;
};

/* ================= TABS ================= */

const tabs: readonly TabConfig[] = [
  { name: 'home', icon: <FiHome size={20} /> },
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
    name: 'dedication',
    label: 'అంకితం',
    icon: <FiHeart size={20} />,
    title: 'అంకితం',
  },
] as const;

/* ================= COMPONENT ================= */

const TabsSection: React.FC = () => {
  const [activeTab, setActiveTab] = useState<TabName>('home');

  /* Restore last active tab */
  useEffect(() => {
    const saved = localStorage.getItem('activeTab') as TabName | null;
    if (saved) setActiveTab(saved);
  }, []);

  useEffect(() => {
    localStorage.setItem('activeTab', activeTab);
  }, [activeTab]);

  return (
    <section className="mt-8 px-4 sm:px-6 lg:px-8">
      <div className="max-w-4xl mx-auto">

        {/* ================= TAB HEADER ================= */}
        <div
          role="tablist"
          aria-label="Content Tabs"
          className="flex flex-wrap justify-center border-b border-gray-200"
        >
          {tabs.map((tab) => (
            <button
              key={tab.name}
              role="tab"
              aria-selected={activeTab === tab.name}
              onClick={() => setActiveTab(tab.name)}
              title={tab.title}
              className={`py-2 px-4 font-bold text-lg transition-colors duration-200
                ${activeTab === tab.name
                  ? 'text-[#b71c1c] border-b-2 border-[#b71c1c]'
                  : 'text-gray-500 hover:text-[#b71c1c]'
                }`}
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
            <div className="text-center text-[#4e342e]">
              <h1 className="text-4xl font-bold mb-4">
                వాజసనేయీ సంధ్యావందనం
              </h1>
              <p className="text-lg">
                వేద సంప్రదాయానుసారం సూర్యునికి నమస్కారం
              </p>
            </div>
          )}

          {/* YAJÑAVALKYA */}
          {activeTab === 'yagnavalkyaInfo' && (
            <YagnavalkyaInfo />
          )}

          {/* DOWNLOADS */}
          {activeTab === 'downloads' && (
            <DownloadFile />
          )}

          {/* DEDICATION */}
          {activeTab === 'dedication' && (
            <DedicationSection />
          )}

          {/* AUDIO */}
          {activeTab === 'audio' && (
            <div className="bg-gradient-to-br from-[#fff8e1] to-[#fff3cd] p-6 rounded-xl shadow-xl">
              <h2 className="text-3xl font-black text-center mb-6 text-[#b71c1c]">
                ఆడియో మంత్రాలు
              </h2>

              <SimpleAudioPlayer />
            </div>
          )}

        </div>
      </div>
    </section>
  );
};

export default TabsSection;
