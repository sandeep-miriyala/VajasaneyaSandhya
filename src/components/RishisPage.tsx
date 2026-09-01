'use client';

import React, { useState } from 'react';
import { RISHIS_LIST, RishiItem } from '../data/rushi/rishisData';

export default function RishisPage() {
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string>('all');

  const filteredRishis = RISHIS_LIST.filter((item) => {
    const matchesSearch =
      item.rishiTelugu.includes(searchTerm) ||
      item.ritualTitle.includes(searchTerm) ||
      item.mantraOpening.includes(searchTerm) ||
      item.rishiEnglish.toLowerCase().includes(searchTerm.toLowerCase());

    const matchesCategory =
      selectedCategory === 'all' || item.category === selectedCategory;

    return matchesSearch && matchesCategory;
  });

  return (
    <div className="w-full text-slate-100 space-y-4">
      {/* Header Section */}
      <div className="text-center space-y-1">
        <h1 className="text-2xl md:text-3xl font-bold text-amber-400">
          మంత్ర ద్రష్ట ఋషుల జాబితా
        </h1>
        <p className="text-slate-400 text-xs md:text-sm">
          వాజసనేయీ సంధ్యావందనంలోని వివిధ మంత్రాలు, వాటి ఋషులు మరియు వినియోగ వివరాలు
        </p>
      </div>

      {/* Filter and Search Bar */}
      <div className="flex flex-col md:flex-row gap-3 justify-between items-center bg-slate-800/80 p-3 rounded-xl border border-slate-700 shadow-md">
        {/* Category Tabs */}
        <div className="flex flex-wrap gap-1.5 justify-center w-full md:w-auto">
          {[
            { key: 'all', label: 'అన్నీ (All)' },
            { key: 'pratah', label: 'ప్రాతఃకాలము' },
            { key: 'madhyahna', label: 'మధ్యాహ్నకాలము' },
            { key: 'sayam', label: 'సాయంత్రకాలము' },
            { key: 'general', label: 'సాధారణ' },
          ].map((tab) => (
            <button
              key={tab.key}
              onClick={() => setSelectedCategory(tab.key)}
              className={`px-3 py-1 rounded-lg text-xs font-medium transition ${
                selectedCategory === tab.key
                  ? 'bg-amber-500 text-slate-950 font-bold'
                  : 'bg-slate-700 text-slate-300 hover:bg-slate-600'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        {/* Search Input */}
        <input
          type="text"
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          placeholder="ఋషి లేదా మంత్రం పేరుతో వెతకండి..."
          className="w-full md:w-64 px-3 py-1.5 bg-slate-900 border border-slate-700 rounded-lg text-xs text-slate-100 placeholder-slate-500 focus:outline-none focus:border-amber-400 transition"
        />
      </div>

      {/* Dynamic Count */}
      <div className="text-xs text-slate-400 text-right px-1">
        మొత్తం కనిపించినవి: <span className="text-amber-400 font-bold">{filteredRishis.length}</span>
      </div>

      {/* Cards Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
        {filteredRishis.map((item: RishiItem) => (
          <div
            key={item.id}
            className="bg-slate-800/60 border border-slate-700/80 hover:border-amber-500/50 rounded-xl p-4 shadow-sm hover:shadow-lg transition space-y-2.5"
          >
            <div className="border-b border-slate-700/50 pb-1.5 flex justify-between items-baseline">
              <h2 className="text-lg font-bold text-amber-300">
                {item.rishiTelugu}
              </h2>
              <span className="text-[11px] text-slate-400 italic">
                {item.rishiEnglish}
              </span>
            </div>

            <div className="space-y-1.5 text-xs text-slate-300">
              <div>
                <span className="text-slate-400 text-[11px] block">మంత్రం / శీర్షిక:</span>
                <span className="font-semibold text-slate-200">{item.mantraOpening}</span>
              </div>
              <div>
                <span className="text-slate-400 text-[11px] block">ఏ ఆచారంలో వాడారు:</span>
                <span className="text-slate-200">{item.ritualTitle}</span>
              </div>
            </div>

            <div className="pt-1">
              <span className="inline-block w-full text-xs text-amber-200/90 bg-amber-950/40 border border-amber-800/40 px-2.5 py-1 rounded-md">
                <strong>వినియోగం:</strong> {item.purpose}
              </span>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}