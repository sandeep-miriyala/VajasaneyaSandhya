'use client';

import React, { useState, useRef } from 'react';
import { FaPlay, FaPause, FaStop, FaDownload } from 'react-icons/fa';
import DedicationSection from './DedicationSection';
import DownloadFile from './DownloadFile';
import YagnavalkyaInfo from './YagnavalkyaInfo';
import { ritualsMantras, Syllable } from '@/data/ritualsMantras';
import MantraRenderer from '@/components/MantraRenderer';

type TabName = 'home' | 'yagnavalkyaInfo' | 'downloads' | 'dedication' | 'audio' | 'rituals';

// Your audio files list with Telugu display names mapped
const audioFiles = [
  { file: "1 - तेजोसि एक 1.mp3", displayName: "1 - తేజోసి ఒకటి" },
  { file: "1a - उदित्यमेक.mp3", displayName: "1a - ఉదిత్యమేక" },
  { file: "1b - चित्रन्देवानामेक 1.mp3", displayName: "1b - చిత్రందేవనామేక 1" },
  { file: "Evening - अग्निश्च_मा_मन्युश्य_एक.mp3", displayName: "సాయంత్రం - అగ్నిశ్చ మ మన్యుష్య ఒక" },
  { file: "Evening a - इमम्मे वरुण एक.mp3", displayName: "సాయంత్రం a - ఇమమ్మే వరుణ్ ఒక" },
  { file: "Evening b - तत्त्वायामि_ब्रह्मणा_एक.mp3", displayName: "సాయంత్రం b - తత్వాయామి బ్రహ్మణ ఒక" },
  { file: "Evening-आरात्रि पार्थिवम् एक.mp3", displayName: "సాయంత్రం - ఆరాత్రి పార్ధివం ఒక" },
  { file: "Morning - सूर्यश्च_मा_मन्युश्य_एक.mp3", displayName: "ఉదయం - సూర్యశ్చ మ మన్యుష్య ఒక" },
  { file: "Morning a - मित्रस्य_चर्षणीृधृतः_एक.mp3", displayName: "ఉదయం a - మిత్రస్య చర్షణీధృతః ఒక" },
  { file: "Morning b - देवस्त्वासविता एक.mp3", displayName: "ఉదయం b - దేవస్త్వాసవిత ఒక" },
  { file: "Morning c - उत्थाय बृहती एक.mp3", displayName: "ఉదయం c - ఉద్థాయ బ్రుహతి ఒక" },
  { file: "Morning c - वसवस्त्वा एक.mp3", displayName: "ఉదయం c - వసవస్త్వ ఒక" },
  { file: "Morning-उषस्तच्चित्रम् एक.mp3", displayName: "ఉదయం - ఉషస్తచ్చిత్రం ఒక" },
  { file: "Noon - आपः पुनन्तु एक.mp3", displayName: "మధ్యాహ్నం - ఆపః పునత్వు ఒక" },
  { file: "Noon a - उद्वयन्तमसः एक.mp3", displayName: "మధ్యాహ్నం a - ఉద్వయంతమసః ఒక" },
  { file: "Noon b - तच्चक्षुर्देवहितमेक.mp3", displayName: "మధ్యాహ్నం b - తచక్షుర్ దేవహితమేక" },
  { file: "Noon-आकृष्णेन एक.mp3", displayName: "మధ్యాహ్నం - ఆకృష్ణెన ఒక" },
  { file: "असावादित्यः एक.mp3", displayName: "అసావాదిత్యః ఒక" },
  { file: "आपोहिष्ठेति तिसृणाम् (1).mp3", displayName: "ఆపోహిష్ఠేతి తిసృణాం (1)" },
  { file: "आपोहिष्ठेति तिसृणाम्.mp3", displayName: "ఆపోహిష్ఠేతి తిసృణామ్" },
  { file: "इदमाप एक (1).mp3", displayName: "ఇదమాప ఒకటి (1)" },
  { file: "उत्तमे शिखर एक.mp3", displayName: "ఉత్తమే శిఖర ఒక" },
  { file: "ओ3म्। भूर्भुवः स्वः एक.mp3", displayName: "ఓం భూర్భువః స్వః ఒక" },
  { file: "गायत्र्यस्येकपदी एक.mp3", displayName: "గాయత్ర్యస్యేకపది ఒక" },
  { file: "देवा गातुविदः एक.mp3", displayName: "దేవా గాతువిదః ఒక" },
  { file: "द्रुपदादीव एक (1).mp3", displayName: "ద్రుపదాది ఒకటి (1)" },
  { file: "सुमित्रियान एक (1).mp3", displayName: "సుమిత్రియన్ ఒకటి (1)" }
];

// Audio item component with Telugu displayName and icons only, with accessibility labels
const AudioItem = ({
  file,
  displayName,
  onPlay,
  onPause,
  onStop,
}: {
  file: string;
  displayName: string;
  onPlay: () => void;
  onPause: () => void;
  onStop: () => void;
}) => (
  <li className="bg-white rounded-lg shadow-lg p-6 flex flex-col sm:flex-row sm:items-center sm:justify-between">
    <span className="text-base sm:text-lg font-medium break-words">{displayName}</span>
    <div className="mt-4 sm:mt-0 space-x-2 flex flex-wrap justify-center sm:justify-end">
      <button
        onClick={onPlay}
        aria-label={`ప్లే ${displayName}`}
        title="ప్లే"
        className="p-2 bg-[#b71c1c] text-white rounded hover:bg-[#861313] focus:outline-none focus:ring-2 focus:ring-[#b71c1c]"
      >
        <FaPlay size={18} />
      </button>
      <button
        onClick={onPause}
        aria-label={`ఆగు ${displayName}`}
        title="ఆగు"
        className="p-2 bg-[#f44336] text-white rounded hover:bg-[#d32f2f] focus:outline-none focus:ring-2 focus:ring-[#f44336]"
      >
        <FaPause size={18} />
      </button>
      <button
        onClick={onStop}
        aria-label={`నిలిపివేయి ${displayName}`}
        title="నిలిపివేయి"
        className="p-2 bg-[#d32f2f] text-white rounded hover:bg-[#b71c1c] focus:outline-none focus:ring-2 focus:ring-[#d32f2f]"
      >
        <FaStop size={18} />
      </button>
      <a
        href={`/audio/${file}`}
        download
        aria-label={`డౌన్లోడ్ ${displayName}`}
        title="డౌన్లోడ్"
        className="p-2 bg-[#4a148c] text-white rounded hover:bg-[#38006b] focus:outline-none focus:ring-2 focus:ring-[#4a148c]"
        style={{ marginLeft: '10px' }}
      >
        <FaDownload size={18} />
      </a>
    </div>
  </li>
);

const TabsSection: React.FC = () => {
  const [activeTab, setActiveTab] = useState<TabName>('home');
  const [currentAudioIndex, setCurrentAudioIndex] = useState<number | null>(null);
  const [selectedRitualKey, setSelectedRitualKey] = useState<string | null>(null);
  const audioRef = useRef<HTMLAudioElement>(null);

  const ritualKeys = Object.keys(ritualsMantras);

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

  const tabs: { name: TabName; label: string }[] = [
    { name: 'home', label: 'ముఖద్వారం' },
    { name: 'yagnavalkyaInfo', label: 'యాజ్ఞవల్క్య మహర్షి' },
    { name: 'downloads', label: 'డౌన్లోడ్లు' },
    { name: 'audio', label: 'ఆడియో' },
    { name: 'dedication', label: 'అంకితం' },
    { name: 'rituals', label: 'సంధ్యావందనం' }
  ];

  const handleKeyDown = (e: React.KeyboardEvent<HTMLButtonElement>, tab: TabName) => {
    const currentIndex = tabs.findIndex((t) => t.name === tab);
    if (e.key === 'Enter' || e.key === ' ') {
      setActiveTab(tab);
    } else if (e.key === 'ArrowRight') {
      const next = (currentIndex + 1) % tabs.length;
      setActiveTab(tabs[next].name);
    } else if (e.key === 'ArrowLeft') {
      const prev = (currentIndex - 1 + tabs.length) % tabs.length;
      setActiveTab(tabs[prev].name);
    }
  };

  const selectRitual = (key: string) => {
    setSelectedRitualKey(key);
    setActiveTab('rituals');
  };

  return (
    <section className="mt-8 px-4 sm:px-6 lg:px-8">
      <div className="max-w-3xl mx-auto">
        <div role="tablist" aria-label="Content Tabs" className="flex flex-wrap justify-center border-b border-gray-200">
          {tabs.map((tab) => (
            <button
              key={tab.name}
              id={`tab-${tab.name}`}
              role="tab"
              aria-selected={activeTab === tab.name}
              aria-controls={`tabpanel-${tab.name}`}
              tabIndex={activeTab === tab.name ? 0 : -1}
              className={`py-2 px-4 font-bold text-lg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#b71c1c] transition-colors duration-200 ${
                activeTab === tab.name ? 'text-[#b71c1c] border-b-2 border-[#b71c1c]' : 'text-gray-500 hover:text-[#b71c1c]'
              }`}
              onClick={() => setActiveTab(tab.name)}
              onKeyDown={(e) => handleKeyDown(e, tab.name)}
            >
              {tab.label}
            </button>
          ))}
        </div>
        <div className="mt-8">
          {activeTab === 'home' && (
            <div role="tabpanel" aria-labelledby="tab-home" className="focus:outline-none text-[#4e342e] text-center">
              <h1 className="text-4xl font-bold mb-4">వాజసనేయీ సంధ్యావందనం</h1>
              <p className="text-lg mb-6">
                ఓ సంప్రదాయబద్ధమైన యజ్ఞసాధన — వేదాలలో పేర్కొన్న ప్రకారంగా సూర్యునికి నమస్కారం, ఆత్మచింతన మరియు ధర్మాచరణకు మార్గం. ఇది మన
                ప్రాచీన సంధ్యావందన విధానం, విశిష్టమైన వాజసనేయీ యజుర్వేదానికి అనుసంధానించబడింది.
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
            <div
              role="tabpanel"
              aria-labelledby="tab-audio"
              className="focus:outline-none bg-[#fff8e1] py-12 px-4 sm:px-6 lg:px-8 text-[#4e342e] rounded-lg shadow-lg"
            >
              <h2 className="text-3xl font-extrabold sm:text-4xl mb-8 text-center">ఆడియో ప్లేయర్</h2>
              <audio
                ref={audioRef}
                src={currentAudioIndex !== null ? `/audio/${audioFiles[currentAudioIndex].file}` : undefined}
                onEnded={() => setCurrentAudioIndex(null)}
                className="w-full mb-8 rounded-md shadow-md"
                controls
              />
              <ul className="max-w-3xl mx-auto text-left space-y-6">
                {audioFiles.map((item, index) => (
                  <AudioItem
                    key={item.file}
                    file={item.file}
                    displayName={item.displayName}
                    onPlay={() => handlePlay(index)}
                    onPause={handlePause}
                    onStop={handleStop}
                  />
                ))}
              </ul>
            </div>
          )}
          {activeTab === 'rituals' && (
            <div role="tabpanel" aria-labelledby="tab-rituals" className="focus:outline-none">
              <div className="flex flex-col md:flex-row gap-6">
                {/* Ritual list */}
                <nav aria-label="Rituals list" className="md:w-1/3 border-r pr-4">
                  <ul className="space-y-2 max-h-[60vh] overflow-y-auto">
                    {ritualKeys.map((key) => (
                      <li key={key}>
                        <button
                          onClick={() => setSelectedRitualKey(key)}
                          className={`w-full text-left px-3 py-2 rounded ${
                            selectedRitualKey === key ? 'bg-red-100 font-semibold' : 'hover:bg-gray-100'
                          }`}
                          aria-current={selectedRitualKey === key ? 'true' : undefined}
                        >
                          {ritualsMantras[key].title}
                        </button>
                      </li>
                    ))}
                  </ul>
                </nav>

                {/* Ritual detail */}
                <div className="md:w-2/3 overflow-auto max-h-[60vh] p-4 border rounded shadow">
                  {selectedRitualKey ? (
                    <>
                      <h2 className="text-2xl font-bold mb-2">{ritualsMantras[selectedRitualKey].title}</h2>
                      {ritualsMantras[selectedRitualKey].description && (
                        <p className="mb-4">{ritualsMantras[selectedRitualKey].description}</p>
                      )}
                      {ritualsMantras[selectedRitualKey].instructions?.map((instr, idx) => (
                        <div key={idx} className="mb-6">
                          {typeof instr.mantra === 'string' ? (
  <p className="italic">{instr.mantra}</p>
) : Array.isArray(instr.mantra) && Array.isArray(instr.mantra[0]) ? (
  (instr.mantra as Syllable[][]).map((line, i) => (
    <p key={i}>
      <MantraRenderer content={line} />
    </p>
  ))
) : Array.isArray(instr.mantra) && !Array.isArray(instr.mantra[0]) ? (
  <p>
    <MantraRenderer content={instr.mantra as unknown as Syllable[]} />
  </p>
) : null}

                        </div>
                      ))}
                    </>
                  ) : (
                    <p>ఆచారం ఎన్నుకోండి.</p>
                  )}
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </section>
  );
};

export default TabsSection;
