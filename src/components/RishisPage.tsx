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
    <div className="w-full space-y-4" style={{ color: 'var(--text-main)' }}>
      {/* Header Section */}
      <div className="text-center space-y-1">
        <h1
          className="text-2xl md:text-3xl font-bold"
          style={{ color: 'var(--nav-bg)' }}
        >
          మంత్ర ద్రష్ట ఋషుల జాబితా
        </h1>
        <p className="text-xs md:text-sm" style={{ color: 'var(--text-muted)' }}>
          వాజసనేయీ సంధ్యావందనంలోని వివిధ మంత్రాలు, వాటి ఋషులు మరియు వినియోగ వివరాలు
        </p>
      </div>

      {/* Filter and Search Bar */}
      <div
        className="flex flex-col md:flex-row gap-3 justify-between items-center p-3 rounded-xl shadow-md"
        style={{ background: 'var(--card-bg)', border: '1px solid var(--border-color)' }}
      >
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
              className="px-3 py-1 rounded-lg text-xs font-medium transition"
              style={
                selectedCategory === tab.key
                  ? { background: 'var(--nav-active-bg)', color: 'var(--nav-active-fg)', fontWeight: 700 }
                  : { background: 'var(--bg-subtle)', color: 'var(--text-main)' }
              }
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
          className="w-full md:w-64 px-3 py-1.5 rounded-lg text-xs transition"
          style={{
            background: 'var(--input-bg)',
            border: '1px solid var(--border-color)',
            color: 'var(--text-main)',
          }}
        />
      </div>

      {/* Dynamic Count */}
      <div className="text-xs text-right px-1" style={{ color: 'var(--text-muted)' }}>
        మొత్తం కనిపించినవి: <span style={{ color: 'var(--nav-bg)', fontWeight: 700 }}>{filteredRishis.length}</span>
      </div>

      {/* Cards Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
        {filteredRishis.map((item: RishiItem) => (
          <div
            key={item.id}
            className="rounded-xl p-4 shadow-sm hover:shadow-lg transition space-y-2.5"
            style={{ background: 'var(--card-bg)', border: '1px solid var(--border-color)' }}
          >
            <div
              className="pb-1.5 flex justify-between items-baseline"
              style={{ borderBottom: '1px solid var(--border-subtle)' }}
            >
              <h2 className="text-lg font-bold" style={{ color: 'var(--nav-bg)' }}>
                {item.rishiTelugu}
              </h2>
              <span className="text-[11px]" style={{ color: 'var(--text-muted)', fontStyle: 'italic' }}>
                {item.rishiEnglish}
              </span>
            </div>

            <div className="space-y-1.5 text-xs" style={{ color: 'var(--text-main)' }}>
              <div>
                <span className="text-[11px] block" style={{ color: 'var(--text-muted)' }}>మంత్రం / శీర్షిక:</span>
                <span style={{ fontWeight: 600 }}>{item.mantraOpening}</span>
              </div>
              <div>
                <span className="text-[11px] block" style={{ color: 'var(--text-muted)' }}>ఏ ఆచారంలో వాడారు:</span>
                <span>{item.ritualTitle}</span>
              </div>
            </div>

            <div className="pt-1">
              <span
                className="inline-block w-full text-xs px-2.5 py-1 rounded-md"
                style={{
                  color: 'var(--warning)',
                  background: 'var(--warning-bg)',
                  border: '1px solid var(--warning)',
                }}
              >
                <strong>వినియోగం:</strong> {item.purpose}
              </span>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}