"""
Vajasaneya Sandhya backend — single-file version.

WHAT THIS FILE DOES, IN PLAIN TERMS:
  - Serves your book content as JSON (/api/content)
  - Lists which books are available, for the frontend's book picker (/api/books)
  - Generates spoken audio from Telugu text, in several voices (/api/tts)
  - Answers "search inside the book" questions using AI semantic search (/api/rag)

TO ADD A NEW BOOK:
  1. Drop its content JSON (same shape as existing books: title, pdf_source,
     total_pages, pages[]) into api/books/<something>.json
  2. Add ONE line to BOOKS_REGISTRY below, pointing at that filename.
That's the only place book availability is controlled.

RUNNING THE OFFLINE EMBEDDINGS BUILDER (per book, all at once):
    export OPENAI_API_KEY=sk-...
    python main.py build-embeddings
"""

import io
import json
import os
import sys
import traceback
from functools import lru_cache
from pathlib import Path
from typing import Optional, List, Dict

import edge_tts
import numpy as np
from gtts import gTTS
from openai import OpenAI
from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import Response
from pydantic import BaseModel

# ------------------------------------------------------------------
# Paths & shared config
# ------------------------------------------------------------------
BASE_DIR = Path(__file__).parent
BOOKS_DIR = BASE_DIR / "books"
LEGACY_DATA_FILE = BASE_DIR / "data.json"
EMBEDDINGS_FILE = BASE_DIR / "embeddings.json"

DEFAULT_BOOK_ID = "default"

EMBEDDING_MODEL = "text-embedding-3-small"  # used for both building + searching
TOP_K = 4                                    # how many matching chunks to return
MIN_SIMILARITY = 0.20                        # below this score, treat as "no match"

CHUNK_SIZE = 3       # lines grouped together per searchable chunk
CHUNK_OVERLAP = 1    # lines shared between consecutive chunks (keeps context)

# ------------------------------------------------------------------
# BOOK REGISTRY — the ONE place you edit to add or remove a book.
# `id` is what the frontend sends back as ?book=<id>, so once a book is
# published, don't rename its id (bookmarks / saved progress use it).
# `category` / `author` are optional — shown in the frontend's book picker
# if present, safely ignored if not.
# ------------------------------------------------------------------
BOOKS_REGISTRY: List[dict] = [
    {"id": "kanva-history", "file": "kanva-history.json", "category": "చరిత్ర", "author": None},
    {"id": "geeta", "file": "kanva2.json", "category": "గీత", "author": "వేదవ్యాసుడు"},
    # {"id": "satakam", "file": "satakam.json", "category": "శతకం", "author": None},
]


def _registry_map() -> Dict[str, dict]:
    """Turns BOOKS_REGISTRY (a list) into a dict keyed by id, for fast lookup."""
    return {b["id"]: b for b in BOOKS_REGISTRY}


def _uses_registry() -> bool:
    """True once you've set up at least one entry AND the books/ folder exists."""
    return bool(BOOKS_REGISTRY) and BOOKS_DIR.exists()


def _safe_int(value, fallback: int) -> int:
    """
    Converts a value to int if at all possible; otherwise returns a safe
    fallback instead of raising. This exists specifically so one book's
    malformed/missing `total_pages` field can never crash the whole
    /api/books listing for every other book.
    """
    try:
        return int(value)
    except (TypeError, ValueError):
        return fallback


# ------------------------------------------------------------------
# Multi-book content loading
# ------------------------------------------------------------------

def list_books() -> List[Dict]:
    """
    Returns a short summary of every available book:
        [{id, title, pdf_source, total_pages, author, category}, ...]

    This is what the frontend's book-picker dropdown displays — it does
    NOT include the actual page content (that's load_book()'s job), so
    this stays fast even if you have many books.

    Deliberately defensive: a broken/missing file for ONE book must never
    take down the listing for every OTHER book, so each book is loaded
    inside its own try/except and simply skipped if something's wrong
    with it (rather than 500-ing the whole endpoint).
    """
    if _uses_registry():
        books = []
        for reg in BOOKS_REGISTRY:
            path = BOOKS_DIR / reg["file"]
            if not path.exists():
                continue
            try:
                data = json.loads(path.read_text(encoding="utf-8"))
            except Exception:
                # Malformed JSON for this one book — skip it, don't crash.
                continue

            pages = data.get("pages", [])
            books.append({
                "id": reg["id"],
                "title": data.get("title") or reg["id"],
                "pdf_source": data.get("pdf_source"),
                # _safe_int guards against total_pages being a string,
                # missing, or otherwise not a clean integer in the JSON —
                # this is the most likely cause of a strict-response-model
                # validation crash if one book's file is inconsistent.
                "total_pages": _safe_int(data.get("total_pages"), len(pages)),
                "author": reg.get("author"),
                "category": reg.get("category"),
            })
        if books:
            return books

    # Fallback: registry not set up yet, or every registry entry failed —
    # serve the original single data.json so the app still works.
    if LEGACY_DATA_FILE.exists():
        try:
            data = json.loads(LEGACY_DATA_FILE.read_text(encoding="utf-8"))
            pages = data.get("pages", [])
            return [{
                "id": DEFAULT_BOOK_ID,
                "title": data.get("title") or DEFAULT_BOOK_ID,
                "pdf_source": data.get("pdf_source"),
                "total_pages": _safe_int(data.get("total_pages"), len(pages)),
                "author": None,
                "category": None,
            }]
        except Exception:
            return []

    return []


def load_book(book_id: Optional[str]) -> dict:
    """
    Loads ONE book's full content (title + all pages) by its id.
    This is the heavier call — used when the reader actually opens a book,
    not for the lightweight book-picker list above.
    """
    reg_map = _registry_map()

    if book_id and book_id in reg_map:
        path = BOOKS_DIR / reg_map[book_id]["file"]
        if not path.exists():
            raise HTTPException(status_code=404, detail=f"Book file for '{book_id}' not found on disk.")
        return json.loads(path.read_text(encoding="utf-8"))

    if not book_id or book_id == DEFAULT_BOOK_ID:
        if LEGACY_DATA_FILE.exists():
            return json.loads(LEGACY_DATA_FILE.read_text(encoding="utf-8"))

    raise HTTPException(status_code=404, detail=f"Book '{book_id}' not found.")


# ------------------------------------------------------------------
# OFFLINE: build chunks + embeddings, PER BOOK
# (run via: python main.py build-embeddings)
# ------------------------------------------------------------------

def build_chunks(pages) -> List[dict]:
    """
    Splits a book's pages into small overlapping groups of lines
    ("chunks"), which is the unit that gets semantically searched later.
    A single line is often too short to carry meaning on its own; a whole
    page is often too long — a few lines together is the sweet spot.
    """
    chunks = []
    for page in pages:
        page_num = page.get("page")
        lines = page.get("lines", [])
        step = max(CHUNK_SIZE - CHUNK_OVERLAP, 1)
        for start in range(0, len(lines), step):
            window = lines[start:start + CHUNK_SIZE]
            if not window:
                continue
            chunks.append({
                "page": page_num,
                "line_start": start + 1,
                "line_end": start + len(window),
                "text": " ".join(window),
            })
            if start + CHUNK_SIZE >= len(lines):
                break
    return chunks


def run_build_embeddings():
    """
    One-time (well, "whenever content changes") offline job:
    turns every book's text into AI embedding vectors and saves them to
    embeddings.json. This is NOT run automatically on every request —
    doing that would be slow and expensive. The live /api/rag endpoint
    only ever reads this pre-built file plus embeds the user's short query.
    """
    api_key = os.environ.get("OPENAI_API_KEY")
    if not api_key:
        raise SystemExit("Set OPENAI_API_KEY before running build-embeddings.")

    client = OpenAI(api_key=api_key)
    books = list_books()
    if not books:
        raise SystemExit("No books found. Check BOOKS_REGISTRY and api/books/*.json.")

    all_books_output = {}
    for book_meta in books:
        book_id = book_meta["id"]
        data = load_book(book_id)
        chunks = build_chunks(data.get("pages", []))
        print(f"[{book_id}] built {len(chunks)} chunks. Requesting embeddings...")

        texts = [c["text"] for c in chunks]
        BATCH = 96  # stay well under the embeddings API's per-request limit
        embeddings = []
        for i in range(0, len(texts), BATCH):
            batch = texts[i:i + BATCH]
            resp = client.embeddings.create(model=EMBEDDING_MODEL, input=batch)
            embeddings.extend([d.embedding for d in resp.data])
            print(f"  [{book_id}] embedded {min(i + BATCH, len(texts))}/{len(texts)}")

        for chunk, embedding in zip(chunks, embeddings):
            chunk["embedding"] = embedding
        all_books_output[book_id] = chunks

    EMBEDDINGS_FILE.write_text(
        json.dumps({"model": EMBEDDING_MODEL, "books": all_books_output}, ensure_ascii=False),
        encoding="utf-8",
    )
    print(f"Wrote {EMBEDDINGS_FILE} ({EMBEDDINGS_FILE.stat().st_size / 1024:.1f} KB)")


# ------------------------------------------------------------------
# ONLINE: semantic search (used by /api/rag)
# ------------------------------------------------------------------

@lru_cache(maxsize=1)
def load_all_embeddings() -> Optional[Dict[str, tuple]]:
    """
    Loads the pre-built embeddings.json once per warm server instance and
    keeps it in memory (that's what @lru_cache does here) — so repeated
    searches don't re-read and re-parse the file every single time.
    Returns None if the file doesn't exist yet, so callers can fall back
    to plain keyword search instead of crashing.
    """
    if not EMBEDDINGS_FILE.exists():
        return None
    raw = json.loads(EMBEDDINGS_FILE.read_text(encoding="utf-8"))
    result = {}
    for book_id, chunks in raw.get("books", {}).items():
        vectors = np.array([c["embedding"] for c in chunks], dtype=np.float32)
        norms = np.linalg.norm(vectors, axis=1, keepdims=True)
        norms[norms == 0] = 1e-8  # avoid divide-by-zero on an all-zero vector
        result[book_id] = (chunks, vectors / norms)
    return result


def cosine_top_k(query_vector, chunks, normalized_matrix, k=TOP_K):
    """
    The actual "how similar is this to what the user asked" math.
    Cosine similarity: 1.0 = identical meaning, 0 = unrelated,
    negative = opposite. Returns the k most similar chunks, best first.
    """
    q = np.array(query_vector, dtype=np.float32)
    q = q / (np.linalg.norm(q) + 1e-8)
    similarities = normalized_matrix @ q
    top_indices = np.argsort(-similarities)[:k]
    return [(chunks[i], float(similarities[i])) for i in top_indices]


def keyword_fallback_search(query: str, data: dict) -> "RAGQueryResponse":
    """
    Plain substring search — used only when AI search isn't available yet
    (no OPENAI_API_KEY set, or embeddings.json hasn't been generated for
    this book). Keeps search working, just without semantic ranking.
    """
    query_lower = query.lower()
    matched_blocks, sources = [], []
    for page in data.get("pages", []):
        page_num = page.get("page")
        hits = [line for line in page.get("lines", []) if query_lower in line.lower()]
        if hits:
            matched_blocks.append(f"[పేజీ {page_num}]\n" + "\n".join(hits))
            sources.append(f"పేజీ {page_num}")
    answer = "\n\n".join(matched_blocks) if matched_blocks else "సమాచారం లభించలేదు."
    return RAGQueryResponse(answer=answer, sources=sources)


# ------------------------------------------------------------------
# TTS backends — three different ways to turn text into spoken audio
# ------------------------------------------------------------------

async def tts_google(text: str) -> bytes:
    """Google Translate's free TTS voice. Simple, reliable, one voice only."""
    tts = gTTS(text=text, lang="te", slow=False)
    audio_fp = io.BytesIO()
    tts.write_to_fp(audio_fp)
    audio_fp.seek(0)
    return audio_fp.read()


async def tts_edge(text: str, voice: str) -> bytes:
    """Microsoft Edge's neural voices — natural-sounding male/female Telugu."""
    edge_voice = "te-IN-ShrutiNeural" if voice == "female" else "te-IN-MohanNeural"
    communicate = edge_tts.Communicate(text, edge_voice)
    audio_bytes = b""
    async for chunk in communicate.stream():
        if chunk["type"] == "audio":
            audio_bytes += chunk["data"]
    return audio_bytes


def tts_svara(text: str, voice: str) -> bytes:
    """
    Calls the free kenpath/svara-tts Hugging Face Space for an Indic-tuned
    voice. UNVERIFIED SIGNATURE — before trusting this in production, run
    locally: Client("kenpath/svara-tts").view_api() and confirm the real
    parameter names / api_name match what's used below. See test_voices.py.
    """
    from gradio_client import Client
    speaker = f"Telugu ({'Female' if voice == 'female' else 'Male'})"
    client = Client("kenpath/svara-tts")
    result = client.predict(text=text, voice=speaker, api_name="/predict")
    result_path = result[0] if isinstance(result, (list, tuple)) else result
    with open(result_path, "rb") as f:
        return f.read()


# ------------------------------------------------------------------
# FastAPI app + CORS setup
# ------------------------------------------------------------------
app = FastAPI(title="Vajasaneya Sandhya API")

origins = [
    "http://localhost:3000",
    "http://127.0.0.1:3000",
    "http://192.168.1.6:3000",
    "https://vajasaneyasandhya.vercel.app",
]

app.add_middleware(
    CORSMiddleware,
    allow_origins=origins,
    allow_origin_regex=r"http://(localhost|127\.0\.0\.1|192\.168\.\d+\.\d+):3000",
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


class TTSRequest(BaseModel):
    text: str
    source: Optional[str] = None       # "google" | "edge" | "svara"
    voice: Optional[str] = None        # "male" | "female"
    voice_type: Optional[str] = None   # legacy shape: "google" | "mohan" | "shruti"


class RAGQueryRequest(BaseModel):
    query: str
    book: Optional[str] = None  # which book to search; omitted = first/default book


class RAGQueryResponse(BaseModel):
    answer: str
    sources: List[str]


class BookMeta(BaseModel):
    """Shape of one entry in the /api/books list. All non-id/title fields
    are optional on purpose — a book missing 'author', for example, must
    never break the whole listing."""
    id: str
    title: str
    pdf_source: Optional[str] = None
    total_pages: Optional[int] = None
    author: Optional[str] = None
    category: Optional[str] = None


@app.get("/api/books")
def get_books():
    """
    Lists every available book for the frontend's book picker.

    NOTE: deliberately has NO response_model here (unlike a stricter
    version you might see elsewhere). FastAPI's response_model performs
    strict validation AFTER your function returns — if even one book's
    JSON has a slightly-off field (e.g. total_pages as a string), that
    validation step throws and the WHOLE endpoint 500s, even though your
    own code ran perfectly. list_books() already sanitizes every field
    defensively (see _safe_int), so we trust its output directly instead
    of re-validating it strictly here.
    """
    try:
        return list_books()
    except Exception as e:
        # Belt-and-suspenders: even a full crash here returns useful JSON
        # instead of a bare 500, so it's diagnosable straight from the URL.
        return {"error": str(e), "traceback": traceback.format_exc()}


@app.get("/api/content")
def get_content(book: Optional[str] = None):
    """Returns one book's full content (title + all pages) for the reader."""
    return load_book(book)


@app.post("/api/tts")
async def generate_tts(req: TTSRequest):
    """
    Converts text to spoken audio. Accepts either the new {source, voice}
    shape or the old {voice_type} shape (kept for backward compatibility
    with any older frontend code still calling this endpoint the old way).
    """
    text = req.text.strip()
    if not text:
        raise HTTPException(status_code=400, detail="Text cannot be empty.")

    if req.source:
        source = req.source
        voice = req.voice or "male"
    else:
        legacy = req.voice_type or "google"
        if legacy == "google":
            source, voice = "google", None
        elif legacy == "shruti":
            source, voice = "edge", "female"
        else:
            source, voice = "edge", "male"

    try:
        if source == "google":
            audio_bytes = await tts_google(text)
        elif source == "svara":
            audio_bytes = tts_svara(text, voice or "male")
        else:
            audio_bytes = await tts_edge(text, voice or "male")
        return Response(content=audio_bytes, media_type="audio/mpeg")
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


@app.post("/api/rag", response_model=RAGQueryResponse)
def rag_search(req: RAGQueryRequest):
    """
    Answers "search inside this book" queries using AI semantic search
    (finds passages with similar MEANING, not just matching words) when
    available, falling back to plain keyword search otherwise.
    """
    query = req.query.strip()
    if not query:
        raise HTTPException(status_code=400, detail="Query string cannot be empty.")

    book_id = req.book
    if not book_id:
        books = list_books()
        if not books:
            raise HTTPException(status_code=404, detail="No books available.")
        book_id = books[0]["id"]

    data = load_book(book_id)
    api_key = os.environ.get("OPENAI_API_KEY")
    all_embeddings = load_all_embeddings()
    book_embeddings = all_embeddings.get(book_id) if all_embeddings else None

    if not api_key or book_embeddings is None:
        return keyword_fallback_search(query, data)

    try:
        client = OpenAI(api_key=api_key)
        query_embedding = client.embeddings.create(model=EMBEDDING_MODEL, input=[query]).data[0].embedding
    except Exception:
        # If the embeddings API has a hiccup, degrade to keyword search
        # instead of failing the whole request.
        return keyword_fallback_search(query, data)

    chunks, normalized_matrix = book_embeddings
    top = cosine_top_k(query_embedding, chunks, normalized_matrix, k=TOP_K)
    relevant = [(c, score) for c, score in top if score >= MIN_SIMILARITY]

    if not relevant:
        return RAGQueryResponse(answer="సమాచారం లభించలేదు.", sources=[])

    matched_blocks, sources = [], []
    for chunk, score in relevant:
        label = f"పేజీ {chunk['page']} (పంక్తులు {chunk['line_start']}-{chunk['line_end']})"
        matched_blocks.append(f"[{label}]\n{chunk['text']}")
        sources.append(label)

    return RAGQueryResponse(answer="\n\n".join(matched_blocks), sources=sources)


# ------------------------------------------------------------------
# Entry point:
#   `python main.py`                 -> runs a local dev server
#   `python main.py build-embeddings` -> runs the offline embeddings builder
# ------------------------------------------------------------------
if __name__ == "__main__":
    if len(sys.argv) > 1 and sys.argv[1] == "build-embeddings":
        run_build_embeddings()
    else:
        import uvicorn
        uvicorn.run(app, host="0.0.0.0", port=8000)