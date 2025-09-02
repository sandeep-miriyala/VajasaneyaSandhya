'use client';

import React, { useState, useRef, useEffect } from 'react';
import { FiHome, FiDownload, FiMusic, FiHeart } from 'react-icons/fi';
import { FaUserTie } from 'react-icons/fa';
import { FaPlay, FaPause, FaStop, FaDownload as FaDownloadSolid } from 'react-icons/fa';
import DedicationSection from './DedicationSection';
import DownloadFile from './DownloadFile';
import YagnavalkyaInfo from './YagnavalkyaInfo';

type TabName = 'home' | 'yagnavalkyaInfo' | 'downloads' | 'dedication' | 'audio';

// List of audio files available in the audio tab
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

// Component for each audio item with controls and download
const AudioItem = ({
  file,
  onPlay,
  onPause,
  onStop,
  isPlaying,
}: {
  file: string;
  onPlay: () => void;
  onPause: () => void;
  onStop: () => void;
  isPlaying: boolean;
}) => (
  <li
    className={`bg-white rounded-lg shadow-lg p-6 flex flex-col sm:flex-row sm:items-center sm:justify-between ${
      isPlaying ? 'border-2 border-yellow-600' : ''
    }`}
  >
    <span className="text-base sm:text-lg font-medium break-words">{file}</span>
    <div className="mt-4 sm:mt-0 space-x-2 flex flex-wrap justify-center sm:justify-end">
      <button
        onClick={onPlay}
        aria-label="ప్లే"
        title="ప్లే"
        className="p-2 bg-[#b71c1c] text-white rounded hover:bg-[#861313] focus:outline-none focus:ring-2 focus:ring-[#b71c1c]"
      >
        <FaPlay size={18} />
      </button>
      <button
        onClick={onPause}
        aria-label="ఆగు"
        title="ఆగు"
        className="p-2 bg-[#f44336] text-white rounded hover:bg-[#d32f2f] focus:outline-none focus:ring-2 focus:ring-[#f44336]"
      >
        <FaPause size={18} />
      </button>
      <button
        onClick={onStop}
        aria-label="నిలిపివేయి"
        title="నిలిపివేయి"
        className="p-2 bg-[#d32f2f] text-white rounded hover:bg-[#b71c1c] focus:outline-none focus:ring-2 focus:ring-[#d32f2f]"
      >
        <FaStop size={18} />
      </button>
      <a
        href={`/audio/${file}`}
        download
        aria-label={`డౌన్లోడ్ ${file}`}
        title="డౌన్లోడ్"
        className="p-2 bg-[#4a148c] text-white rounded hover:bg-[#38006b] focus:outline-none focus:ring-2 focus:ring-[#4a148c]"
        style={{ marginLeft: '10px' }}
      >
        <FaDownloadSolid size={18} />
      </a>
    </div>
  </li>
);

// Tab texts for TTS reading
const tabTexts: Record<TabName, string> = {
  home: `వాజసనేయీ సంధ్యావందనం. ఓ సంప్రదాయబద్ధమైన యజ్ఞసాధన — వేదాలలో ప్రచారమైన ప్రకారంగా సూర్యునికి నమస్కారం, ఆత్మచింతన మరియు ధర్మాచరణకు మార్గం. ఇది మన ప్రాచీన సంధ్యావందన విధానం, విశిష్టమైన వాజసనేయీ యజుర్వేదానికి అనుసంధానించబడింది.`,
  yagnavalkyaInfo: `యాజ్ఞవల్క్య మహర్షి గురించి వివరాలు. మీరు ఈ విభాగంలో యాజ్ఞవల్క్య మహర్షి జీవిత చరిత్ర, ఆయన యొక్క యజ్ఞపద్ధతులు మరియు విజ్ఞానాన్ని చదవవచ్చు.`,
  downloads: `డౌన్లోడ్ల విభాగంలో మీరు వివిధ ఫైళ్ళను డౌన్లోడ్ చేసుకోవచ్చు. ఇవి వాజసనీయీ సంధ్యావందన, మంత్రాలు, మరియు ఇతర సంబంధిత ఉన్న అనేక సాంస్కృతిక వనరులు.`,
  dedication: `అంకితం విభాగంలో, మీరు వేదపూజలకు అంకితం చేయబడిన ప్రత్యేక వివరాలు మరియు వ్యక్తుల సందేశాలు, అభ్యర్థనలు చదవవచ్చు.`,
  audio: `ఆడియో ప్లేయర్ విభాగంలో వివిధ మంత్రాలు, పూజల ఆడియోలు ఉన్నాయి. మీరు ఇక్కడ ఆడియోలను ప్లే చేయవచ్చు మరియు సులభంగా శ్రవణం చేసుకోవచ్చు.`,
};

const TabsSection: React.FC = () => {
  // Initialize activeTab to 'home' to avoid hydration mismatch
  const [activeTab, setActiveTab] = useState<TabName>('home');

  // Load saved tab from localStorage after mount
  useEffect(() => {
    const storedTab = localStorage.getItem('activeTab') as TabName | null;
    if (storedTab) setActiveTab(storedTab);
  }, []);

  // Save active tab whenever it changes
  useEffect(() => {
    localStorage.setItem('activeTab', activeTab);
  }, [activeTab]);

  const [currentAudioIndex, setCurrentAudioIndex] = useState<number | null>(null);
  const [audioSearch, setAudioSearch] = useState('');
  const audioRef = useRef<HTMLAudioElement>(null);

  // TTS related state
  const [speaking, setSpeaking] = useState(false);
  const utteranceRef = useRef<SpeechSynthesisUtterance | null>(null);

  // Handle TTS speech when activeTab changes
  useEffect(() => {
    // Cancel any prior speech
    if (utteranceRef.current) {
      window.speechSynthesis.cancel();
      setSpeaking(false);
      utteranceRef.current = null;
    }

    const text = tabTexts[activeTab];
    if (text) {
      const voices = window.speechSynthesis.getVoices();
      const teluguVoice = voices.find(v => v.lang.toLowerCase().startsWith('te')) || voices[0];
      const utterance = new SpeechSynthesisUtterance(text);

      utterance.lang = teluguVoice?.lang || 'te-IN';
      utterance.voice = teluguVoice;
      utterance.rate = 1;
      utterance.pitch = 1;

      utterance.onstart = () => {
        setSpeaking(true);
      };

      utterance.onend = () => {
        setSpeaking(false);
      };

      utterance.onerror = () => {
        setSpeaking(false);
      };

      utteranceRef.current = utterance;
      window.speechSynthesis.speak(utterance);
    }

    return () => {
      window.speechSynthesis.cancel();
      setSpeaking(false);
      utteranceRef.current = null;
    };
  }, [activeTab]);

  // TTS manual toggle button
  const toggleTTS = () => {
    if (speaking) {
      window.speechSynthesis.cancel();
      setSpeaking(false);
      utteranceRef.current = null;
    } else if (utteranceRef.current) {
      window.speechSynthesis.speak(utteranceRef.current);
      setSpeaking(true);
    }
  };

  const handlePlay = (index: number) => {
    if (currentAudioIndex !== index) {
      setCurrentAudioIndex(index);
      setTimeout(() => audioRef.current?.play(), 100);
    } else {
      audioRef.current?.play();
    }
  };

  const handlePause = () => {
    audioRef.current?.pause();
  };

  const handleStop = () => {
    if (audioRef.current) {
      audioRef.current.pause();
      audioRef.current.currentTime = 0;
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLButtonElement>, tab: TabName) => {
    const currentIndex = tabs.findIndex(t => t.name === tab);
    if (e.key === 'Enter' || e.key === ' ') setActiveTab(tab);
    else if (e.altKey && ['1', '2', '3', '4', '5'].includes(e.key)) setActiveTab(tabs[Number(e.key) - 1].name);
    else if (e.key === 'ArrowRight') setActiveTab(tabs[(currentIndex + 1) % tabs.length].name);
    else if (e.key === 'ArrowLeft') setActiveTab(tabs[(currentIndex - 1 + tabs.length) % tabs.length].name);
  };

  const filteredAudioFiles = audioFiles.filter(file => file.toLowerCase().includes(audioSearch.toLowerCase()));

  const tabs: { name: TabName; label: string; icon: React.ReactElement; title: string }[] = [
    { name: 'home', label: 'ముఖద్వారం', icon: <FiHome size={20} aria-hidden="true" />, title: 'ముఖ పేజీ' },
    { name: 'yagnavalkyaInfo', label: 'యాజ్ఞవల్క్య', icon: <FaUserTie size={20} aria-hidden="true" />, title: 'యాజ్ఞవల్క్య మహర్షి సమాచారం' },
    { name: 'downloads', label: 'డౌన్లోడ్లు', icon: <FiDownload size={20} aria-hidden="true" />, title: 'ఫైళ్ళు డౌన్లోడ్ చేసుకోండి' },
    { name: 'audio', label: 'ఆడియో', icon: <FiMusic size={20} aria-hidden="true" />, title: 'ఆడియో ప్లేయర్' },
    { name: 'dedication', label: 'అంకితం', icon: <FiHeart size={20} aria-hidden="true" />, title: 'అంకితం వివరాలు' },
  ];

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
              onKeyDown={e => handleKeyDown(e, tab.name)}
            >
              <span className="flex items-center">
                {tab.icon}
                <span className="ml-2">{tab.label}</span>
              </span>
            </button>
          ))}
        </div>

        {/* TTS control button */}
        <div className="flex justify-center my-4">
          <button
            onClick={toggleTTS}
            className="px-4 py-2 rounded bg-[#b71c1c] text-white hover:bg-[#861313] focus:outline-none focus:ring-2 focus:ring-[#b71c1c]"
            aria-live="polite"
            aria-pressed={speaking}
          >
            {speaking ? 'ఆడియో ఆపు' : 'ఆడియో ప్లే'}
          </button>
        </div>

        {/* Tab Panels */}
        <div className="mt-8">
          {activeTab === 'home' && (
            <div role="tabpanel" aria-labelledby="tab-home" className="focus:outline-none text-[#4e342e] text-center">
              <h1 className="text-4xl font-bold mb-4">వాజసనేయీ సంధ్యావందనం</h1>
              <p className="text-lg mb-6">
                ఓ సంప్రదాయబద్ధమైన యజ్ఞసాధన — వేదాలలో ప్రచారమైన ప్రకారంగా సూర్యునికి నమస్కారం, ఆత్మచింతన మరియు ధర్మాచరణకు మార్గం. ఇది మన ప్రాచీన
                సంధ్యావందన విధానం, విశిష్టమైన వాజసనేయీ యజుర్వేదానికి అనుసంధానించబడింది.
              </p>
              <div className="space-y-4 text-left max-w-xl mx-auto">
                <p>🔍 శ్లోకాల కోసం శోధన చేయవచ్చు, మరియు వివరణలు చదవవచ్చు.</p>
                <p>🤖 చిన్న ప్రశ్నలకు ప్రాథమిక జ్ఞానంతో శ్లోకసహాయుడు సహాయం చేస్తుంది.</p>
              </div>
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
              <audio
                ref={audioRef}
                src={currentAudioIndex !== null ? `/audio/${audioFiles[currentAudioIndex]}` : undefined}
                onEnded={() => setCurrentAudioIndex(null)}
                className="w-full mb-6 rounded-md shadow-md"
                controls
              />
              <input
                type="text"
                aria-label="ఆడియో శోధన"
                placeholder="ఆడియో శోధించండి..."
                value={audioSearch}
                onChange={e => setAudioSearch(e.target.value)}
                className="w-full mb-6 px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-yellow-400"
              />
              <ul className="max-w-3xl mx-auto text-left space-y-6">
                {filteredAudioFiles.length > 0 ? (
                  filteredAudioFiles.map(file => {
                    const origIndex = audioFiles.indexOf(file);
                    return (
                      <AudioItem
                        key={file}
                        file={file}
                        onPlay={() => handlePlay(origIndex)}
                        onPause={handlePause}
                        onStop={handleStop}
                        isPlaying={origIndex === currentAudioIndex}
                      />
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
