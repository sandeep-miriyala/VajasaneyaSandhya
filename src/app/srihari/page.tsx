"use client";

import { useState, useEffect, useRef, useCallback, useMemo } from "react";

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
  author?: string | null;
  category?: string | null;
}

type VoiceOption = "mohan" | "shruti" | "google" | "svara-male" | "svara-female";

const VOICE_LABELS: Record<VoiceOption, string> = {
  mohan: "🎙️ మగ స్వరం",
  shruti: "👩 స్త్రీ స్వరం",
  google: "🔊 Google TTS",
  "svara-male": "🤖 Svara మగ",
  "svara-female": "🤖 Svara స్త్రీ",
};

const VOICE_TO_API: Record<VoiceOption, { source: "edge" | "google" | "svara"; voice?: "male" | "female" }> = {
  mohan: { source: "edge", voice: "male" },
  shruti: { source: "edge", voice: "female" },
  google: { source: "google" },
  "svara-male": { source: "svara", voice: "male" },
  "svara-female": { source: "svara", voice: "female" },
};

type BookSortKey = "title-asc" | "title-desc" | "pages-asc" | "pages-desc";

const SORT_LABELS: Record<BookSortKey, string> = {
  "title-asc": "పేరు (A→Z)",
  "title-desc": "పేరు (Z→A)",
  "pages-asc": "పేజీలు (తక్కువ→ఎక్కువ)",
  "pages-desc": "పేజీలు (ఎక్కువ→తక్కువ)",
};

const isVerseLine = (line: string) => /\|\|?/.test(line);

function firstPreviewLine(lines: string[]): string {
  const line = lines.find((l) => l.trim().length > 0) ?? "";
  return line.length > 70 ? line.slice(0, 70) + "…" : line;
}

// ==========================================
// 2. API CONFIGURATION
//
// Backend contract (no legacy single-book fallback anymore):
//   GET  /api/books            -> BookMeta[]        (always required)
//   GET  /api/content?book=ID  -> ContentData        (book id is required)
//   POST /api/tts   { text, source, voice }
//   POST /api/rag   { query, book }
//
// `cache: "no-store"` on every call below is a deliberate defense against
// a PWA service worker (or any intermediate cache) serving a stale error
// response (e.g. an old 404/500) forever instead of re-checking the network.
// ==========================================
const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || "";

const api = {
  getBooks: async (): Promise<BookMeta[]> => {
    const res = await fetch(`${API_BASE_URL}/api/reader-books`, { cache: "no-store" });
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    const data = await res.json();
    return Array.isArray(data) ? data : data.books ?? [];
  },

  getContent: async (bookId: string): Promise<ContentData> => {
    const res = await fetch(`${API_BASE_URL}/api/content?book=${encodeURIComponent(bookId)}`, {
      method: "GET",
      headers: { "Content-Type": "application/json" },
      cache: "no-store",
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
      cache: "no-store",
    });
    if (!res.ok) {
      const err = await res.json().catch(() => ({}));
      throw new Error(err.detail ?? err.error ?? `TTS failed (HTTP ${res.status})`);
    }
    const blob = await res.blob();
    return URL.createObjectURL(blob);
  },

  searchRAG: async (query: string, bookId: string): Promise<RAGResponse> => {
    const res = await fetch(`${API_BASE_URL}/api/rag`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ query, book: bookId }),
      cache: "no-store",
    });
    if (!res.ok) throw new Error("Search query failed");
    return res.json();
  },
};

// ==========================================
// 3. READING PROGRESS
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
// 4. BOOK PICKER — searchable + sortable dropdown
// ==========================================
function BookPicker({
  books,
  selectedId,
  onSelect,
}: {
  books: BookMeta[];
  selectedId: string | null;
  onSelect: (id: string) => void;
}) {
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");
  const [sortKey, setSortKey] = useState<BookSortKey>("title-asc");
  const rootRef = useRef<HTMLDivElement | null>(null);

  const selected = books.find((b) => b.id === selectedId) ?? null;

  const visible = useMemo(() => {
    const q = query.trim().toLowerCase();
    let list = books.filter((b) => {
      if (!q) return true;
      return (
        b.title.toLowerCase().includes(q) ||
        (b.author ?? "").toLowerCase().includes(q) ||
        (b.category ?? "").toLowerCase().includes(q)
      );
    });

    list = [...list].sort((a, b) => {
      switch (sortKey) {
        case "title-asc":
          return a.title.localeCompare(b.title, "te");
        case "title-desc":
          return b.title.localeCompare(a.title, "te");
        case "pages-asc":
          return (a.total_pages ?? 0) - (b.total_pages ?? 0);
        case "pages-desc":
          return (b.total_pages ?? 0) - (a.total_pages ?? 0);
      }
    });

    return list;
  }, [books, query, sortKey]);

  useEffect(() => {
    if (!open) return;
    function handleClick(e: MouseEvent) {
      if (rootRef.current && !rootRef.current.contains(e.target as Node)) setOpen(false);
    }
    function handleKey(e: KeyboardEvent) {
      if (e.key === "Escape") setOpen(false);
    }
    document.addEventListener("mousedown", handleClick);
    document.addEventListener("keydown", handleKey);
    return () => {
      document.removeEventListener("mousedown", handleClick);
      document.removeEventListener("keydown", handleKey);
    };
  }, [open]);

  if (books.length <= 1) return null;

  return (
    <div ref={rootRef} className="relative">
      <button
        onClick={() => setOpen((v) => !v)}
        className="max-w-xs flex items-center gap-2 text-left px-3 py-1.5"
        aria-haspopup="listbox"
        aria-expanded={open}
      >
        <span className="truncate">📚 {selected?.title ?? "గ్రంథం ఎంచుకోండి"}</span>
        <span className="text-xs opacity-70">▾</span>
      </button>

      {open && (
        <div className="content-surface absolute z-40 mt-2 w-80 max-w-[90vw] p-3 shadow-2xl rounded-xl space-y-2" role="listbox">
          <input
            autoFocus
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="గ్రంథం పేరు వెతకండి..."
            className="w-full"
          />

          <div className="flex items-center gap-2 text-xs">
            <span className="font-bold shrink-0">క్రమం:</span>
            <select value={sortKey} onChange={(e) => setSortKey(e.target.value as BookSortKey)} className="!py-1 !text-xs">
              {(Object.keys(SORT_LABELS) as BookSortKey[]).map((k) => (
                <option key={k} value={k}>
                  {SORT_LABELS[k]}
                </option>
              ))}
            </select>
          </div>

          <div className="max-h-60 overflow-y-auto space-y-1 pt-1 border-t border-[var(--border-color)]">
            {visible.length === 0 && <p className="text-xs text-center py-3 opacity-70">ఏ గ్రంథం దొరకలేదు.</p>}
            {visible.map((b) => (
              <button
                key={b.id}
                onClick={() => {
                  onSelect(b.id);
                  setOpen(false);
                  setQuery("");
                }}
                className={`w-full text-left px-2 py-1.5 rounded-lg text-sm flex items-center justify-between gap-2 ${
                  b.id === selectedId ? "font-bold" : ""
                }`}
                style={b.id === selectedId ? { backgroundColor: "var(--nav-active-bg)", color: "var(--nav-active-fg)" } : undefined}
                role="option"
                aria-selected={b.id === selectedId}
              >
                <span className="truncate">{b.title}</span>
                {b.total_pages != null && <span className="text-xs opacity-70 shrink-0">{b.total_pages}p</span>}
              </button>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

// ==========================================
// 5. PAGE COMPONENT
// ==========================================
export default function SrihariContentPage() {
  const [books, setBooks] = useState<BookMeta[]>([]);
  const [selectedBookId, setSelectedBookId] = useState<string | null>(null);

  const [content, setContent] = useState<ContentData | null>(null);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);

  const [progress, setProgress] = useState<ReadingProgress>({ visited: [], lastPage: null });
  const [readerIndex, setReaderIndex] = useState<number | null>(null);

  const [selectedVoice, setSelectedVoice] = useState<VoiceOption>("mohan");
  const [audioUrl, setAudioUrl] = useState<string | null>(null);
  const [playingTitle, setPlayingTitle] = useState<string | null>(null);
  const [audioLoading, setAudioLoading] = useState<boolean>(false);
  const [audioError, setAudioError] = useState<string | null>(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [isPaused, setIsPaused] = useState(false);
  const audioRef = useRef<HTMLAudioElement | null>(null);

  const [searchQuery, setSearchQuery] = useState<string>("");
  const [searchResult, setSearchResult] = useState<RAGResponse | null>(null);
  const [searchLoading, setSearchLoading] = useState<boolean>(false);

  const [helpOpen, setHelpOpen] = useState(false);

  const [pdfExporting, setPdfExporting] = useState(false);
  const [pdfProgress, setPdfProgress] = useState<{ current: number; total: number } | null>(null);
  const [pdfRenderPage, setPdfRenderPage] = useState<PageData | null>(null);
  const pdfRenderRef = useRef<HTMLDivElement | null>(null);

  /* 📚 Load the book list. No legacy fallback anymore — if this fails or
     comes back empty, that's a real error to show, not something to
     silently paper over with a "default" book id that no longer exists
     on the backend. */
  useEffect(() => {
    let cancelled = false;

    api
      .getBooks()
      .then((list) => {
        if (cancelled) return;
        if (list.length === 0) {
          setError("గ్రంథాలు ఏవీ నమోదు కాలేదు. (BOOKS_REGISTRY ఖాళీగా ఉంది.)");
          setLoading(false);
          return;
        }
        setBooks(list);
        const savedId = typeof window !== "undefined" ? localStorage.getItem("vsv-last-book") : null;
        const initial = savedId && list.some((b) => b.id === savedId) ? savedId : list[0].id;
        setSelectedBookId(initial);
      })
      .catch((err) => {
        if (cancelled) return;
        console.error("Books list error:", err);
        setError("గ్రంథాల జాబితా లోడ్ కాలేదు. బ్యాకెండ్‌తో కనెక్షన్ లేదు.");
        setLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, []);

  /* 📥 Load content whenever the selected book changes */
  useEffect(() => {
    if (!selectedBookId) return;
    let cancelled = false;

    setLoading(true);
    setError(null);
    setReaderIndex(null);

    api
      .getContent(selectedBookId)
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
  }, [selectedBookId]);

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

  useEffect(() => {
    if (audioUrl && audioRef.current) {
      audioRef.current.play().catch(() => {});
    }
  }, [audioUrl]);

  const handlePlayAudio = async (title: string, textToRead: string) => {
    try {
      setAudioLoading(true);
      setAudioError(null);
      setPlayingTitle(title);
      const url = await api.getTTSAudio(textToRead, selectedVoice);
      setAudioUrl(url);
    } catch (err) {
      console.error("TTS Error:", err);
      setAudioError(err instanceof Error ? err.message : "ఆడియో సృష్టించడంలో లోపం.");
    } finally {
      setAudioLoading(false);
    }
  };

  const handlePlayEntireDocument = () => {
    if (!content) return;
    const fullText = `${content.title || ""}. ${content.pages.flatMap((p) => p.lines).join(". ")}`;
    handlePlayAudio("సంపూర్ణ గ్రంథం", fullText);
  };

  const handlePlayPage = (page: PageData) => {
    handlePlayAudio(`పేజీ ${page.page}`, page.lines.join(". "));
  };

  const handleTogglePlayPause = () => {
    if (!audioRef.current) return;
    if (isPlaying) audioRef.current.pause();
    else audioRef.current.play().catch(() => {});
  };

  const handleStop = () => {
    if (!audioRef.current) return;
    audioRef.current.pause();
    audioRef.current.currentTime = 0;
    setIsPlaying(false);
    setIsPaused(false);
  };

  const handleSearch = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!searchQuery.trim() || !selectedBookId) return;
    try {
      setSearchLoading(true);
      const data = await api.searchRAG(searchQuery, selectedBookId);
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

  const renderPageOffscreen = (page: PageData) =>
    new Promise<HTMLElement | null>((resolve) => {
      setPdfRenderPage(page);
      requestAnimationFrame(() => {
        requestAnimationFrame(() => resolve(pdfRenderRef.current));
      });
    });

  const handleDownloadPdf = async () => {
    if (!content) return;
    setPdfExporting(true);
    setPdfProgress({ current: 0, total: content.pages.length });

    try {
      if (typeof document !== "undefined" && "fonts" in document) {
        await document.fonts.ready;
      }

      const { default: jsPDF } = await import("jspdf");
      const { default: html2canvas } = await import("html2canvas");
      const pdf = new jsPDF({ unit: "px", format: "a4" });

      for (let i = 0; i < content.pages.length; i++) {
        const page = content.pages[i];
        const el = await renderPageOffscreen(page);
        if (!el) continue;

        const canvas = await html2canvas(el, { backgroundColor: "#ffffff", scale: 2 });
        const imgData = canvas.toDataURL("image/png");
        const pageWidth = pdf.internal.pageSize.getWidth();
        const pageHeight = (canvas.height * pageWidth) / canvas.width;

        if (i > 0) pdf.addPage();
        pdf.addImage(imgData, "PNG", 0, 0, pageWidth, pageHeight);
        setPdfProgress({ current: i + 1, total: content.pages.length });
      }

      pdf.save(`${content.title || "grantham"}.pdf`);
    } catch (err) {
      console.error("PDF export failed:", err);
      alert("PDF తయారీలో సమస్య వచ్చింది.");
    } finally {
      setPdfExporting(false);
      setPdfRenderPage(null);
      setPdfProgress(null);
    }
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
        <header className="content-surface p-6 sm:p-8 shadow-xl space-y-5">
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
            <BookPicker books={books} selectedId={selectedBookId} onSelect={setSelectedBookId} />

            <div className="flex items-center gap-2">
              <button onClick={handleDownloadPdf} disabled={pdfExporting} className="text-xs px-3 py-1.5 font-bold">
                {pdfExporting
                  ? `📄 తయారవుతోంది... ${pdfProgress?.current ?? 0}/${pdfProgress?.total ?? 0}`
                  : "📄 PDF డౌన్‌లోడ్"}
              </button>
              <button onClick={() => setHelpOpen(true)} className="text-xs px-3 py-1.5">
                🧭 సహాయం
              </button>
            </div>
          </div>

          <h1 className="text-2xl font-black sm:text-4xl leading-snug text-center">{content.title}</h1>

          <div className="pt-1 flex flex-wrap items-center justify-center gap-3 text-sm">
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

          <div className="pt-1 space-y-1.5">
            <div className="flex items-center justify-between text-xs">
              <span>
                పురోగతి: {readCount}/{totalPages} పేజీలు ({percentRead}%)
              </span>
              <span>{remaining > 0 ? `${remaining} పేజీలు మిగిలి ఉన్నాయి` : "✓ పూర్తయింది!"}</span>
            </div>
            <div className="h-2 rounded-full overflow-hidden bg-[var(--border-subtle)]">
              <div className="h-full rounded-full bg-[var(--focus-ring)] transition-all" style={{ width: `${percentRead}%` }} />
            </div>
            {progress.lastPage != null && (
              <button onClick={handleContinueReading} className="text-xs mt-1 px-3 py-1">
                ▶ కొనసాగించు (పేజీ {progress.lastPage})
              </button>
            )}
          </div>
        </header>

        {audioUrl && (
          <div className="sticky top-4 z-50 content-surface p-4 shadow-2xl space-y-2">
            <div className="flex items-center justify-between gap-3">
              <div className="text-xs sm:text-sm flex-1 space-y-0.5 min-w-0">
                <span className="font-bold uppercase tracking-wider text-[10px]">చదువుతున్నది:</span>
                <p className="font-semibold truncate">{playingTitle}</p>
              </div>
              <div className="flex items-center gap-2 shrink-0">
                <button onClick={handleTogglePlayPause} className="px-3 py-1.5 font-bold text-sm" aria-label={isPlaying ? "పాజ్" : "ప్లే"}>
                  {isPlaying ? "⏸ పాజ్" : "▶️ ప్లే"}
                </button>
                <button onClick={handleStop} disabled={!isPlaying && !isPaused} className="px-3 py-1.5 font-bold text-sm" aria-label="ఆపు">
                  ⏹ ఆపు
                </button>
              </div>
            </div>
            <audio
              ref={audioRef}
              src={audioUrl}
              onPlay={() => {
                setIsPlaying(true);
                setIsPaused(false);
              }}
              onPause={() => {
                setIsPlaying(false);
                setIsPaused(true);
              }}
              onEnded={() => {
                setIsPlaying(false);
                setIsPaused(false);
              }}
              className="hidden"
            />
          </div>
        )}

        {audioError && (
          <div className="content-surface p-4 border border-[var(--error)] text-sm">
            <strong className="text-[var(--error)]">ఆడియో లోపం:</strong> {audioError}
          </div>
        )}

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
                <button onClick={() => handlePlayPage(readerPage)} disabled={audioLoading} className="text-xs px-3 py-1.5 font-bold">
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
              <button onClick={() => goRelative(1)} disabled={readerIndex === content.pages.length - 1} className="px-4 py-2">
                తదుపరి పేజీ ▶
              </button>
            </div>
          </div>
        </div>
      )}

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
              <li>పైన ఉన్న <strong>📚 గ్రంథం</strong> బటన్ నొక్కితే వెతుకు పెట్టె + క్రమం ఎంపికతో గ్రంథాల జాబితా తెరుచుకుంటుంది.</li>
              <li>క్రింద ఉన్న పేజీల గ్రిడ్‌లో ఏదైనా పేజీపై నొక్కితే, ఆ పేజీ పూర్తిగా తెరుచుకుంటుంది.</li>
              <li>తెరిచిన పేజీలో 🔊 బటన్ నొక్కితే ఆ పేజీ మొత్తం చదివి వినిపిస్తుంది; ▶️/⏸/⏹ తో నియంత్రించవచ్చు.</li>
              <li>"📄 PDF డౌన్‌లోడ్" నొక్కితే మీరు ఎంచుకున్న ఫాంట్‌లోనే మొత్తం గ్రంథం PDF అవుతుంది.</li>
            </ol>
          </div>
        </div>
      )}

      <div
        aria-hidden
        style={{ position: "fixed", top: 0, left: 0, width: 680, opacity: 0, pointerEvents: "none", zIndex: -1, overflow: "visible" }}
      >
        {pdfRenderPage && (
          <div ref={pdfRenderRef} className="content-surface" style={{ width: 680, padding: 32 }}>
            <h2 style={{ fontWeight: 700, marginBottom: 16, fontSize: "1.2rem" }}>పేజీ {pdfRenderPage.page}</h2>
            {pdfRenderPage.lines.map((line, idx) =>
              isVerseLine(line) ? (
                <p key={idx} style={{ fontWeight: 600, marginBottom: 12, padding: 12, border: "1px solid #ccc", borderRadius: 8 }}>
                  {line}
                </p>
              ) : (
                <p key={idx} style={{ marginBottom: 12, lineHeight: 1.7 }}>
                  {line}
                </p>
              )
            )}
          </div>
        )}
      </div>
    </main>
  );
}