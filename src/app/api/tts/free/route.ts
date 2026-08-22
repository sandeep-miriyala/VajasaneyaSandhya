import { NextRequest, NextResponse } from "next/server";

const MAX_CHUNK_LEN = 180; // stay safely under Google's ~200 char limit
const GOOGLE_TTS_ENDPOINT = "https://translate.google.com/translate_tts";

function splitIntoChunks(text: string): string[] {
  const clean = text.replace(/\s+/g, " ").trim();
  if (!clean) return [];

  const sentences = clean.split(/(?<=[.!?।॥])\s+/);
  const chunks: string[] = [];
  let current = "";

  for (const sentence of sentences) {
    if ((current + " " + sentence).trim().length <= MAX_CHUNK_LEN) {
      current = (current + " " + sentence).trim();
    } else {
      if (current) chunks.push(current);

      // A single sentence longer than the limit — hard-split on spaces.
      if (sentence.length > MAX_CHUNK_LEN) {
        let remainder = sentence;
        while (remainder.length > MAX_CHUNK_LEN) {
          let cut = remainder.lastIndexOf(" ", MAX_CHUNK_LEN);
          if (cut <= 0) cut = MAX_CHUNK_LEN;
          chunks.push(remainder.slice(0, cut).trim());
          remainder = remainder.slice(cut).trim();
        }
        current = remainder;
      } else {
        current = sentence;
      }
    }
  }

  if (current) chunks.push(current);
  return chunks;
}

async function fetchChunkAudio(chunk: string): Promise<ArrayBuffer> {
  const url =
    `${GOOGLE_TTS_ENDPOINT}?ie=UTF-8&client=tw-ob&tl=te` +
    `&q=${encodeURIComponent(chunk)}`;

  const res = await fetch(url, {
    headers: {
      // Google's endpoint checks for a browser-like UA; without it, requests
      // are more likely to be rejected.
      "User-Agent":
        "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0 Safari/537.36",
      Referer: "https://translate.google.com/",
    },
  });

  if (!res.ok) {
    throw new Error(`Google TTS chunk failed: ${res.status}`);
  }

  return res.arrayBuffer();
}

export async function POST(req: NextRequest) {
  const body = await req.json().catch(() => null);
  const text: string | undefined = body?.text;

  if (!text || !text.trim()) {
    return NextResponse.json({ error: "వచనం లేదు." }, { status: 400 });
  }

  const chunks = splitIntoChunks(text).slice(0, 30); // hard safety cap

  if (!chunks.length) {
    return NextResponse.json({ error: "వచనం లేదు." }, { status: 400 });
  }

  try {
    const buffers = await Promise.all(
      chunks.map((c) => fetchChunkAudio(c))
    );

    // Naive MP3 concatenation — consecutive MP3 frames can be joined
    // directly and will play back correctly in virtually all browsers/
    // players, at the cost of an occasional near-inaudible click between
    // segments. Good enough for spoken-word content like this.
    const totalLength = buffers.reduce((sum, b) => sum + b.byteLength, 0);
    const combined = new Uint8Array(totalLength);
    let offset = 0;
    for (const buf of buffers) {
      combined.set(new Uint8Array(buf), offset);
      offset += buf.byteLength;
    }

    return new NextResponse(combined, {
      status: 200,
      headers: {
        "Content-Type": "audio/mpeg",
        "Cache-Control": "no-store",
      },
    });
  } catch (err) {
    console.error("Free TTS error:", err);
    return NextResponse.json(
      { error: "ధ్వనిని రూపొందించడంలో సమస్య వచ్చింది. కొద్దిసేపు తర్వాత మళ్ళీ ప్రయత్నించండి." },
      { status: 502 }
    );
  }
}