"""
Vajasaneya Sandhya backend — single-file version.

TO ADD A NEW BOOK:
  1. Drop its content JSON (same shape as your existing data.json: title,
     pdf_source, total_pages, pages[]) into api/books/<something>.json
  2. Add ONE line to BOOKS_REGISTRY below, pointing at that filename.
That's the only place book availability is controlled — the frontend's
book picker reads this list via GET /api/books.

RUNNING THE OFFLINE EMBEDDINGS BUILDER (per book, all at once):
    export OPENAI_API_KEY=sk-...
    python main.py build-embeddings
"""

import io
import json
import os
import sys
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

EMBEDDING_MODEL = "text-embedding-3-small"
TOP_K = 4
MIN_SIMILARITY = 0.20

CHUNK_SIZE = 3
CHUNK_OVERLAP = 1

# ------------------------------------------------------------------
# BOOK REGISTRY — the one place you edit to add/remove books.
# `id` is what the frontend sends back to /api/content?book=<id>, so
# keep it stable once published (don't rename an id after the fact).
# `category`/`author` are optional — shown in the frontend picker if set.
# ------------------------------------------------------------------
BOOKS_REGISTRY: List[dict] = [
    {"id": "kanva-history", "file": "kanva-history.json", "category": "చరిత్ర", "author": None},
     {"id": "geeta", "file": "kanva2.json", "category": "గీత", "author": "వేదవ్యాసుడు"},
    # {"id": "satakam", "file": "satakam.json", "category": "శతకం", "author": None},
]


def _registry_map() -> Dict[str, dict]:
    return {b["id"]: b for b in BOOKS_REGISTRY}


def _uses_registry() -> bool:
    return bool(BOOKS_REGISTRY) and BOOKS_DIR.exists()


# ------------------------------------------------------------------
# Multi-book content loading
# ------------------------------------------------------------------

def list_books() -> List[Dict]:
    """Returns [{id, title, pdf_source, total_pages, author, category}, ...]."""
    if _uses_registry():
        books = []
        for reg in BOOKS_REGISTRY:
            path = BOOKS_DIR / reg["file"]
            if not path.exists():
                continue
            try:
                data = json.loads(path.read_text(encoding="utf-8"))
            except Exception:
                continue
            books.append({
                "id": reg["id"],
                "title": data.get("title", reg["id"]),
                "pdf_source": data.get("pdf_source"),
                "total_pages": data.get("total_pages", len(data.get("pages", []))),
                "author": reg.get("author"),
                "category": reg.get("category"),
            })
        if books:
            return books

    # Fallback: no registry set up yet — serve the legacy single data.json.
    if LEGACY_DATA_FILE.exists():
        data = json.loads(LEGACY_DATA_FILE.read_text(encoding="utf-8"))
        return [{
            "id": DEFAULT_BOOK_ID,
            "title": data.get("title", DEFAULT_BOOK_ID),
            "pdf_source": data.get("pdf_source"),
            "total_pages": data.get("total_pages", len(data.get("pages", []))),
            "author": None,
            "category": None,
        }]

    return []


def load_book(book_id: Optional[str]) -> dict:
    """Loads one book's full content by id."""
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
# ------------------------------------------------------------------

def build_chunks(pages) -> List[dict]:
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
        BATCH = 96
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
# ONLINE: semantic search
# ------------------------------------------------------------------

@lru_cache(maxsize=1)
def load_all_embeddings() -> Optional[Dict[str, tuple]]:
    if not EMBEDDINGS_FILE.exists():
        return None
    raw = json.loads(EMBEDDINGS_FILE.read_text(encoding="utf-8"))
    result = {}
    for book_id, chunks in raw.get("books", {}).items():
        vectors = np.array([c["embedding"] for c in chunks], dtype=np.float32)
        norms = np.linalg.norm(vectors, axis=1, keepdims=True)
        norms[norms == 0] = 1e-8
        result[book_id] = (chunks, vectors / norms)
    return result


def cosine_top_k(query_vector, chunks, normalized_matrix, k=TOP_K):
    q = np.array(query_vector, dtype=np.float32)
    q = q / (np.linalg.norm(q) + 1e-8)
    similarities = normalized_matrix @ q
    top_indices = np.argsort(-similarities)[:k]
    return [(chunks[i], float(similarities[i])) for i in top_indices]


def keyword_fallback_search(query: str, data: dict) -> "RAGQueryResponse":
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
# TTS backends
# ------------------------------------------------------------------

async def tts_google(text: str) -> bytes:
    tts = gTTS(text=text, lang="te", slow=False)
    audio_fp = io.BytesIO()
    tts.write_to_fp(audio_fp)
    audio_fp.seek(0)
    return audio_fp.read()


async def tts_edge(text: str, voice: str) -> bytes:
    edge_voice = "te-IN-ShrutiNeural" if voice == "female" else "te-IN-MohanNeural"
    communicate = edge_tts.Communicate(text, edge_voice)
    audio_bytes = b""
    async for chunk in communicate.stream():
        if chunk["type"] == "audio":
            audio_bytes += chunk["data"]
    return audio_bytes


def tts_svara(text: str, voice: str) -> bytes:
    """See test_voices.py — run client.view_api() locally to confirm the
    real parameter names before trusting this in production."""
    from gradio_client import Client
    speaker = f"Telugu ({'Female' if voice == 'female' else 'Male'})"
    client = Client("kenpath/svara-tts")
    result = client.predict(text=text, voice=speaker, api_name="/predict")
    result_path = result[0] if isinstance(result, (list, tuple)) else result
    with open(result_path, "rb") as f:
        return f.read()


# ------------------------------------------------------------------
# FastAPI app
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
    source: Optional[str] = None
    voice: Optional[str] = None
    voice_type: Optional[str] = None  # legacy


class RAGQueryRequest(BaseModel):
    query: str
    book: Optional[str] = None


class RAGQueryResponse(BaseModel):
    answer: str
    sources: List[str]


class BookMeta(BaseModel):
    id: str
    title: str
    pdf_source: Optional[str] = None
    total_pages: Optional[int] = None
    author: Optional[str] = None
    category: Optional[str] = None


@app.get("/api/books", response_model=List[BookMeta])
def get_books():
    return list_books()


@app.get("/api/content")
def get_content(book: Optional[str] = None):
    return load_book(book)


@app.post("/api/tts")
async def generate_tts(req: TTSRequest):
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


if __name__ == "__main__":
    if len(sys.argv) > 1 and sys.argv[1] == "build-embeddings":
        run_build_embeddings()
    else:
        import uvicorn
        uvicorn.run(app, host="0.0.0.0", port=8000)