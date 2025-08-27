'use client';

import React, { useState } from 'react';
import DedicationSection from './DedicationSection';

type TabName = 'home' | 'dedication';

const TabsSection = () => {
  const [activeTab, setActiveTab] = useState<TabName>('home');

  return (
    <section className="mt-8 px-4 sm:px-6 lg:px-8">
      <div className="max-w-3xl mx-auto">
        {/* Tab Buttons */}
        <div className="flex flex-wrap justify-center border-b border-gray-200">
          <button
            className={`py-2 px-4 font-bold text-lg focus:outline-none transition-colors duration-200 
              ${activeTab === 'home' 
                ? 'text-[#b71c1c] border-b-2 border-[#b71c1c]' 
                : 'text-gray-500 hover:text-[#b71c1c]'
              }`}
            onClick={() => setActiveTab('home')}
          >
            ముఖద్వారం
          </button>
          <button
            className={`py-2 px-4 font-bold text-lg focus:outline-none transition-colors duration-200
              ${activeTab === 'dedication' 
                ? 'text-[#b71c1c] border-b-2 border-[#b71c1c]' 
                : 'text-gray-500 hover:text-[#b71c1c]'
              }`}
            onClick={() => setActiveTab('dedication')}
          >
            అంకితం
          </button>
        </div>

        {/* Tab Content */}
        <div className="mt-8">
          {activeTab === 'home' && (
            <div className="text-center text-[#4e342e]">
              <h1 className="text-4xl font-bold mb-4">వాజసనేయీ సంధ్యావందనం</h1>
              <p className="text-lg mb-6">
                ఓ సంప్రదాయబద్ధమైన యజ్ఞసాధన — వేదాలలో పేర్కొన్న ప్రకారంగా సూర్యునికి నమస్కారం, ఆత్మచింతన మరియు ధర్మాచరణకు మార్గం. ఇది మన ప్రాచీన సంధ్యావందన విధానం, విశిష్టమైన వాజసనేయీ యజుర్వేదానికి అనుసంధానించబడింది.
              </p>
              <div className="space-y-4 text-left">
                <p className="text-base">☀️ ఈ యాప్ ద్వారా మీరు ఉదయం, మధ్యాహ్నం, సాయంకాల సంధ్యావందనము ఆడియోలతో పాటుగా వినవచ్చు.</p>
                <p className="text-base">🔍 శ్లోకాల కోసం శోధన చేయవచ్చు, మరియు వివరణలు చదవవచ్చు.</p>
                <p className="text-base">🤖 చిన్న ప్రశ్నలకు ప్రాథమిక జ్ఞానంతో chatbot సహాయం చేస్తుంది.</p>
              </div>
            </div>
          )}
          
          {activeTab === 'dedication' && <DedicationSection />}
        </div>
      </div>
    </section>
  );
};

export default TabsSection;