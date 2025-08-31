'use client';

import React, { useState } from 'react';

import { ritualsMantras, Syllable } from '@/data/ritualsMantras';
import MantraRenderer from '@/components/MantraRenderer';

type TabName = 'rituals';

const TabsSection: React.FC = () => {
  const [activeTab, setActiveTab] = useState<TabName>('rituals');
  const [selectedRitualKey, setSelectedRitualKey] = useState<string | null>(null);
  const [showMessage, setShowMessage] = useState(false);
  const ritualKeys = Object.keys(ritualsMantras);

  const selectRitual = (key: string) => {
    setSelectedRitualKey(key);
    setActiveTab('rituals');
    setShowMessage(true);
  };

  return (
    <section className="min-h-screen flex flex-col justify-center px-4 sm:px-6 lg:px-8 py-8 bg-gray-50">
      <h1>స్వరాలు </h1>
      <div className="max-w-full mx-auto w-full flex flex-col md:flex-row gap-8">
        {/* Ritual list - left side on desktop, top on mobile */}
        <nav
          aria-label="Rituals list"
          className="md:w-1/3 md:min-h-screen md:sticky md:top-0 border-gray-300 md:border-r pr-4 overflow-auto md:overflow-visible"
          style={{ scrollbarWidth: 'auto', msOverflowStyle: 'auto' }}
        >
          <h1> స్వరాలు </h1>
          <ul className="space-y-2">
            {ritualKeys.map((key) => (
              <li key={key}>
                <button
                  onClick={() => selectRitual(key)}
                  className={`w-full text-left px-4 py-3 rounded-md transition-colors duration-200 ${
                    selectedRitualKey === key ? 'bg-red-100 font-semibold' : 'hover:bg-gray-200'
                  }`}
                  aria-current={selectedRitualKey === key ? 'true' : undefined}
                >
                  {ritualsMantras[key].title}
                </button>
              </li>
            ))}
          </ul>
        </nav>

        {/* Ritual detail box - right side on desktop, below on mobile */}
        <div
          className="md:w-2/3 p-6 bg-white rounded-lg shadow-lg flex flex-col h-screen md:h-screen overflow-auto"
          role="region"
          aria-live="polite"
          aria-label="Ritual detail"
          style={{ scrollBehavior: 'smooth' }}
        >
          {showMessage && selectedRitualKey ? (
            <>
              <h2 className="text-3xl font-bold mb-6">{ritualsMantras[selectedRitualKey].title}</h2>
              {ritualsMantras[selectedRitualKey].description && (
                <p className="mb-6 text-gray-700">{ritualsMantras[selectedRitualKey].description}</p>
              )}

              {/* Scrollable ritual instructions */}
              <div className="overflow-y-auto flex-grow">
                {ritualsMantras[selectedRitualKey].instructions?.map((instr, idx) => (
                  <div key={idx} className="mb-8">
                    {typeof instr.mantra === 'string' ? (
                      <p className="italic">{instr.mantra}</p>
                    ) : Array.isArray(instr.mantra) && Array.isArray(instr.mantra[0]) ? (
                      (instr.mantra as Syllable[][]).map((line, i) => (
                        <p key={i} className="leading-relaxed">
                          <MantraRenderer content={line} />
                        </p>
                      ))
                    ) : Array.isArray(instr.mantra) && !Array.isArray(instr.mantra[0]) ? (
                      <p className="leading-relaxed">
                        <MantraRenderer content={instr.mantra as unknown as Syllable[]} />
                      </p>
                    ) : null}
                  </div>
                ))}
              </div>

              {/* Close button at bottom */}
              <button
                type="button"
                className="mt-4 self-end px-4 py-2 bg-red-600 text-white rounded hover:bg-red-700 focus:outline-none focus:ring-2 focus:ring-red-600"
                onClick={() => setShowMessage(false)}
                aria-label="Close ritual details"
              >
                మూసివేయి
              </button>
            </>
          ) : (
            <p className="text-gray-500 text-center text-lg m-auto">ఆచారం ఎన్నుకోండి.</p>
          )}
        </div>
      </div>
    </section>
  );
};

export default TabsSection;
