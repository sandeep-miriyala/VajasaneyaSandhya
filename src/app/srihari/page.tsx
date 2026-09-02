"use client";

import { useState, useEffect, useRef, useCallback } from "react";

// ==========================================
// 1. TYPES
// ==========================================
interface PageData {
  page: number;
  lines: string[];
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

interface BookMeta {
  id: string;
  title: string;
  pdf_source?: string;
  total_pages?: number;
}

type VoiceOption = "mohan" | "shruti" | "google" | "svara-male" | "svara-female";

const VOICE_LABELS: Record<VoiceOption, string> = {
  mohan: "🎙️ మగ స్వరం",
  shruti: "👩 స్త్రీ స్వరం",
  google: "🔊 Google TTS",
  "svara-male": "🤖 Svara మగ",
  "svara-female": "🤖 Svara స్త్రీ",
};

// Maps our 5 UI voice options onto the actual TTS API's {source, voice} shape.
const VOICE_TO_API: Record<VoiceOption, { source: "edge" | "google" | "svara"; voice?: "male" | "female" }> = {
  mohan: { source: "edge", voice: "male" },
  shruti: { source: "edge", voice: "female" },
  google: { source: "google" },
  "svara-male": { source: "svara", voice: "male" },
  "svara-female": { source: "svara", voice: "female" },
};

// A line is treated as "verse style" if it contains sloka danda marks (| or ||)
const isVerseLine = (line: string) => /\|\|?/.test(line);

function firstPreviewLine(lines: string[]): string {
  const line = lines.find((l) => l.trim().length > 0) ?? "";
  return line.length > 70 ? line.slice(0, 70) + "…" : line;
}

// ==========================================
// 2. API CONFIGURATION
//
// Backend contract this component expects:
//   GET  /api/books            -> BookMeta[]  (or { books: BookMeta[] })
//   GET  /api/content?book=ID  -> ContentData  (scoped to that one book)
//   POST /api/tts   { text, source, voice } -> audio/mpeg bytes
//   POST /api/rag   { query }  -> RAGResponse
//
// If /api/books doesn't exist yet (404), this component quietly falls back
// to your current single-book /api/content (no `book` param) so nothing
// breaks before the backend is upgraded to serve multiple books.
// ==========================================
const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || "";

const api = {
  getBooks: async (): Promise<BookMeta[]> => {
    const res = await fetch(`${API_BASE_URL}/api/books`);
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    const data = await res.json();
    return Array.isArray(data) ? data : data.books ?? [];
  },

  getContent: async (bookId: string | null): Promise<ContentData> => {
    const url = bookId
      ? `${API_BASE_URL}/api/content?book=${encodeURIComponent(bookId)}`
      : `${API_BASE_URL}/api/content`;
    const res = await fetch(url, {
      method: "GET",
      headers: { "Content-Type": "application/json" },
    });
    if (!res.ok) throw new Error(`HTTP Error: ${res.status}`);
    return res.json();
  },

  getTTSAudio: async (text: string, voiceOption: VoiceOption): Promise<string> => {
    const { source, voice } = VOICE_TO_API[voiceOption];
    const res = await fetch(`${API_BASE_URL}/api/tts`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ text, source, voice }),
    });
    if (!res.ok) {
      const err = await res.json().catch(() => ({}));
      throw new Error(err.error ?? "Audio generation failed");
    }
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
// 3. READING PROGRESS (per-book, localStorage)
// ==========================================
interface ReadingProgress {
  visited: number[];
  lastPage: number | null;
}

function progressKey(bookId: string) {
  return `vsv-progress:${bookId}`;
}

function loadProgress(bookId: string): ReadingProgress {
  if (typeof window === "undefined") return { visited: [], lastPage: null };
  try {
    const raw = localStorage.getItem(progressKey(bookId));
    if (!raw) return { visited: [], lastPage: null };
    const parsed = JSON.parse(raw);
    return { visited: Array.isArray(parsed.visited) ? parsed.visited : [], lastPage: parsed.lastPage ?? null };
  } catch {
    return { visited: [], lastPage: null };
  }
}

function saveProgress(bookId: string, progress: ReadingProgress) {
  if (typeof window === "undefined") return;
  localStorage.setItem(progressKey(bookId), JSON.stringify(progress));
}

// ==========================================
// 4. PAGE COMPONENT
// ==========================================
export default function SrihariContentPage() {
  const [books, setBooks] = useState<BookMeta[]>([]);
  const [booksApiAvailable, setBooksApiAvailable] = useState(false);
  const [selectedBookId, setSelectedBookId] = useState<string | null>(null);

  const [content, setContent] = useState<ContentData | null>(null);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);

  const [progress, setProgress] = useState<ReadingProgress>({ visited: [], lastPage: null });

  // null = grid view; number = index into content.pages currently open in reader
  const [readerIndex, setReaderIndex] = useState<number | null>(null);

  // Audio
  const [selectedVoice, setSelectedVoice] = useState<VoiceOption>("mohan");
  const [audioUrl, setAudioUrl] = useState<string | null>(null);
  const [playingTitle, setPlayingTitle] = useState<string | null>(null);
  const [audioLoading, setAudioLoading] = useState<boolean>(false);
  const audioRef = useRef<HTMLAudioElement | null>(null);

  // Search
  const [searchQuery, setSearchQuery] = useState<string>("");
  const [searchResult, setSearchResult] = useState<RAGResponse | null>(null);
  const [searchLoading, setSearchLoading] = useState<boolean>(false);

  // Help panel
  const [helpOpen, setHelpOpen] = useState(false);

  /* 📚 Load book list once (falls back to single-book mode on 404) */
  useEffect(() => {
    api
      .getBooks()
      .then((list) => {
        if (list.length > 0) {
          setBooks(list);
          setBooksApiAvailable(true);
          const savedId = typeof window !== "undefined" ? localStorage.getItem("vsv-last-book") : null;
          const initial = savedId && list.some((b) => b.id === savedId) ? savedId : list[0].id;
          setSelectedBookId(initial);
        } else {
          setSelectedBookId("default");
        }
      })
      .catch(() => {
        // /api/books not implemented yet — fall back to the existing
        // single-book endpoint so the page still works.
        setBooksApiAvailable(false);
        setSelectedBookId("default");
      });
  }, []);

  /* 📥 Load content whenever the selected book changes */
  useEffect(() => {
    if (!selectedBookId) return;
    let cancelled = false;

    setLoading(true);
    setError(null);
    setReaderIndex(null);

    const fetchId = booksApiAvailable ? selectedBookId : null;

    api
      .getContent(fetchId)
      .then((data) => {
        if (cancelled) return;
        setContent(data);
        setProgress(loadProgress(selectedBookId));
        if (typeof window !== "undefined") localStorage.setItem("vsv-last-book", selectedBookId);
        setLoading(false);
      })
      .catch((err) => {
        if (cancelled) return;
        console.error("Connection Error:", err);
        setError("గ్రంథం లోడ్ కాలేదు. బ్యాకెండ్‌తో కనెక్షన్ లేదు.");
        setLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, [selectedBookId, booksApiAvailable]);

  const totalPages = content?.total_pages ?? content?.pages.length ?? 0;
  const readCount = progress.visited.length;
  const percentRead = totalPages > 0 ? Math.round((readCount / totalPages) * 100) : 0;
  const remaining = Math.max(totalPages - readCount, 0);

  const markVisited = useCallback(
    (pageNum: number) => {
      if (!selectedBookId) return;
      setProgress((prev) => {
        if (prev.visited.includes(pageNum) && prev.lastPage === pageNum) return prev;
        const next: ReadingProgress = {
          visited: prev.visited.includes(pageNum) ? prev.visited : [...prev.visited, pageNum],
          lastPage: pageNum,
        };
        saveProgress(selectedBookId, next);
        return next;
      });
    },
    [selectedBookId]
  );

  const openReaderAt = useCallback(
    (index: number) => {
      if (!content) return;
      const page = content.pages[index];
      if (!page) return;
      setReaderIndex(index);
      markVisited(page.page);
    },
    [content, markVisited]
  );

  const closeReader = useCallback(() => setReaderIndex(null), []);

  const goRelative = useCallback(
    (delta: number) => {
      if (readerIndex === null || !content) return;
      const next = readerIndex + delta;
      if (next < 0 || next >= content.pages.length) return;
      openReaderAt(next);
    },
    [readerIndex, content, openReaderAt]
  );

  /* ⌨️ Book-flip keyboard navigation while reader is open */
  useEffect(() => {
    if (readerIndex === null) return;
    function handleKey(e: KeyboardEvent) {
      if (e.key === "ArrowLeft") goRelative(-1);
      else if (e.key === "ArrowRight") goRelative(1);
      else if (e.key === "Escape") closeReader();
    }
    window.addEventListener("keydown", handleKey);
    return () => window.removeEventListener("keydown", handleKey);
  }, [readerIndex, goRelative, closeReader]);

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
    const fullText = `${content.title || ""}. ${content.pages.flatMap((p) => p.lines).join(". ")}`;
    handlePlayAudio("సంపూర్ణ గ్రంథం", fullText);
  };

  // ONE speaker button per page — reads every line on that page together.
  const handlePlayPage = (page: PageData) => {
    handlePlayAudio(`పేజీ ${page.page}`, page.lines.join(". "));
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

  const handleContinueReading = () => {
    if (!content || progress.lastPage == null) return;
    const idx = content.pages.findIndex((p) => p.page === progress.lastPage);
    if (idx >= 0) openReaderAt(idx);
  };

  const readerPage = readerIndex !== null ? content?.pages[readerIndex] ?? null : null;

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[var(--bg-main)]">
        <div className="text-center space-y-3">
          <div className="mx-auto h-10 w-10 animate-spin rounded-full border-4 border-[var(--focus-ring)] border-t-transparent"></div>
          <p className="font-semibold text-[var(--text-main)]">సమాచారం లోడ్ అవుతోంది...</p>
        </div>
      </div>
    );
  }

  if (error || !content) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[var(--bg-main)] p-4">
        <div className="content-surface p-6 shadow-xl text-center space-y-3 max-w-md">
          <h2 className="text-lg font-bold text-[var(--error)]">కనెక్షన్ లోపం</h2>
          <p className="text-sm">{error || "డేటా లభించలేదు."}</p>
          <button onClick={() => window.location.reload()} className="px-5 py-2 font-bold">
            మళ్ళీ ప్రయత్నించండి
          </button>
        </div>
      </div>
    );
  }

  return (
    <main className="min-h-screen bg-[var(--bg-main)] p-4 md:p-8">
      <div className="mx-auto max-w-5xl space-y-6">
        {/* ── Header: book picker + title + global controls ── */}
        <header className="content-surface p-6 sm:p-8 shadow-xl space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
            {books.length > 0 ? (
              <select
                value={selectedBookId ?? ""}
                onChange={(e) => setSelectedBookId(e.target.value)}
                aria-label="గ్రంథం ఎంచుకోండి"
                className="max-w-xs"
              >
                {books.map((b) => (
                  <option key={b.id} value={b.id}>
                    {b.title}
                  </option>
                ))}
              </select>
            ) : (
              <span className="inline-block rounded-full px-3.5 py-1 text-xs font-semibold border border-[var(--border-color)]">
                {content.pdf_source} | గ్రంథ ప్రవేశం
              </span>
            )}

            <button onClick={() => setHelpOpen(true)} className="text-xs px-3 py-1.5">
              🧭 ఎలా ఉపయోగించాలి?
            </button>
          </div>

          <h1 className="text-2xl font-black sm:text-4xl leading-snug text-center">{content.title}</h1>

          <div className="pt-2 flex flex-wrap items-center justify-center gap-3 text-sm">
            <div className="flex items-center gap-2 px-3 py-1.5 rounded-xl border border-[var(--border-color)]">
              <span className="font-bold text-xs sm:text-sm">🗣️ వాయిస్:</span>
              <select
                value={selectedVoice}
                onChange={(e) => setSelectedVoice(e.target.value as VoiceOption)}
                className="!border-0 !p-0 w-auto"
              >
                {(Object.keys(VOICE_LABELS) as VoiceOption[]).map((v) => (
                  <option key={v} value={v}>
                    {VOICE_LABELS[v]}
                  </option>
                ))}
              </select>
            </div>

            <button onClick={handlePlayEntireDocument} disabled={audioLoading} className="font-bold flex items-center gap-2">
              ▶️ మొత్తం గ్రంథాన్ని వినండి
            </button>
          </div>

          {/* ── Reading progress ── */}
          <div className="pt-2 space-y-1.5">
            <div className="flex items-center justify-between text-xs">
              <span>
                పురోగతి: {readCount}/{totalPages} పేజీలు ({percentRead}%)
              </span>
              <span>{remaining > 0 ? `${remaining} పేజీలు మిగిలి ఉన్నాయి` : "✓ పూర్తయింది!"}</span>
            </div>
            <div className="h-2 rounded-full overflow-hidden bg-[var(--border-subtle)]">
              <div
                className="h-full rounded-full bg-[var(--focus-ring)] transition-all"
                style={{ width: `${percentRead}%` }}
              />
            </div>
            {progress.lastPage != null && (
              <button onClick={handleContinueReading} className="text-xs mt-1 px-3 py-1">
                ▶ కొనసాగించు (పేజీ {progress.lastPage})
              </button>
            )}
          </div>
        </header>

        {/* ── Floating audio player ── */}
        {audioUrl && (
          <div className="sticky top-4 z-50 content-surface p-4 shadow-2xl flex flex-col sm:flex-row items-center justify-between gap-3">
            <div className="text-xs sm:text-sm flex-1 space-y-0.5">
              <span className="font-bold uppercase tracking-wider text-[10px]">చదువుతున్నది:</span>
              <p className="font-semibold truncate">{playingTitle}</p>
            </div>
            <audio ref={audioRef} controls autoPlay src={audioUrl} className="h-9 w-full sm:w-auto" />
          </div>
        )}

        {/* ── Search ── */}
        <section className="content-surface p-5 shadow-md space-y-3">
          <form onSubmit={handleSearch} className="flex gap-2">
            <input
              type="text"
              placeholder="గ్రంథంలో వెతకండి (ఉదా: వేద, సూర్య, యాజ్ఞవల్క్య)..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="flex-1"
            />
            <button type="submit" disabled={searchLoading} className="font-bold shrink-0">
              {searchLoading ? "వెతుకుతోంది..." : "అన్వేషణ"}
            </button>
          </form>

          {searchResult && (
            <div className="mt-3 rounded-xl p-4 border border-[var(--border-color)] space-y-2">
              <h3 className="font-bold text-xs uppercase tracking-wider">అన్వేషణ ఫలితం:</h3>
              <p className="whitespace-pre-line text-sm leading-relaxed">{searchResult.answer}</p>
            </div>
          )}
        </section>

        {/* ── Book-shelf style page grid (NOT a long scroll) ── */}
        <section className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-4">
          {content.pages.map((page, idx) => {
            const isRead = progress.visited.includes(page.page);
            return (
              <button
                key={page.page}
                onClick={() => openReaderAt(idx)}
                className="content-surface p-4 text-left shadow-md hover:shadow-lg transition-shadow flex flex-col gap-2 h-36"
              >
                <div className="flex items-center justify-between">
                  <span className="font-bold text-sm">పేజీ {page.page}</span>
                  {isRead && <span className="text-xs">✓ చదివారు</span>}
                </div>
                <p className="text-xs leading-relaxed line-clamp-3 opacity-80">{firstPreviewLine(page.lines)}</p>
              </button>
            );
          })}
        </section>
      </div>

      {/* ── Reader overlay: one page "spread" at a time, book-flip feel ── */}
      {readerPage && (
        <div
          className="fixed inset-0 z-[60] flex items-center justify-center p-4"
          style={{ backgroundColor: "rgba(12, 12, 34, 0.55)" }}
          onClick={closeReader}
        >
          <div
            className="content-surface w-full max-w-2xl max-h-[85vh] overflow-y-auto p-6 sm:p-8 shadow-2xl rounded-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between border-b border-[var(--border-color)] pb-3 mb-4">
              <h2 className="text-base sm:text-lg font-bold">
                పేజీ {readerPage.page} / {totalPages}
              </h2>
              <div className="flex items-center gap-2">
                {/* The ONE speaker button for this entire page */}
                <button
                  onClick={() => handlePlayPage(readerPage)}
                  disabled={audioLoading}
                  className="text-xs px-3 py-1.5 font-bold"
                >
                  🔊 ఈ పేజీ వినండి
                </button>
                <button onClick={closeReader} aria-label="మూసివేయండి" className="px-2 py-1">
                  ✕
                </button>
              </div>
            </div>

            <div className="space-y-3">
              {readerPage.lines.map((line, idx) =>
                isVerseLine(line) ? (
                  <p key={idx} className="text-sm sm:text-base font-semibold leading-relaxed p-3 rounded-xl border border-[var(--border-color)]">
                    {line}
                  </p>
                ) : (
                  <p key={idx} className="text-base leading-relaxed whitespace-pre-line">
                    {line}
                  </p>
                )
              )}
            </div>

            <div className="flex items-center justify-between mt-6 pt-4 border-t border-[var(--border-color)]">
              <button onClick={() => goRelative(-1)} disabled={readerIndex === 0} className="px-4 py-2">
                ◀ మునుపటి పేజీ
              </button>
              <button
                onClick={() => goRelative(1)}
                disabled={readerIndex === content.pages.length - 1}
                className="px-4 py-2"
              >
                తదుపరి పేజీ ▶
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ── Help / usage guide overlay ── */}
      {helpOpen && (
        <div
          className="fixed inset-0 z-[70] flex items-center justify-center p-4"
          style={{ backgroundColor: "rgba(12, 12, 34, 0.55)" }}
          onClick={() => setHelpOpen(false)}
        >
          <div
            className="content-surface w-full max-w-lg max-h-[85vh] overflow-y-auto p-6 shadow-2xl rounded-2xl space-y-3"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between border-b border-[var(--border-color)] pb-3 mb-2">
              <h2 className="text-lg font-bold">🧭 ఎలా ఉపయోగించాలి?</h2>
              <button onClick={() => setHelpOpen(false)} className="px-2 py-1">
                ✕
              </button>
            </div>
            <ol className="list-decimal list-inside space-y-2 text-sm leading-relaxed">
              <li>పైన ఉన్న డ్రాప్‌డౌన్ నుండి మీరు చదవాలనుకున్న <strong>గ్రంథాన్ని ఎంచుకోండి</strong>.</li>
              <li>క్రింద ఉన్న <strong>పేజీల గ్రిడ్‌లో</strong> ఏదైనా పేజీపై నొక్కితే, ఆ పేజీ పూర్తిగా తెరుచుకుంటుంది.</li>
              <li>తెరిచిన పేజీలో పైన ఉన్న <strong>🔊 బటన్</strong> నొక్కితే ఆ పేజీ మొత్తం చదివి వినిపిస్తుంది.</li>
              <li><strong>◀ మునుపటి / తదుపరి ▶</strong> బటన్లతో పేజీలు మారుస్తూ పుస్తకంలా చదవచ్చు (కీబోర్డ్‌లో ఎడమ/కుడి బాణం గుర్తులు కూడా పనిచేస్తాయి).</li>
              <li>మీరు తెరిచిన ప్రతి పేజీ దానంతటదే <strong>"చదివారు"</strong>గా గుర్తించబడి, పైన ఉన్న పురోగతి బార్‌లో % కనిపిస్తుంది.</li>
              <li>మధ్యలో ఆపేసినా, తర్వాత వచ్చినప్పుడు <strong>"▶ కొనసాగించు"</strong> బటన్ నొక్కితే మీరు ఆఖరున చదివిన పేజీకి నేరుగా వెళ్ళొచ్చు.</li>
              <li>వాయిస్ డ్రాప్‌డౌన్ నుండి మీకు నచ్చిన <strong>స్వరాన్ని (మగ/స్త్రీ/Google/Svara)</strong> ఎంచుకోవచ్చు.</li>
              <li>పైన ఉన్న అన్వేషణ పెట్టెలో ఏదైనా పదం టైప్ చేసి <strong>"అన్వేషణ"</strong> నొక్కితే గ్రంథంలో ఆ పదం ఎక్కడ ఉందో చూపిస్తుంది.</li>
            </ol>
          </div>
        </div>
      )}
    </main>
  );
}