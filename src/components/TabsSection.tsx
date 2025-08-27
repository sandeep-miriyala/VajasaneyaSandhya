'use client';

import React, { useState } from 'react';
import DedicationSection from './DedicationSection';
import DownloadFile from './DownloadFile';
import YagnavalkyaInfo from './YagnavalkyaInfo';

type TabName = 'home' | 'yagnavalkyaInfo' | 'downloads' | 'dedication';

const tabData: { name: TabName; label: string; content: React.ReactNode }[] = [
  {
    name: 'home',
    label: 'ముఖద్వారం',
    content: (
      <div className="text-center text-[#4e342e]">
        <h1 className="text-4xl font-bold mb-4">వాజసనేయీ సంధ్యావందనం</h1>
        <p className="text-lg mb-6">
          ఓ సంప్రదాయబద్ధమైన యజ్ఞసాధన — వేదాలలో పేర్కొన్న ప్రకారంగా సూర్యునికి
          నమస్కారం, ఆత్మచింతన మరియు ధర్మాచరణకు మార్గం. ఇది మన ప్రాచీన
          సంధ్యావందన విధానం, విశిష్టమైన వాజసనేయీ యజుర్వేదానికి
          అనుసంధానించబడింది.
        </p>
        <div className="space-y-4 text-left">
          <p>🔍 శ్లోకాల కోసం శోధన చేయవచ్చు, మరియు వివరణలు చదవవచ్చు.</p>
          <p>🤖 చిన్న ప్రశ్నలకు ప్రాథమిక జ్ఞానంతో శ్లోకసహాయుడు సహాయం చేస్తుంది.</p>
        </div>
      </div>
    ),
  },
  {
    name: 'yagnavalkyaInfo',
    label: 'యాజ్ఞవల్క్య మహర్షి',
    content: <YagnavalkyaInfo />,
  }, 
  {
    name: 'dedication',
    label: 'అంకితం',
    content: <DedicationSection />,
  },
  {
    name: 'downloads',
    label: 'డౌన్లోడ్లు',
    content: <DownloadFile />,
  },
];

const TabsSection = () => {
  const [activeTab, setActiveTab] = useState<TabName>('home');

  const handleKeyDown = (
    e: React.KeyboardEvent<HTMLButtonElement>,
    tab: TabName
  ) => {
    const currentIndex = tabData.findIndex((t) => t.name === tab);
    if (e.key === 'Enter' || e.key === ' ') {
      setActiveTab(tab);
    } else if (e.key === 'ArrowRight') {
      const next = (currentIndex + 1) % tabData.length;
      setActiveTab(tabData[next].name);
    } else if (e.key === 'ArrowLeft') {
      const prev = (currentIndex - 1 + tabData.length) % tabData.length;
      setActiveTab(tabData[prev].name);
    }
  };

  return (
    <section className="mt-8 px-4 sm:px-6 lg:px-8">
      <div className="max-w-3xl mx-auto">
        <div
          role="tablist"
          aria-label="Content Tabs"
          className="flex flex-wrap justify-center border-b border-gray-200"
        >
          {tabData.map((tab) => (
            <button
              key={tab.name}
              id={`tab-${tab.name}`}
              role="tab"
              aria-selected={activeTab === tab.name}
              aria-controls={`tabpanel-${tab.name}`}
              tabIndex={activeTab === tab.name ? 0 : -1}
              className={`py-2 px-4 font-bold text-lg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#b71c1c] transition-colors duration-200
                ${
                  activeTab === tab.name
                    ? 'text-[#b71c1c] border-b-2 border-[#b71c1c]'
                    : 'text-gray-500 hover:text-[#b71c1c]'
                }`}
              onClick={() => setActiveTab(tab.name)}
              onKeyDown={(e) => handleKeyDown(e, tab.name)}
            >
              {tab.label}
            </button>
          ))}
        </div>

        <div className="mt-8">
          {tabData.map((tab) =>
            activeTab === tab.name ? (
              <div
                key={tab.name}
                id={`tabpanel-${tab.name}`}
                role="tabpanel"
                aria-labelledby={`tab-${tab.name}`}
                className="focus:outline-none"
              >
                {tab.content}
              </div>
            ) : null
          )}
        </div>
      </div>
    </section>
  );
};

export default TabsSection;