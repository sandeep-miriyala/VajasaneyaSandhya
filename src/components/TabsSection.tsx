'use client';

import React, { useState, useEffect, useRef } from 'react';
import { FiHome, FiDownload, FiMusic, FiHeart } from 'react-icons/fi';
import { FaUserTie } from 'react-icons/fa';
import DedicationSection from './DedicationSection';
import DownloadFile from './DownloadFile';
import YagnavalkyaInfo from './YagnavalkyaInfo';

type TabName = 'home' | 'yagnavalkyaInfo' | 'downloads' | 'dedication' | 'audio';

type TabConfig = {
  name: TabName;
  label?: string;
  icon: React.ReactElement;
  title?: string;
};

const tabs: readonly TabConfig[] = [
  { name: 'home', icon: <FiHome size={20} aria-hidden="true" /> },
  {
    name: 'yagnavalkyaInfo',
    label: 'యాజ్ఞవల్క్య',
    icon: <FaUserTie size={20} aria-hidden="true" />,
    title: 'యాజ్ఞవల్క్య మహర్షి సమాచారం',
  },
  {
    name: 'downloads',
    label: 'డౌన్లోడ్లు',
    icon: <FiDownload size={20} aria-hidden="true" />,
    title: 'ఫైళ్ళు డౌన్లోడ్ చేసుకోండి',
  },
  {
    name: 'audio',
    label: 'ఆడియో',
    icon: <FiMusic size={20} aria-hidden="true" />,
    title: 'ఆడియో',
  },
  {
    name: 'dedication',
    label: 'అంకితం',
    icon: <FiHeart size={20} aria-hidden="true" />,
    title: 'అంకితం',
  },
] as const;

type AudioItem = {
  file: string;
  label: string;
};

const audioFiles: AudioItem[] = [
  { file: '1-tejosi-eka-1.mp3', label: '1-tejosi-eka-1' },
  { file: '1a-udityam-eka.mp3', label: '1a-udityam-eka' },
  { file: '1b-chitrandevanam-eka-1.mp3', label: '1b-chitrandevanam-eka-1' },

  { file: 'evening-agnischa-ma-manyusya-eka.mp3',  label: 'Evening-agnischa-ma-manyusya-eka' },
  { file: 'evening-a-imamme-varuna-eka.mp3',       label: 'Evening-a-imamme-varuna-eka' },
  { file: 'evening-b-tattvayami-brahmana-eka.mp3', label: 'Evening-b-tattvayami-brahmana-eka' },
  { file: 'evening-aaratri-parthivam-eka.mp3',     label: 'Evening-aaratri-parthivam-eka' },

  { file: 'morning-suryascha-ma-manyusya-eka.mp3',      label: 'Morning-suryascha-ma-manyusya-eka' },
  { file: 'morning-a-mitrasya-charsanidhritah-eka.mp3', label: 'Morning-a-mitrasya-charsanidhritah-eka' },
  { file: 'morning-b-devastva-savita-eka.mp3',          label: 'Morning-b-devastva-savita-eka' },
  { file: 'morning-c-utthaya-brhati-eka.mp3',           label: 'Morning-c-utthaya-brhati-eka' },
  { file: 'morning-c-vasavastva-eka.mp3',               label: 'Morning-c-vasavastva-eka' },
  { file: 'morning-usastac-chitram-eka.mp3',            label: 'Morning-usastac-chitram-eka' },

  { file: 'noon-apah-punantu-eka.mp3',          label: 'Noon-apah-punantu-eka' },
  { file: 'noon-a-udayantamasah-eka.mp3',       label: 'Noon-a-udayantamasah-eka' },
  { file: 'noon-b-taccaksur-devahitam-eka.mp3', label: 'Noon-b-taccaksur-devahitam-eka' },
  { file: 'noon-akrsnena-eka.mp3',             label: 'Noon-akrsnena-eka' },

  { file: 'asavadityah-eka.mp3',         label: 'Asavadityah-eka' },
  { file: 'apohisthaiti-tisrunam-1.mp3', label: 'Apohisthaiti-tisrunam-1' },
  { file: 'apohisthaiti-tisrunam.mp3',   label: 'Apohisthaiti-tisrunam' },
  { file: 'idam-apah-eka-1.mp3',         label: 'Idam-apah-eka-1' },
  { file: 'uttame-sikhara-eka.mp3',      label: 'Uttame-sikhara-eka' },
  { file: 'om-bhurbhuvah-svah-eka.mp3',  label: 'Om-bhurbhuvah-svah-eka' },
  { file: 'gayatryasya-ekapadi-eka.mp3', label: 'Gayatryasya-ekapadi-eka' },

  { file: 'deva-gatuvidah-eka.mp3',  label: 'Deva-gatuvidah-eka' },
  { file: 'drupadadiva-eka-1.mp3',   label: 'Drupadadiva-eka-1' },
  { file: 'sumitriyana-eka-1.mp3',   label: 'Sumitriyana-eka-1' },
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

  const filteredAudioFiles = audioFiles.filter((item) =>
    item.label.toLowerCase().includes(audioSearch.toLowerCase())
  );

  const handleAudioSelect = (index: number) => {
    setCurrentAudioIndex(index);
  };

  return (
    <section className="mt-8 px-4 sm:px-6 lg:px-8">
      <div className="max-w-3xl mx-auto">
        {/* Tabs header */}
        <div
          role="tablist"
          aria-label="Content Tabs"
          className="flex flex-wrap justify-center border-b border-gray-200"
        >
          {tabs.map((tab) => (
            <button
              key={tab.name}
              id={`tab-${tab.name}`}
              role="tab"
              aria-selected={activeTab === tab.name}
              aria-controls={`tabpanel-${tab.name}`}
              tabIndex={activeTab === tab.name ? 0 : -1}
              title={tab.title}
              className={`py-2 px-4 font-bold text-lg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#b71c1c] transition-colors duration-200 ${
                activeTab === tab.name
                  ? 'text-[#b71c1c] border-b-2 border-[#b71c1c]'
                  : 'text-gray-500 hover:text-[#b71c1c]'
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

        {/* Tab panels */}
        <div className="mt-8">
          {activeTab === 'home' && (
            <div
              role="tabpanel"
              id="tabpanel-home"
              aria-labelledby="tab-home"
              className="focus:outline-none text-[#4e342e] text-center"
            >
              <h1 className="text-4xl font-bold mb-4">వాజసనేయీ సంధ్యావందనం</h1>
              <p className="text-lg mb-6">
                ఓ సంప్రదాయబద్ధమైన యజ్ఞసాధన — వేదాలలో ప్రచారమైన ప్రకారంగా సూర్యునికి నమస్కారం.
              </p>
            </div>
          )}

          {activeTab === 'yagnavalkyaInfo' && (
            <div
              role="tabpanel"
              id="tabpanel-yagnavalkyaInfo"
              aria-labelledby="tab-yagnavalkyaInfo"
              className="focus:outline-none"
            >
              <YagnavalkyaInfo />
            </div>
          )}

          {activeTab === 'downloads' && (
            <div
              role="tabpanel"
              id="tabpanel-downloads"
              aria-labelledby="tab-downloads"
              className="focus:outline-none"
            >
              <DownloadFile />
            </div>
          )}

          {activeTab === 'dedication' && (
            <div
              role="tabpanel"
              id="tabpanel-dedication"
              aria-labelledby="tab-dedication"
              className="focus:outline-none"
            >
              <DedicationSection />
            </div>
          )}

          {/* AUDIO TAB */}
          {activeTab === 'audio' && (
            <div
              role="tabpanel"
              id="tabpanel-audio"
              aria-labelledby="tab-audio"
              className="focus:outline-none bg-gradient-to-br from-[#fff8e1] to-[#fff3cd] py-12 px-4 sm:px-6 lg:px-8 text-[#4e342e] rounded-xl shadow-2xl"
            >
              <div className="max-w-4xl mx-auto">
                {/* Header */}
                <div className="text-center mb-8">
                  <h2 className="text-4xl sm:text-5xl font-black mb-4 bg-gradient-to-r from-[#b71c1c] to-[#d32f2f] bg-clip-text text-transparent">
                    ఆడియో ప్లేయర్
                  </h2>
                  <div className="flex items-center justify-center gap-2 mb-6">
                    <div className="w-3 h-3 bg-[#b71c1c] rounded-full animate-pulse" />
                    <p className="text-sm text-gray-600 font-medium">
                      వాజసనేయీ సంధ్యావందనం మంత్రాలు
                    </p>
                    <div className="w-3 h-3 bg-[#b71c1c] rounded-full animate-pulse" />
                  </div>
                </div>

                {/* Audio player */}
                <div className="bg-white/80 backdrop-blur-sm rounded-2xl shadow-xl p-6 mb-8 border border-yellow-100">
                  {currentAudioIndex !== null ? (
                    <>
                      <div className="flex items-center justify-between mb-4">
                        <span className="text-lg font-semibold text-[#4e342e] truncate max-w-[250px]">
                          ▶️ {audioFiles[currentAudioIndex].label}
                        </span>
                        <button
                          onClick={() => {
                            if (!audioRef.current) return;
                            if (audioRef.current.paused) audioRef.current.play();
                            else audioRef.current.pause();
                          }}
                          className="p-2 rounded-full bg-[#b71c1c]/10 hover:bg-[#b71c1c]/20 transition-all duration-200"
                          aria-label="Play/Pause toggle"
                        >
                          <FiMusic size={20} className="text-[#b71c1c]" />
                        </button>
                      </div>
                      <audio
                        ref={audioRef}
                        src={
                          currentAudioIndex !== null
                            ? `/audio/${audioFiles[currentAudioIndex].file}`
                            : undefined
                        }
                        onError={(e) => {
                          const target = e.currentTarget;
                          console.error('Audio load failed details:', {
                            index: currentAudioIndex,
                            file:
                              currentAudioIndex !== null
                                ? audioFiles[currentAudioIndex].file
                                : null,
                            src: target.currentSrc,
                            networkState: target.networkState,
                            readyState: target.readyState,
                            error: target.error,
                          });
                          setCurrentAudioIndex(null);
                        }}
                        onLoadStart={() => {
                          if (currentAudioIndex !== null) {
                            console.log(
                              'Loading:',
                              audioFiles[currentAudioIndex].file
                            );
                          }
                        }}
                        onLoadedMetadata={() => {
                          if (currentAudioIndex !== null) {
                            console.log(
                              'Audio ready:',
                              audioFiles[currentAudioIndex].file
                            );
                          }
                        }}
                        onEnded={() => setCurrentAudioIndex(null)}
                        className="w-full rounded-xl shadow-md"
                        controls
                        preload="metadata"
                        autoPlay
                      />
                    </>
                  ) : (
                    <div className="text-center py-12">
                      <FiMusic size={48} className="mx-auto text-gray-400 mb-4" />
                      <p className="text-xl font-semibold text-gray-600 mb-2">
                        ఆడియో ఎంపిక చేయండి
                      </p>
                      <p className="text-gray-500">
                        పై జాబితా నుండి మంత్రాన్ని ఎంచుకోండి
                      </p>
                    </div>
                  )}
                </div>

                {/* Search & filters */}
                <div className="mb-8 space-y-4">
                  <div className="relative">
                    <input
                      type="text"
                      aria-label="ఆడియో శోధన"
                      placeholder="మంత్రం పేరు లేదా సూత్రం శోధించండి..."
                      value={audioSearch}
                      onChange={(e) => setAudioSearch(e.target.value)}
                      className="w-full pl-12 pr-4 py-4 text-lg border-2 border-gray-200 rounded-2xl focus:outline-none focus:ring-4 focus:ring-yellow-200 focus:border-[#b71c1c] transition-all duration-300 shadow-lg"
                    />
                    <FiMusic className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400 text-xl" />
                  </div>

                  <div className="flex flex-wrap gap-2 justify-center">
                    <button
                      onClick={() => setAudioSearch('')}
                      className="px-4 py-2 bg-gray-100 hover:bg-gray-200 text-gray-700 rounded-xl text-sm font-medium transition-all duration-200"
                    >
                      అన్ని చూడండి
                    </button>
                    <button
                      onClick={() => setAudioSearch('Morning')}
                      className="px-4 py-2 bg-gradient-to-r from-orange-400 to-orange-500 hover:from-orange-500 hover:to-orange-600 text-white rounded-xl text-sm font-medium transition-all duration-200 shadow-md"
                    >
                      ప్రభాత
                    </button>
                    <button
                      onClick={() => setAudioSearch('Noon')}
                      className="px-4 py-2 bg-gradient-to-r from-blue-400 to-blue-500 hover:from-blue-500 hover:to-blue-600 text-white rounded-xl text-sm font-medium transition-all duration-200 shadow-md"
                    >
                      మధ్యాహ్నం
                    </button>
                    <button
                      onClick={() => setAudioSearch('Evening')}
                      className="px-4 py-2 bg-gradient-to-r from-purple-400 to-purple-500 hover:from-purple-500 hover:to-purple-600 text-white rounded-xl text-sm font-medium transition-all duration-200 shadow-md"
                    >
                      సాయంత్రం
                    </button>
                  </div>
                </div>

                {/* Audio grid */}
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                  {filteredAudioFiles.length > 0 ? (
                    filteredAudioFiles.map((item) => {
                      const origIndex = audioFiles.indexOf(item);
                      const isActive = origIndex === currentAudioIndex;

                      return (
                        <div
                          key={item.file}
                          className={`group bg-white/70 backdrop-blur-sm rounded-2xl p-6 cursor-pointer hover:shadow-2xl hover:-translate-y-2 transition-all duration-300 border-2 ${
                            isActive
                              ? 'border-[#b71c1c] bg-gradient-to-br from-[#b71c1c]/10 shadow-orange-200'
                              : 'border-transparent hover:border-yellow-200'
                          }`}
                          onClick={() => handleAudioSelect(origIndex)}
                          tabIndex={0}
                          onKeyDown={(e) => {
                            if (e.key === 'Enter' || e.key === ' ') {
                              e.preventDefault();
                              handleAudioSelect(origIndex);
                            }
                          }}
                          role="button"
                          aria-label={`ఆడియో ఫైల్: ${item.label} ${
                            isActive ? '(ప్రస్తుతం ప్లే అవుతోంది)' : ''
                          }`}
                        >
                          <div className="flex items-start justify-between mb-3">
                            <div
                              className={`w-3 h-3 rounded-full ${
                                isActive
                                  ? 'bg-[#b71c1c] scale-110'
                                  : 'bg-gray-300 group-hover:bg-yellow-400'
                              }`}
                            />
                            {isActive && (
                              <div className="w-6 h-6 bg-[#b71c1c] rounded-full flex items-center justify-center animate-pulse">
                                <span className="text-white text-xs font-bold">▶</span>
                              </div>
                            )}
                          </div>
                          <p className="font-semibold text-[#4e342e] mb-2 line-clamp-2 group-hover:text-[#b71c1c] transition-colors">
                            {item.label}
                          </p>
                          <div className="flex items-center justify-between text-xs text-gray-500">
                            <span>
                              {Math.round(Math.random() * 5 + 1)}:
                              {(Math.random() * 60).toFixed(0)}ని
                            </span>
                            <span
                              className={`px-2 py-1 rounded-full text-xs font-medium ${
                                isActive
                                  ? 'bg-[#b71c1c] text-white'
                                  : 'bg-gray-100 group-hover:bg-yellow-100'
                              }`}
                            >
                              {isActive ? 'ప్లే అవుతోంది' : 'ప్లే'}
                            </span>
                          </div>
                        </div>
                      );
                    })
                  ) : (
                    <div className="col-span-full text-center py-16">
                      <FiMusic size={64} className="mx-auto text-gray-300 mb-6" />
                      <h3 className="text-2xl font-bold text-gray-500 mb-2">
                        ఆడియో దొరకలేదు
                      </h3>
                      <p className="text-gray-400">వేరే పేరు శోధించి చూడండి</p>
                    </div>
                  )}
                </div>

                {filteredAudioFiles.length > 0 && (
                  <p className="text-center mt-8 text-sm text-gray-500">
                    మొత్తం ఆడియోలు: {audioFiles.length} | చూపించబడుతున్నవి:{' '}
                    {filteredAudioFiles.length}
                  </p>
                )}
              </div>
            </div>
          )}
        </div>
      </div>
    </section>
  );
};
export default TabsSection;


