import { NextResponse } from "next/server";

const MAX_CHUNK_LENGTH = 180;

function splitText(text: string): string[] {
  const words = text.trim().split(/\s+/);
  const chunks: string[] = [];
  let current = "";

  for (const word of words) {
    const candidate = current ? `${current} ${word}` : word;
    if (candidate.length > MAX_CHUNK_LENGTH && current) {
      chunks.push(current);
      current = word;
    } else {
      current = candidate;
    }
  }

  if (current) chunks.push(current);
  return chunks;
}

async function getText(request: Request): Promise<{ text: string; lang: string }> {
  if (request.method === "GET") {
    const url = new URL(request.url);
    return {
      text: url.searchParams.get("text") ?? "",
      lang: url.searchParams.get("lang") ?? "te",
    };
  }

  const body = await request.json().catch(() => ({}));
  return {
    text: typeof body.text === "string" ? body.text : "",
    lang: typeof body.lang === "string" ? body.lang : "te",
  };
}

async function handleTts(request: Request) {
  try {
    const { text, lang } = await getText(request);
    if (!text.trim()) {
      return NextResponse.json({ error: "Text is required" }, { status: 400 });
    }

    const chunks = splitText(text);
    const responses = await Promise.all(chunks.map((chunk) => {
      const url = new URL("https://translate.google.com/translate_tts");
      url.searchParams.set("ie", "UTF-8");
      url.searchParams.set("client", "tw-ob");
      url.searchParams.set("tl", lang);
      url.searchParams.set("q", chunk);

      return fetch(url, {
        headers: { "User-Agent": "Mozilla/5.0" },
        cache: "no-store",
      });
    }));

    if (responses.some((response) => !response.ok)) {
      return NextResponse.json({ error: "TTS provider unavailable" }, { status: 502 });
    }

    const parts = await Promise.all(responses.map((response) => response.arrayBuffer()));
    const audio = new Uint8Array(parts.reduce((total, part) => total + part.byteLength, 0));
    let offset = 0;
    for (const part of parts) {
      audio.set(new Uint8Array(part), offset);
      offset += part.byteLength;
    }

    return new NextResponse(audio, {
      headers: {
        "Content-Type": "audio/mpeg",
        "Cache-Control": "no-store",
      },
    });
  } catch {
    return NextResponse.json({ error: "Unable to generate speech" }, { status: 502 });
  }
}

export const GET = handleTts;
export const POST = handleTts;