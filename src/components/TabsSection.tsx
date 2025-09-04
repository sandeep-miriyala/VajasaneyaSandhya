'use client';

import React, { useState, useEffect, useMemo, useRef } from 'react';
import { FiHome, FiDownload, FiMusic, FiHeart } from 'react-icons/fi';
import { FaUserTie } from 'react-icons/fa';
import DedicationSection from './DedicationSection';
import DownloadFile from './DownloadFile';
import YagnavalkyaInfo from './YagnavalkyaInfo';

type TabName = 'home' | 'yagnavalkyaInfo' | 'downloads' | 'dedication' | 'audio';

const audioFiles = [
  '1 - तेजोसि एक 1.mp3',
  '1a - उदित्यमेक.mp3',
  '1b - चित्रन्देवानामेक 1.mp3',
  'Evening - अग्निश्च_मा_मन्युश्य_एक.mp3',
  'Evening a - इमम्मे वरुण एक.mp3',
  'Evening b - तत्त्वायामि_ब्रह्मणा_एक.mp3',
  'Evening-आरात्रि पार्थिवम् एक.mp3',
  'Morning - सूर्यश्च_मा_मन्युश्य_एक.mp3',
  'Morning a - मित्रस्य_चर्षणीृधृतः_एक.mp3',
  'Morning b - देवस्त्वासविता एक.mp3',
  'Morning c - उत्थाय बृहती एक.mp3',
  'Morning c - वसवस्त्वा एक.mp3',
  'Morning-उषस्तच्चित्रम् एक.mp3',
  'Noon - आपः पुनन्तु एक.mp3',
  'Noon a - उद्वयन्तमसः एक.mp3',
  'Noon b - तच्चक्षुर्देवहितमेक.mp3',
  'Noon-आकृष्णेन एक.mp3',
  'असावादित्यः एक.mp3',
  'आपोहिष्ठेति तिसृणाम् (1).mp3',
  'आपोहिष्ठेति तिसृणाम्.mp3',
  'इदमाप एक (1).mp3',
  'उत्तमे शिखर एक.mp3',
  'ओ3म्। भूर्भुवः स्वः एक.mp3',
  'गायत्र्यस्येकपदी एक.mp3',
  'देवा गातुविदः एक.mp3',
  'द्रुपदादीव एक (1).mp3',
  'सुमित्रियान एक (1).mp3'
];



const TabsSection: React.FC = () => {
  const [activeTab, setActiveTab] = useState<TabName>('home');
  const [audioSearch, setAudioSearch] = useState('');
  const audioRef = useRef<HTMLAudioElement>(null);
  const [currentAudioIndex, setCurrentAudioIndex] = useState<number | null>(null);

  useEffect(() => {
    const savedTab = localStorage.getItem('activeTab') as TabName | null;
    if (savedTab) setActiveTab(savedTab);
  }, []);

  useEffect(() => {
    localStorage.setItem('activeTab', activeTab);
  }, [activeTab]);

  const filteredAudioFiles = audioFiles.filter(file =>
    file.toLowerCase().includes(audioSearch.toLowerCase())
  );

  const tabs: readonly {
  name: TabName;
  label?: string;
  icon: React.ReactElement;
  title?: string;
}[] = [
  { name: 'home', icon: <FiHome size={20} aria-hidden="true" /> },
  { name: 'yagnavalkyaInfo', label: 'యాజ్ఞవల్క్య', icon: <FaUserTie size={20} aria-hidden="true" />, title: 'యాజ్ఞవల్క్య మహర్షి సమాచారం' },
  { name: 'downloads', label: 'డౌన్లోడ్లు', icon: <FiDownload size={20} aria-hidden="true" />, title: 'ఫైళ్ళు డౌన్లోడ్ చేసుకోండి' },
  { name: 'audio', label: 'ఆడియో', icon: <FiMusic size={20} aria-hidden="true" />, title: 'ఆడియో ' },
  { name: 'dedication', label: 'అంకితం', icon: <FiHeart size={20} aria-hidden="true" />, title: 'అంకితం' },
] as const;


  // Play audio on selection and set audio ref
  const handleAudioSelect = (index: number) => {
    setCurrentAudioIndex(index);
  };

  return (
    <section className="mt-8 px-4 sm:px-6 lg:px-8">
      <div className="max-w-3xl mx-auto">
        {/* Tab headers */}
        <div role="tablist" aria-label="Content Tabs" className="flex flex-wrap justify-center border-b border-gray-200">
          {tabs.map(tab => (
            <button
              key={tab.name}
              id={`tab-${tab.name}`}
              role="tab"
              aria-selected={activeTab === tab.name}
              aria-controls={`tabpanel-${tab.name}`}
              tabIndex={activeTab === tab.name ? 0 : -1}
              title={tab.title}
              className={`py-2 px-4 font-bold text-lg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#b71c1c] transition-colors duration-200 ${
                activeTab === tab.name ? 'text-[#b71c1c] border-b-2 border-[#b71c1c]' : 'text-gray-500 hover:text-[#b71c1c]'
              }`}
              onClick={() => setActiveTab(tab.name)}
            >
              <span className="flex items-center">
                {tab.icon}
                <span className="ml-2">{tab.label}</span>
              </span>
            </button>
          ))}
        </div>

        {/* Tab Panels */}
        <div className="mt-8">
          {activeTab === 'home' && (
            <div role="tabpanel" aria-labelledby="tab-home" className="focus:outline-none text-[#4e342e] text-center">
              <h1 className="text-4xl font-bold mb-4">వాజసనేయీ సంధ్యావందనం</h1>
              <p className="text-lg mb-6">
                ఓ సంప్రదాయబద్ధమైన యజ్ఞసాధన — వేదాలలో ప్రచారమైన ప్రకారంగా సూర్యునికి నమస్కారం.
              </p>
            </div>
          )}

          {activeTab === 'yagnavalkyaInfo' && (
            <div role="tabpanel" aria-labelledby="tab-yagnavalkyaInfo" className="focus:outline-none">
              <YagnavalkyaInfo />
            </div>
          )}

          {activeTab === 'downloads' && (
            <div role="tabpanel" aria-labelledby="tab-downloads" className="focus:outline-none">
              <DownloadFile />
            </div>
          )}

          {activeTab === 'dedication' && (
            <div role="tabpanel" aria-labelledby="tab-dedication" className="focus:outline-none">
              <DedicationSection />
            </div>
          )}

          {activeTab === 'audio' && (
            <div role="tabpanel" aria-labelledby="tab-audio" className="focus:outline-none bg-[#fff8e1] py-12 px-4 sm:px-6 lg:px-8 text-[#4e342e] rounded-lg shadow-lg">
              <h2 className="text-3xl font-extrabold sm:text-4xl mb-4 text-center">ఆడియో ప్లేయర్</h2>
              <p className="mb-4 text-center font-semibold">
                {currentAudioIndex !== null ? `ప్రస్తుతం ప్లే అవుతోంది: ${audioFiles[currentAudioIndex]}` : 'ఏ ఆడియో ప్లే అవుతోంది కాదు'}
              </p>

              {/* Audio player */}
              <audio
                ref={audioRef}
                src={currentAudioIndex !== null ? `/audio/${audioFiles[currentAudioIndex]}` : undefined}
                onEnded={() => setCurrentAudioIndex(null)}
                className="w-full mb-6 rounded-md shadow-md"
                controls
              />

              {/* Audio search */}
              <input
                type="text"
                aria-label="ఆడియో శోధన"
                placeholder="ఆడియో శోధించండి..."
                value={audioSearch}
                onChange={(e) => setAudioSearch(e.target.value)}
                className="w-full mb-6 px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-yellow-400"
              />

              {/* Audio files list without play/pause/stop buttons */}
              <ul className="max-w-3xl mx-auto text-left space-y-4">
                {filteredAudioFiles.length > 0 ? (
                  filteredAudioFiles.map((file, idx) => {
                    const origIndex = audioFiles.indexOf(file);
                    return (
                      <li
                        key={file}
                        className={`bg-white rounded-lg shadow-lg p-4 cursor-pointer ${
                          origIndex === currentAudioIndex ? 'border-2 border-yellow-600' : ''
                        }`}
                        onClick={() => handleAudioSelect(origIndex)}
                        tabIndex={0}
                        onKeyPress={(e) => {
                          if (e.key === 'Enter' || e.key === ' ') handleAudioSelect(origIndex);
                        }}
                        aria-label={`ఆడియో ఫైల్: ${file}`}
                      >
                        {file}
                      </li>
                    );
                  })
                ) : (
                  <p className="text-center text-gray-500 mt-4">ఆడియో దొరకలేదు</p>
                )}
              </ul>
            </div>
          )}
        </div>
      </div>
    </section>
  );
};

export default TabsSection;
