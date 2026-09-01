"use client";

import { useState, useEffect, useRef } from "react";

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
  sections?: Section[];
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
// 2. API CONFIGURATION
// ==========================================
const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || "";

const api = {
  getContent: async (): Promise<ContentData> => {
    const res = await fetch(`${API_BASE_URL}/api/content`, {
      method: "GET",
      headers: { "Content-Type": "application/json" },
    });
    if (!res.ok) throw new Error(`HTTP Error: ${res.status}`);
    return res.json();
  },

  getTTSAudio: async (text: string, voiceType: string): Promise<string> => {
    const res = await fetch(`${API_BASE_URL}/api/tts`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ text, voice_type: voiceType }),
    });
    if (!res.ok) throw new Error("Audio generation failed");
    const blob = await res.blob();
    return URL.createObjectURL(blob);
  },

  searchRAG: async (query: string): Promise<RAGResponse> => {
    const res = await fetch(`${API_BASE_URL}/api/rag`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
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
  const [content, setContent] = useState<ContentData | null>(null);
  const [allSlokas, setAllSlokas] = useState<string[]>([]);
  const [allSections, setAllSections] = useState<Section[]>([]);
  
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);

  // Audio States
  const [selectedVoice, setSelectedVoice] = useState<string>("google");
  const [audioUrl, setAudioUrl] = useState<string | null>(null);
  const [playingTitle, setPlayingTitle] = useState<string | null>(null);
  const [audioLoading, setAudioLoading] = useState<boolean>(false);
  const audioRef = useRef<HTMLAudioElement | null>(null);

  // Search States
  const [searchQuery, setSearchQuery] = useState<string>("");
  const [searchResult, setSearchResult] = useState<RAGResponse | null>(null);
  const [searchLoading, setSearchLoading] = useState<boolean>(false);

  useEffect(() => {
    api
      .getContent()
      .then((data) => {
        setContent(data);

        // Safely extract and flatten all slokas across all pages
        const extractedSlokas = (data?.pages || []).flatMap(
          (page) => page?.slokas || []
        );

        // Safely extract and flatten all sections across all pages
        const extractedSections = (data?.pages || []).flatMap(
          (page) => page?.sections || []
        );

        setAllSlokas(extractedSlokas);
        setAllSections(extractedSections);
        setLoading(false);
      })
      .catch((err) => {
        console.error("Connection Error:", err);
        setError("Unable to connect to backend server.");
        setLoading(false);
      });
  }, []);

  const handlePlayAudio = async (title: string, textToRead: string) => {
    try {
      setAudioLoading(true);
      setPlayingTitle(title);

      const url = await api.getTTSAudio(textToRead, selectedVoice);
      setAudioUrl(url);
    } catch (err) {
      console.error("TTS Error:", err);
      alert("సౌండ్ సృష్టించడంలో లోపం సంభవించింది.");
    } finally {
      setAudioLoading(false);
    }
  };

  const handlePlayEntireDocument = () => {
    if (!content) return;
    const slokaText = allSlokas.join(". ");
    const sectionText = allSections
      .map((s) => `${s.heading}. ${s.content}`)
      .join(". ");
    const fullText = `${content.title || ""}. ${slokaText}. ${sectionText}`;

    handlePlayAudio("సంపూర్ణ గ్రంథం", fullText);
  };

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
      <div className="flex min-h-screen items-center justify-center bg-amber-50/50">
        <div className="text-center space-y-3">
          <div className="mx-auto h-10 w-10 animate-spin rounded-full border-4 border-amber-800 border-t-transparent"></div>
          <p className="font-semibold text-amber-950">సమాచారం లోడ్ అవుతోంది...</p>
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
            className="rounded-xl bg-amber-800 px-5 py-2 text-sm font-bold text-white hover:bg-amber-900 transition"
          >
            మళ్ళీ ప్రయత్నించండి
          </button>
        </div>
      </div>
    );
  }

  return (
    <main className="min-h-screen bg-gradient-to-b from-amber-50/80 via-orange-50/40 to-amber-100/60 p-4 text-slate-800 md:p-8">
      <div className="mx-auto max-w-4xl space-y-6">
        
        {/* Main Document Header */}
        <header className="rounded-3xl bg-white/90 p-6 sm:p-8 shadow-xl backdrop-blur border border-amber-200/70 text-center space-y-4">
          <div className="inline-block rounded-full bg-amber-100 px-3.5 py-1 text-xs font-semibold text-amber-900 border border-amber-300">
            {content?.pdf_source} | గ్రంథ ప్రవేశం
          </div>
          <h1 className="text-2xl font-black text-amber-950 sm:text-4xl leading-snug">
            {content?.title || "కాణ్వ శాఖా గౌరవ సంపాదనా ప్రయత్నము"}
          </h1>

          {/* Controls Bar: Voice Selector & Master Play */}
          <div className="pt-2 flex flex-wrap items-center justify-center gap-3 text-sm">
            <div className="flex items-center gap-2 bg-amber-50 px-3 py-1.5 rounded-xl border border-amber-200">
              <span className="font-bold text-amber-950 text-xs sm:text-sm">🗣️ వాయిస్:</span>
              <select
                value={selectedVoice}
                onChange={(e) => setSelectedVoice(e.target.value)}
                className="bg-transparent font-medium text-amber-950 outline-none text-xs sm:text-sm cursor-pointer"
              >
                <option value="google">Google Telugu (ఆన్‌లైన్)</option>
                <option value="shruti">MS Shruti (స్త్రీ)</option>
                <option value="mohan">MS Mohan (పురుషుడు)</option>
                <option value="python_system">System Default (ఆఫ్‌లైన్)</option>
              </select>
            </div>

            <button
              onClick={handlePlayEntireDocument}
              disabled={audioLoading}
              className="rounded-xl bg-amber-800 px-4 py-2 text-xs sm:text-sm font-bold text-white shadow-md hover:bg-amber-900 transition flex items-center gap-2 disabled:opacity-50"
            >
              ▶️ మొత్తం గ్రంథాన్ని వినండి
            </button>
          </div>
        </header>

        {/* Floating Top Audio Player */}
        {audioUrl && (
          <div className="sticky top-4 z-50 rounded-2xl bg-amber-950 p-4 text-white shadow-2xl border border-amber-700/60 flex flex-col sm:flex-row items-center justify-between gap-3 backdrop-blur-md">
            <div className="text-xs sm:text-sm flex-1 space-y-0.5">
              <span className="text-amber-400 font-bold uppercase tracking-wider text-[10px]">చదువుతున్నది:</span>
              <p className="font-semibold text-amber-100 truncate">{playingTitle}</p>
            </div>
            <audio
              ref={audioRef}
              controls
              autoPlay
              src={audioUrl}
              className="h-9 w-full sm:w-auto"
            />
          </div>
        )}

        {/* Search Engine */}
        <section className="rounded-2xl bg-white p-5 shadow-md border border-amber-200/80 space-y-3">
          <form onSubmit={handleSearch} className="flex gap-2">
            <input
              type="text"
              placeholder="గ్రంథంలో వెతకండి (ఉదా: వేద, సూర్య, యాజ్ఞవల్క్య)..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="flex-1 rounded-xl border border-amber-300 px-4 py-2.5 text-sm outline-none focus:ring-2 focus:ring-amber-600 bg-amber-50/20"
            />
            <button
              type="submit"
              disabled={searchLoading}
              className="rounded-xl bg-amber-900 px-5 py-2.5 text-sm font-bold text-white transition hover:bg-amber-950 disabled:opacity-50 shrink-0"
            >
              {searchLoading ? "వెతుకుతోంది..." : "అన్వేషణ"}
            </button>
          </form>

          {searchResult && (
            <div className="mt-3 rounded-xl bg-amber-50/80 p-4 border border-amber-200 space-y-2">
              <h3 className="font-bold text-amber-950 text-xs uppercase tracking-wider">అన్వేషణ ఫలితం:</h3>
              <p className="whitespace-pre-line text-sm text-slate-800 leading-relaxed">
                {searchResult.answer}
              </p>
            </div>
          )}
        </section>

        {/* Continuous Single Page Document Display */}
        <article className="rounded-3xl bg-white p-6 sm:p-10 shadow-lg border border-amber-200/70 space-y-10">
          
          {/* Unified Slokas Section */}
          {allSlokas.length > 0 && (
            <section className="space-y-4 rounded-2xl bg-amber-50/60 p-6 border border-amber-200/60">
              <div className="flex justify-between items-center border-b border-amber-200/80 pb-3">
                <h2 className="text-lg font-bold text-amber-950 flex items-center gap-2">
                  <span>✨</span> శ్రీ గురు స్తుతి / ప్రార్థనా శ్లోకాలు
                </h2>
                <button
                  onClick={() => handlePlayAudio("ప్రార్థనా శ్లోకాలు", allSlokas.join(". "))}
                  disabled={audioLoading}
                  className="rounded-lg bg-amber-200/80 px-3 py-1.5 text-xs font-bold text-amber-950 hover:bg-amber-300 transition"
                >
                  🔊 శ్లోకాలు వినండి
                </button>
              </div>

              <div className="grid gap-3">
                {allSlokas.map((sloka, idx) => (
                  <div
                    key={idx}
                    className="flex justify-between items-start gap-4 bg-white p-3.5 rounded-xl border border-amber-200/60 shadow-sm"
                  >
                    <p className="text-sm sm:text-base font-semibold text-amber-950 leading-relaxed">
                      {sloka}
                    </p>
                    <button
                      onClick={() => handlePlayAudio(`శ్లోకము ${idx + 1}`, sloka)}
                      disabled={audioLoading}
                      className="shrink-0 rounded-lg bg-amber-100 p-2 text-amber-900 hover:bg-amber-200 transition text-xs"
                    >
                      🔊
                    </button>
                  </div>
                ))}
              </div>
            </section>
          )}

          {/* Unified Sections Content */}
          <section className="space-y-8">
            {allSections.map((sec, idx) => (
              <div
                key={idx}
                className="space-y-3 border-l-4 border-amber-600 pl-4 sm:pl-6 py-1 transition-all hover:border-amber-700"
              >
                <div className="flex items-center justify-between gap-3">
                  <h2 className="text-lg sm:text-xl font-extrabold text-amber-950">
                    {sec.heading}
                  </h2>
                  <button
                    onClick={() =>
                      handlePlayAudio(sec.heading, `${sec.heading}. ${sec.content}`)
                    }
                    disabled={audioLoading}
                    className="rounded-lg bg-amber-100 px-3 py-1 text-xs font-bold text-amber-900 hover:bg-amber-200 transition shrink-0"
                  >
                    🔊 ఈ భాగం వినండి
                  </button>
                </div>

                <p className="text-base sm:text-lg leading-relaxed text-slate-700 whitespace-pre-line">
                  {sec.content}
                </p>
              </div>
            ))}
          </section>

        </article>

      </div>
    </main>
  );
}