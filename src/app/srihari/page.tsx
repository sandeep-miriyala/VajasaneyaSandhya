"use client";

import { useState, useEffect } from "react";

// ==========================================
// 1. TYPES & INTERFACES
// ==========================================
interface Section {
  heading: string;
  content: string;
}

interface PageData {
  page_number: number;
  slokas?: string[];
  sections: Section[];
}

interface ContentData {
  title: string;
  pdf_source: string;
  total_pages: number;
  pages: PageData[];
}

interface RAGResponse {
  answer: string;
  sources: string[];
}

// ==========================================
// 2. API CONFIGURATION & CLIENT HELPERS
// ==========================================
// Use NEXT_PUBLIC_API_URL if set, otherwise default to relative path "" for production
const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || "";

const api = {
  // Fetch full JSON payload
  getContent: async (): Promise<ContentData> => {
    const res = await fetch(`${API_BASE_URL}/api/content`, {
      method: "GET",
      headers: {
        "Content-Type": "application/json",
      },
    });
    if (!res.ok) throw new Error(`HTTP Error: ${res.status}`);
    return res.json();
  },


  // Fetch audio stream for TTS
  getTTSAudio: async (text: string, voiceType: string): Promise<string> => {
    const res = await fetch(`${API_BASE_URL}/api/tts`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ text, voice_type: voiceType }),
    });
    if (!res.ok) throw new Error("Audio generation failed");
    const blob = await res.blob();
    return URL.createObjectURL(blob);
  },

  // Query dataset via RAG backend search
  searchRAG: async (query: string): Promise<RAGResponse> => {
    const res = await fetch(`${API_BASE_URL}/api/rag`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ query }),
    });
    if (!res.ok) throw new Error("Search query failed");
    return res.json();
  },
};

// ==========================================
// 3. PAGE COMPONENT
// ==========================================
export default function SrihariContentPage() {
  // Data States
  const [content, setContent] = useState<ContentData | null>(null);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);

  // Audio States
  const [selectedVoice, setSelectedVoice] = useState<string>("google");
  const [audioUrl, setAudioUrl] = useState<string | null>(null);
  const [playingText, setPlayingText] = useState<string | null>(null);
  const [audioLoading, setAudioLoading] = useState<boolean>(false);

  // Search States
  const [searchQuery, setSearchQuery] = useState<string>("");
  const [searchResult, setSearchResult] = useState<RAGResponse | null>(null);
  const [searchLoading, setSearchLoading] = useState<boolean>(false);

  // Load content on mount
  useEffect(() => {
    api
      .getContent()
      .then((data) => {
        setContent(data);
        setLoading(false);
      })
      .catch((err) => {
        console.error("CORS or Connection Error:", err);
        setError("Unable to connect to backend server.");
        setLoading(false);
      });
  }, []);

  // Handle Play Audio Action
  const handlePlayAudio = async (text: string) => {
    try {
      setAudioLoading(true);
      setPlayingText(text);

      const url = await api.getTTSAudio(text, selectedVoice);
      setAudioUrl(url);
    } catch (err) {
      console.error("TTS Error:", err);
      alert("సౌండ్ సృష్టించడంలో లోపం సంభవించింది.");
    } finally {
      setAudioLoading(false);
    }
  };

  // Handle Search Form Submit
  const handleSearch = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!searchQuery.trim()) return;

    try {
      setSearchLoading(true);
      const data = await api.searchRAG(searchQuery);
      setSearchResult(data);
    } catch (err) {
      console.error("Search Error:", err);
    } finally {
      setSearchLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-amber-50">
        <div className="text-center space-y-3">
          <div className="mx-auto h-8 w-8 animate-spin rounded-full border-4 border-amber-800 border-t-transparent"></div>
          <p className="font-semibold text-amber-900">సమాచారం లోడ్ అవుతోంది...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-amber-50 p-4">
        <div className="rounded-2xl bg-white p-6 shadow-xl border border-red-200 text-center space-y-3 max-w-md">
          <h2 className="text-lg font-bold text-red-600">కనెక్షన్ లోపం</h2>
          <p className="text-sm text-slate-600">{error}</p>
          <button
            onClick={() => window.location.reload()}
            className="rounded-xl bg-amber-700 px-4 py-2 text-sm font-bold text-white hover:bg-amber-800 transition"
          >
            మళ్ళీ ప్రయత్నించండి
          </button>
        </div>
      </div>
    );
  }

  return (
    <main className="min-h-screen bg-gradient-to-b from-amber-50 via-orange-50 to-amber-100 p-4 text-slate-800 md:p-8">
      <div className="mx-auto max-w-4xl space-y-8">
        {/* Header Block */}
        <header className="rounded-2xl bg-white/90 p-6 shadow-xl backdrop-blur border border-amber-200/60 text-center space-y-3">
          <h1 className="text-2xl font-extrabold text-amber-950 sm:text-3xl leading-snug">
            {content?.title || "కాణ్వ శాఖా గౌరవ సంపాదనా ప్రయత్నము"}
          </h1>
          <p className="text-xs font-semibold text-amber-800">
            పత్రము: {content?.pdf_source} | మొత్తం పేజీలు: {content?.total_pages}
          </p>

          {/* Voice Selector */}
          <div className="pt-2 flex flex-wrap items-center justify-center gap-3 text-sm">
            <span className="font-bold text-amber-950">ఆడియో వాయిస్:</span>
            <select
              value={selectedVoice}
              onChange={(e) => setSelectedVoice(e.target.value)}
              className="rounded-lg border border-amber-300 bg-amber-50/80 px-3 py-1.5 font-medium text-amber-950 outline-none focus:ring-2 focus:ring-amber-600"
            >
              <option value="google">Google Telugu (ఆన్‌లైన్)</option>
              <option value="shruti">MS Shruti (స్త్రీ)</option>
              <option value="mohan">MS Mohan (పురుషుడు)</option>
              <option value="python_system">System Default (ఆఫ్‌లైన్)</option>
            </select>
          </div>
        </header>

        {/* Floating Audio Player */}
        {audioUrl && (
          <div className="sticky top-4 z-50 rounded-xl bg-amber-950 p-4 text-white shadow-2xl border border-amber-700/50 flex flex-col sm:flex-row items-center justify-between gap-3 backdrop-blur">
            <div className="text-xs sm:text-sm line-clamp-1 flex-1">
              🔊 వింటున్నారు: <span className="italic text-amber-200">{playingText}</span>
            </div>
            <audio controls autoPlay src={audioUrl} className="h-10 w-full sm:w-auto" />
          </div>
        )}

        {/* RAG Search Engine Component */}
        <section className="rounded-2xl bg-white p-6 shadow-md border border-amber-200/80 space-y-4">
          <h2 className="text-lg font-bold text-amber-950">🔍 సమాచార అన్వేషణ (RAG Search)</h2>
          <form onSubmit={handleSearch} className="flex gap-2">
            <input
              type="text"
              placeholder="ఉదాహరణ: వేద, సూర్య, యాజ్ఞవల్క్య..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="flex-1 rounded-xl border border-amber-300 px-4 py-2.5 text-sm outline-none focus:ring-2 focus:ring-amber-600 bg-amber-50/30"
            />
            <button
              type="submit"
              disabled={searchLoading}
              className="rounded-xl bg-amber-800 px-5 py-2.5 text-sm font-bold text-white transition hover:bg-amber-900 disabled:opacity-50"
            >
              {searchLoading ? "వెతుకుతోంది..." : "సెర్చ్"}
            </button>
          </form>

          {/* Search Results Display */}
          {searchResult && (
            <div className="mt-4 rounded-xl bg-amber-50 p-4 border border-amber-200 space-y-2">
              <h3 className="font-bold text-amber-950 text-sm">ఫలితాలు:</h3>
              <p className="whitespace-pre-line text-sm text-slate-800 leading-relaxed">
                {searchResult.answer}
              </p>
              {searchResult.sources.length > 0 && (
                <div className="flex flex-wrap gap-1.5 pt-2">
                  {searchResult.sources.map((src, i) => (
                    <span
                      key={i}
                      className="rounded-md bg-amber-200/80 px-2 py-0.5 text-[11px] font-semibold text-amber-950 border border-amber-300"
                    >
                      📍 {src}
                    </span>
                  ))}
                </div>
              )}
            </div>
          )}
        </section>

        {/* Render Page Content */}
        <section className="space-y-6">
          {content?.pages.map((page) => (
            <div
              key={page.page_number}
              className="rounded-2xl bg-white p-6 shadow-md border border-amber-200/70 space-y-6"
            >
              <div className="border-b border-amber-100 pb-2 flex justify-between items-center">
                <span className="text-xs font-extrabold uppercase tracking-widest text-amber-800">
                  పేజీ {page.page_number}
                </span>
              </div>

              {/* Slokas Section */}
              {page.slokas && page.slokas.length > 0 && (
                <div className="rounded-xl bg-amber-50/90 p-4 border border-amber-200/70 space-y-3">
                  <h3 className="font-bold text-amber-950 text-sm">శ్రీ గురు స్తుతి / శ్లోకాలు:</h3>
                  <div className="space-y-2">
                    {page.slokas.map((sloka, idx) => (
                      <div
                        key={idx}
                        className="flex justify-between items-center gap-3 bg-white p-3 rounded-lg border border-amber-200/60 shadow-sm"
                      >
                        <p className="text-sm font-semibold text-amber-950 leading-relaxed">
                          {sloka}
                        </p>
                        <button
                          onClick={() => handlePlayAudio(sloka)}
                          disabled={audioLoading}
                          className="shrink-0 rounded-lg bg-amber-100 p-2 text-amber-900 hover:bg-amber-200 transition"
                          title="వినండి"
                        >
                          🔊
                        </button>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Text Sections */}
              <div className="space-y-4">
                {page.sections.map((sec, idx) => (
                  <div key={idx} className="space-y-2 border-l-4 border-amber-600 pl-4 py-1">
                    <div className="flex items-center justify-between gap-2">
                      <h3 className="font-bold text-slate-900 text-base">{sec.heading}</h3>
                      <button
                        onClick={() => handlePlayAudio(`${sec.heading}. ${sec.content}`)}
                        disabled={audioLoading}
                        className="rounded-md bg-amber-100 px-2.5 py-1 text-xs font-bold text-amber-900 hover:bg-amber-200 transition shrink-0"
                      >
                        🔊 చదువు
                      </button>
                    </div>
                    <p className="text-sm leading-relaxed text-slate-700">{sec.content}</p>
                  </div>
                ))}
              </div>
            </div>
          ))}
        </section>
      </div>
    </main>
  );
}