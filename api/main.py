import io
import json
from pathlib import Path
from typing import Optional, List

import edge_tts
from gtts import gTTS
from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import Response
from pydantic import BaseModel

# Data Loading Helper
DATA_FILE = Path(__file__).parent / "data.json"

def load_data():
    if not DATA_FILE.exists():
        return {}
    with open(DATA_FILE, "r", encoding="utf-8") as f:
        return json.load(f)

# Initialize FastAPI App
app = FastAPI(title="Vajasaneya Sandhya API")

# Configure CORS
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

# Request / Response Schemas
class TTSRequest(BaseModel):
    text: str
    voice_type: Optional[str] = "google"

class RAGQueryRequest(BaseModel):
    query: str

class RAGQueryResponse(BaseModel):
    answer: str
    sources: List[str]

# ------------------------------------------------------------------
# Core API Endpoints
# ------------------------------------------------------------------

@app.get("/api/content")
def get_content():
    data = load_data()
    if not data:
        raise HTTPException(status_code=404, detail="data.json file not found.")
    return data

@app.post("/api/tts")
async def generate_tts(req: TTSRequest):
    text = req.text.strip()
    if not text:
        raise HTTPException(status_code=400, detail="Text cannot be empty.")

    try:
        if req.voice_type == "google":
            tts = gTTS(text=text, lang="te", slow=False)
            audio_fp = io.BytesIO()
            tts.write_to_fp(audio_fp)
            audio_fp.seek(0)
            return Response(content=audio_fp.read(), media_type="audio/mpeg")

        voice_map = {
            "mohan": "te-IN-MohanNeural",
            "shruti": "te-IN-ShrutiNeural"
        }
        selected_voice = voice_map.get(req.voice_type, "te-IN-ShrutiNeural")

        communicate = edge_tts.Communicate(text, selected_voice)
        audio_bytes = b""
        async for chunk in communicate.stream():
            if chunk["type"] == "audio":
                audio_bytes += chunk["data"]

        return Response(content=audio_bytes, media_type="audio/mpeg")

    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

@app.post("/api/rag", response_model=RAGQueryResponse)
def rag_search(req: RAGQueryRequest):
    """
    NOTE (fix): the previous version searched page.get("sections", []),
    but the real data.json has no "sections" key at all — each page only
    has a "lines" array. That meant matched_sections was always empty and
    every search silently returned "సమాచారం లభించలేదు". This now searches
    the actual "lines" field and groups hits by page.
    """
    data = load_data()
    query = req.query.strip().lower()

    if not query:
        raise HTTPException(status_code=400, detail="Query string cannot be empty.")

    matched_blocks = []
    sources = []

    pages = data.get("pages", [])
    for page in pages:
        page_num = page.get("page")
        lines = page.get("lines", [])
        hits = [line for line in lines if query in line.lower()]
        if hits:
            matched_blocks.append(f"[పేజీ {page_num}]\n" + "\n".join(hits))
            sources.append(f"పేజీ {page_num}")

    answer = "\n\n".join(matched_blocks) if matched_blocks else "సమాచారం లభించలేదు."
    return RAGQueryResponse(answer=answer, sources=sources)