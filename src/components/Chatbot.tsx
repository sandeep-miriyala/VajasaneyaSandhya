"use client";

import React, { useState, useRef, useEffect } from "react";
import NextLink from "next/link";
import { ritualsMantras } from "@/data/ritualsMantras";
import { shuklaYajurveda } from "@/data/veda/shuklayajurveda";

// ASSUMPTION: POETRY_COLLECTIONS shape — see note above.
import { POETRY_COLLECTIONS } from "@/types/poetry";

// ASSUMPTION: usePanchangaAgent shape — see earlier notes in this thread.
import { usePanchangaAgent } from "@/lib/agents/usePanchangaAgent";
import type { AgentResult } from "@/lib/agents/usePanchangaAgent";

import {
  Box,
  Paper,
  IconButton,
  Typography,
  TextField,
  Button,
  Chip,
  Stack,
  CircularProgress,
} from "@yuktishaalaa/yuktai/ui";

import { SelfImprovementRounded as SelfImprovementRoundedIcon } from "../lib/yuktai-icons";
import { Close as CloseIcon } from "../lib/yuktai-icons";
import { Send as SendIcon } from "../lib/yuktai-icons";
import { DeleteSweep as DeleteSweepIcon } from "../lib/yuktai-icons";
import { ImageRounded as ImageRoundedIcon } from "../lib/yuktai-icons";
import { ArrowForwardRounded as ArrowForwardRoundedIcon } from "../lib/yuktai-icons";

/* =========================================================
   DATA MODEL
========================================================= */
interface MantraToken {
  char: string;
  subheading?: string;
  pitch?: string;
}

interface RitualInstruction {
  subheading?: string;
  audioUrl?: string;
  mantra: MantraToken[][];
}

interface RitualEntry {
  title: string;
  description?: string;
  instructions: RitualInstruction[];
}

interface ChatMessage {
  sender: "user" | "bot";
  text: string;
  pending?: boolean;
  // Optional tappable CTA rendered under a bot message — used for things
  // like "నేటి పోస్టర్" where the real destination is a full page, not
  // something that fits in a chat bubble.
  action?: { label: string; href: string };
}

const ALL_RITUALS: Record<string, RitualEntry> = {
  ...(ritualsMantras as unknown as Record<string, RitualEntry>),
  ...(shuklaYajurveda as unknown as Record<string, RitualEntry>),
};

/* =========================================================
   CURATED RITUAL ALIASES
========================================================= */
const RITUAL_ALIASES: Record<string, string[]> = {
  PuranoktaGayatri_JapaLakshanam: ["gayatri", "గాయత్రి", "గాయత్రీ", "గాయత్రి మంత్రం", "gayatri mantram", "జపం", "japam"],
  TrikalaGayatriDhyanam: ["dhyanam", "ధ్యానం", "trikala", "గాయత్రీ ధ్యానం"],
  Achamanam: ["achamanam", "ఆచమనం"],
  PuranaAchamanam: ["purana achamanam", "పురాణ ఆచమనం"],
  SmrutyAchamanam: ["smrutyachamanam", "స్మృత్యాచమనం", "smruty achamanam"],
  GayatriSmrutyAchama: ["gayatri smrutyachamanam", "గాయత్రీ స్మృత్యాచమనం"],
  YajnavalkyaPrarthana: ["yajnavalkya prarthana", "యాజ్ఞవల్క్య ప్రార్థన"],
  ApavitrahPavitra: ["apavitra", "అపవిత్రః", "పుండరీకాక్ష"],
  BhumiPrarthana: ["bhumi", "భూమి ప్రార్థన", "bhumi prarthana"],
  Nyasam: ["nyasam", "న్యాసం"],
  Pravara: ["pravara", "ప్రవర"],
  Japaphalam: ["japaphalam", "జపఫలం", "జప ఫలం"],
  Sankalpa: ["sankalpam", "సంకల్పం", "సంకల్పము"],
  MarjanaAndMantrachamanam: ["marjanam", "మార్జనం", "ఆపోహిష్ఠా"],
  Mantrachamanam: ["mantrachamanam", "మంత్రాచమనం"],
  ApoHishthaMantra: ["punarmarjanam", "పునర్మార్జనం"],
  AghamarshanaShatrukshaya: ["aghamarshana", "అఘమర్షణ", "శత్రుక్షయ"],
  SandhyaTarpanam: ["sandhya tarpanam", "సంధ్యా తర్పణం"],
  ArghyaPradanam: ["arghyam", "అర్ఘ్యం", "అర్ఘ్యప్రదానం"],
  Suryopasthanam: ["suryopasthanam", "సూర్యోపస్థానం"],
  SuryopasthanamMoring: ["suryopasthanam prathah", "సూర్యోపస్థానం ప్రాతః"],
  GayatriVahanam: ["gayatri vahanam", "గాయత్ర్యావాహనం", "ఆవాహనం"],
  prarthanaCard: ["prarthana", "ప్రార్థన"],
  JapNivedanam_Gaathuvid: ["japanivedanam", "జప నివేదన"],
  GayatriTarpanam: ["gayatri tarpanam", "గాయత్రీ తర్పణం"],
  DigdevataNamasakaram: ["digdevata", "దిగ్దేవత", "దిక్కులకు నమస్కారం"],

  srishivarakshastotram: ["shiva raksha", "శివ రక్ష", "శివరక్షా స్తోత్రం"],
  srishriyajnavalkyopanishat: ["yajnavalkya upanishad", "యాజ్ఞవల్క్య ఉపనిషత్"],
  amavasyamahalayapitrutarpanam: ["pitru tarpanam", "పితృ తర్పణం", "అమావాస్య", "మహాలయ", "amavasya", "mahalaya"],
  bhojanavidhi: ["bhojana vidhi", "భోజన విధి", "అన్నపూర్ణ"],
  yamatarpanam: ["yama tarpanam", "యమ తర్పణం"],
  japantegayatrikavacham: ["gayatri kavacham", "గాయత్రీ కవచం"],
  sriyajnavalkyaashtottarashatanamastotram: ["ashtottaram", "అష్టోత్తరం", "యాజ్ఞవల్క్య అష్టోత్తరం"],
};

/* =========================================================
   NLP HELPERS
========================================================= */
const normalize = (t: string) => t.toLowerCase().trim();
const tokenize = (t: string) => normalize(t).split(/[\s,.-]+/).filter(Boolean);

function slugToWords(slug: string): string {
  return slug.replace(/([a-z0-9])([A-Z])/g, "$1 $2").replace(/_/g, " ").toLowerCase();
}

const FLAT_ALIAS_MAP: Record<string, string> = {};

for (const [slug, aliases] of Object.entries(RITUAL_ALIASES)) {
  for (const alias of aliases) FLAT_ALIAS_MAP[normalize(alias)] = slug;
}

for (const [slug, data] of Object.entries(ALL_RITUALS)) {
  const titleKey = normalize(data.title || "");
  if (titleKey && !FLAT_ALIAS_MAP[titleKey]) FLAT_ALIAS_MAP[titleKey] = slug;
  const slugKey = slugToWords(slug);
  if (slugKey && !FLAT_ALIAS_MAP[slugKey]) FLAT_ALIAS_MAP[slugKey] = slug;
}

interface IndexEntry {
  slug: string;
  corpus: string;
}

const RITUAL_INDEX: IndexEntry[] = Object.entries(ALL_RITUALS).map(([slug, data]) => ({
  slug,
  corpus: normalize(`${data.title} ${slugToWords(slug)} ${(RITUAL_ALIASES[slug] || []).join(" ")}`),
}));

type ResolveResult =
  | { type: "ritual"; slug: string }
  | { type: "suggestions"; slugs: string[] }
  | null;

function resolveRitualQuery(input: string): ResolveResult {
  const norm = normalize(input);
  const tokens = tokenize(input);

  for (const t of tokens) {
    if (FLAT_ALIAS_MAP[t]) return { type: "ritual", slug: FLAT_ALIAS_MAP[t] };
  }
  for (const t of tokens) {
    if (t.length < 2) continue;
    for (const key in FLAT_ALIAS_MAP) {
      if (key.startsWith(t) || key.includes(t)) return { type: "ritual", slug: FLAT_ALIAS_MAP[key] };
    }
  }
  for (const key in FLAT_ALIAS_MAP) {
    if (norm.includes(key) || key.includes(norm)) return { type: "ritual", slug: FLAT_ALIAS_MAP[key] };
  }

  const matches = RITUAL_INDEX.filter((entry) => tokens.some((t) => t.length >= 3 && entry.corpus.includes(t)));
  if (matches.length === 1) return { type: "ritual", slug: matches[0].slug };
  if (matches.length > 1) return { type: "suggestions", slugs: matches.slice(0, 6).map((m) => m.slug) };

  return null;
}

function buildRitualPreview(ritual: RitualEntry, maxLines = 4): string {
  const lines: string[] = [];
  for (const instr of ritual.instructions) {
    for (const line of instr.mantra) {
      const text = line.map((t) => t.char).join("").replace(/\s+/g, " ").trim();
      if (text) lines.push(text);
      if (lines.length >= maxLines) break;
    }
    if (lines.length >= maxLines) break;
  }
  return lines.join("\n");
}

/* =========================================================
   📜 POEMS / శతకాలు — fetches live from /api/poems?key=...
   Covers YajnavalkyaSatakam, RamachandraPrabhu,
   DasarathiKaruNapaYonidhi, etc. (any entry in
   POETRY_COLLECTIONS except "Geeta", which has its own handler).
========================================================= */

// Curated aliases for known collection keys, PLUS every collection's
// label/key is auto-indexed below so new collections work without
// code changes.
const POEM_COLLECTION_ALIASES: Record<string, string[]> = {
  YajnavalkyaSatakam: ["యాజ్ఞవల్క్య శతకం", "yajnavalkya satakam", "యాజ్ఞవల్క్య పద్యాలు"],
  RamachandraPrabhu: ["రామచంద్రప్రభు", "ramachandra prabhu", "రామచంద్రప్రభు శతకం"],
  DasarathiKaruNapaYonidhi: ["దాశరథీ", "dasarathi", "దాశరథీ శతకం", "కరుణాపయోనిధి", "karunapayonidhi"],
};

const POEM_FLAT_ALIAS_MAP: Record<string, string> = {};

for (const [key, aliases] of Object.entries(POEM_COLLECTION_ALIASES)) {
  for (const alias of aliases) POEM_FLAT_ALIAS_MAP[normalize(alias)] = key;
}

// ASSUMPTION: POETRY_COLLECTIONS entries have { key, label }.
for (const collection of POETRY_COLLECTIONS as Array<{ key: string; label: string }>) {
  if (collection.key === "Geeta" || collection.key === "all") continue;
  const labelKey = normalize(collection.label || "");
  if (labelKey && !POEM_FLAT_ALIAS_MAP[labelKey]) POEM_FLAT_ALIAS_MAP[collection.key] = collection.key;
  if (labelKey && !POEM_FLAT_ALIAS_MAP[labelKey]) POEM_FLAT_ALIAS_MAP[labelKey] = collection.key;
}

const GENERIC_POEM_WORDS = ["శతకం", "శతకాలు", "పద్యం", "పద్యాలు", "satakam", "poem", "poems"];

function isPoemQuery(norm: string): boolean {
  if (GENERIC_POEM_WORDS.some((w) => norm.includes(w))) return true;
  return Object.keys(POEM_FLAT_ALIAS_MAP).some((key) => norm.includes(key));
}

/** Identifies which collection the user meant, if any. Returns null when
 *  the query is a generic "పద్యం" ask with no collection named — caller
 *  should then list available collections instead of guessing one. */
function resolvePoemCollection(norm: string): string | null {
  for (const key in POEM_FLAT_ALIAS_MAP) {
    if (norm.includes(key)) return POEM_FLAT_ALIAS_MAP[key];
  }
  return null;
}

function extractPoemNumber(input: string): number | null {
  const match = input.match(/(?:పద్యం|poem)\s*[:\-]?\s*(\d+)/i) || input.match(/\d+/);
  return match ? parseInt(match[1] ?? match[0], 10) : null;
}

interface PoemFetchResult {
  collectionLabel: string;
  total: number;
  title: string;
  content: string;
}

// ASSUMPTION: /api/poems?key=X returns { poems: Record<title, content> }
// (matching the shape already consumed in PoemListByKey.tsx).
async function fetchPoem(collectionKey: string, poemNumber: number | null): Promise<PoemFetchResult> {
  const res = await fetch(`/api/poems?key=${collectionKey}`);
  const data = await res.json();

  if (!res.ok) {
    throw new Error(data?.error || "పద్యాలను లోడ్ చేయడంలో సమస్య వచ్చింది.");
  }

  const poemsMap: Record<string, string> = data.poems || data;
  const entries = Object.entries(poemsMap);

  if (!entries.length) {
    throw new Error("ఈ శతకంలో పద్యాలు కనబడలేదు.");
  }

  const numbered = entries.map(([title, content]) => {
    const m = title.match(/\d+/);
    return { title, content, num: m ? parseInt(m[0], 10) : 0 };
  });
  numbered.sort((a, b) => a.num - b.num);

  let chosen = numbered[0];
  if (poemNumber !== null) {
    const found = numbered.find((e) => e.num === poemNumber);
    chosen = found ?? numbered[Math.min(Math.max(poemNumber - 1, 0), numbered.length - 1)];
  }

  // ASSUMPTION: collection.label field for display name.
  const collection = (POETRY_COLLECTIONS as Array<{ key: string; label: string }>).find(
    (c) => c.key === collectionKey
  );

  return {
    collectionLabel: collection?.label ?? collectionKey,
    total: numbered.length,
    title: chosen.title,
    content: chosen.content,
  };
}

function buildPoemReply(result: PoemFetchResult): string {
  return [
    `📜 ${result.collectionLabel}`,
    `${result.title}  (మొత్తం: ${result.total})`,
    "",
    result.content.trim(),
  ].join("\n");
}

function buildPoemCollectionListReply(): string {
  // ASSUMPTION: label + totalPoems fields on each collection.
  const collections = (POETRY_COLLECTIONS as Array<{ key: string; label: string; totalPoems?: number }>).filter(
    (c) => c.key !== "Geeta" && c.key !== "all"
  );

  const list = collections
    .map((c) => `• ${c.label}${c.totalPoems ? ` (${c.totalPoems} పద్యాలు)` : ""}`)
    .join("\n");

  return `📚 అందుబాటులో ఉన్న శతకాలు:\n\n${list}\n\nశతకం పేరు టైప్ చేయండి — ఉదా: "యాజ్ఞవల్క్య శతకం" లేదా "యాజ్ఞవల్క్య శతకం పద్యం 5"`;
}

/* =========================================================
   🕉️ GEETA
========================================================= */
const GEETA_MAX_CHAPTER = 12;

function isGeetaQuery(norm: string): boolean {
  return (
    norm.includes("గీత") ||
    norm.includes("gita") ||
    norm.includes("bhagavad") ||
    norm.includes("bhagwad") ||
    norm.includes("యాజ్ఞవల్క్య గీత")
  );
}

function extractGeetaRequest(input: string): { chapter: number; shloka: number } {
  const chapterMatch = input.match(/(?:అధ్యాయ\w*|chapter)\s*[:\-]?\s*(\d+)/i);
  const shlokaMatch = input.match(/(?:శ్లోక\w*|sloka|shloka)\s*[:\-]?\s*(\d+)/i);

  let chapter = chapterMatch ? parseInt(chapterMatch[1], 10) : 1;
  let shloka = shlokaMatch ? parseInt(shlokaMatch[1], 10) : 1;

  if (!chapterMatch && !shlokaMatch) {
    const lone = input.match(/\d+/);
    if (lone) shloka = parseInt(lone[0], 10);
  }

  chapter = Math.min(Math.max(chapter, 1), GEETA_MAX_CHAPTER);
  shloka = Math.max(shloka, 1);

  return { chapter, shloka };
}

interface GeetaFetchResult {
  title: string;
  chapterName?: string;
  totalSlokas: number;
  chapterNumber: number;
  sloka: { number: number; text: string; bhavam: string; explanation?: string };
}

async function fetchGeetaSloka(chapter: number, requestedShloka: number): Promise<GeetaFetchResult> {
  const res = await fetch(`/api/geeta/chapter${chapter}`);
  const data = await res.json();

  if (!res.ok || !data.success) {
    throw new Error(data?.error || "గీత అధ్యాయాన్ని లోడ్ చేయడంలో సమస్య వచ్చింది.");
  }

  const total: number = data.totalSlokas;
  const safeIndex = Math.min(Math.max(requestedShloka, 1), total) - 1;
  const sloka = data.slokas[safeIndex];

  if (!sloka) throw new Error("ఈ శ్లోకం కనబడలేదు.");

  return {
    title: data.title,
    chapterName: data.chapterName,
    totalSlokas: total,
    chapterNumber: data.chapterNumber ?? chapter,
    sloka,
  };
}

function buildGeetaReply(result: GeetaFetchResult): string {
  const { title, chapterName, chapterNumber, totalSlokas, sloka } = result;

  const lines = [
    `📖 ${title || "శ్రీమద్భగవద్గీత"}`,
    chapterName ? `అధ్యాయము ${chapterNumber} — ${chapterName}` : `అధ్యాయము ${chapterNumber}`,
    "",
    `శ్లోకం ${sloka.number} / ${totalSlokas}`,
    "",
    sloka.text,
  ];

  if (sloka.bhavam?.trim()) lines.push("", "భావము:", sloka.bhavam.trim());

  // ASSUMPTION: actual Geeta reading route — adjust if different.
  lines.push("", `👉 పూర్తి అధ్యాయం కోసం యాప్‌లో చూడండి: /satakam?chapter=chapter${chapterNumber}&shloka=${sloka.number}`);

  return lines.join("\n");
}

/* =========================================================
   🖼️ POSTER — routes to the daily poster hub page
   (Geeta poster / Panchangam poster chooser at /dailyposter).
   This is a navigation intent, not something the bot can render
   inline in a chat bubble, so the reply pairs a short explanation
   with a real tappable button rather than a bare URL string.
========================================================= */
function isPosterQuery(norm: string): boolean {
  return (
    norm.includes("పోస్టర్") ||
    norm.includes("poster") ||
    norm.includes("నేటి పోస్టర్") ||
    norm.includes("daily poster")
  );
}

const POSTER_REPLY_TEXT =
  "🖼️ నేటి పోస్టర్‌లో రెండు ఆప్షన్లు ఉన్నాయి — 📖 నేటి గీత శ్లోకం పోస్టర్ లేదా 📅 పంచాంగం పోస్టర్. కింద నొక్కి చూడండి, డౌన్‌లోడ్ కూడా చేసుకోవచ్చు.";

/* =========================================================
   PANCHANGAM
========================================================= */
function isPanchangamQuery(norm: string): boolean {
  return norm.includes("పంచాంగం") || norm.includes("panchangam") || norm.includes("panchang");
}

function buildPanchangamReplyFromAgent(result: AgentResult): string {
  const now = new Date();
  const dateStr = now.toLocaleDateString("te-IN", { day: "numeric", month: "long", year: "numeric" });
  const lines: string[] = [`🗓️ తేదీ: ${dateStr}`, ""];

  const vaara = result.vara;
  const tithi = result.tithi;
  const paksha = result.paksha;
  const nakshatra = result.nakshatra;
  const yoga = result.yoga;
  const karana = result.karana;
  const sunrise = result.sunrise;
  const sunset = result.sunset;

  if (vaara) lines.push(`📅 వారం: ${vaara}`);
  if (paksha) lines.push(`🌓 పక్షం: ${paksha}`);
  if (tithi) lines.push(`🌙 తిథి: ${tithi}`);
  if (nakshatra) lines.push(`⭐ నక్షత్రం: ${nakshatra}`);
  if (yoga) lines.push(`🔗 యోగం: ${yoga}`);
  if (karana) lines.push(`🔷 కరణం: ${karana}`);
  if (sunrise) lines.push(`🌅 సూర్యోదయం: ${sunrise}`);
  if (sunset) lines.push(`🌇 సూర్యాస్తమయం: ${sunset}`);
  if (lines.length <= 2) lines.push("పంచాంగ వివరాలు అందుబాటులో లేవు.");

  return lines.join("\n");
}

function buildFallbackPanchangamReply(): string {
  const now = new Date();
  const teluguDays = ["ఆదివారం", "సోమవారం", "మంగళవారం", "బుధవారం", "గురువారం", "శుక్రవారం", "శనివారం"];
  const dayName = teluguDays[now.getDay()];
  const dateStr = now.toLocaleDateString("te-IN", { day: "numeric", month: "long", year: "numeric" });

  return [
    `📅 నేటి వారం: ${dayName}`,
    `🗓️ తేదీ: ${dateStr}`,
    "",
    "పంచాంగం అనగా ఐదు అంగములు:",
    "1️⃣ తిథి",
    "2️⃣ వారం",
    "3️⃣ నక్షత్రం",
    "4️⃣ యోగం",
    "5️⃣ కరణం",
    "",
    "ఖచ్చితమైన వివరాలు లభించడం లేదు — దయచేసి కొద్దిసేపు తర్వాత మళ్ళీ ప్రయత్నించండి.",
  ].join("\n");
}

/* =========================================================
   QUICK-TOPIC CHIPS
========================================================= */
const QUICK_TOPICS = [
  "గాయత్రి",
  "ఆచమనం",
  "సంకల్పం",
  "తర్పణం",
  "పంచాంగం",
  "భగవద్గీత",
  "నేటి పోస్టర్",
  "శతకాలు",
  "శివ రక్ష",
  "ధ్యానం",
  "ప్రవర",
  "న్యాసం",
  "అర్ఘ్యం",
  "సూర్యోపస్థానం",
  "అష్టోత్తరం",
  "యమ తర్పణం",
  "గాయత్రీ కవచం",
  "భోజన విధి",
  "మార్జనం",
  "అఘమర్షణ",
  "పితృ తర్పణం",
];

const WELCOME_MSG =
  "🙏 నమస్కారం! సంధ్యావందన అంశాన్ని టైప్ చేయండి — ఉదా: గాయత్రి, ఆచమనం, తర్పణం, పంచాంగం, భగవద్గీత అధ్యాయం 2, నేటి పోస్టర్, యాజ్ఞవల్క్య శతకం పద్యం 5. లేదా క్రింది బటన్లను నొక్కండి.";

const NOT_UNDERSTOOD_MSG =
  "🤖 అర్థం కాలేదు.\nఉదాహరణలు: గాయత్రి, ఆచమనం, తర్పణం, పంచాంగం, భగవద్గీత అధ్యాయం 3, నేటి పోస్టర్, యాజ్ఞవల్క్య శతకం, శివ రక్షా స్తోత్రం";

/* ================= COMPONENT ================= */
const CHATBOT_COLOR = "#0F4C43"; // teal — matches the app's brand, replaces MUI's default blue

export default function AIChatbot() {
  const [mounted, setMounted] = useState(false);
  const [open, setOpen] = useState(false);
  const [input, setInput] = useState("");

  const [messages, setMessages] = useState<ChatMessage[]>([{ sender: "bot", text: WELCOME_MSG }]);

  const panchanga = usePanchangaAgent(null);
  const awaitingPanchangamRef = useRef(false);

  const scrollRef = useRef<HTMLDivElement>(null);
  const touchStartY = useRef<number | null>(null);

  useEffect(() => setMounted(true), []);
  useEffect(() => {
    scrollRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  useEffect(() => {
    if (!awaitingPanchangamRef.current) return;
    if (panchanga.status === "loading") return;

    awaitingPanchangamRef.current = false;

    if (panchanga.status === "error") {
      resolvePending(`⚠️ పంచాంగం లోడ్ చేయడంలో సమస్య వచ్చింది.\n\n${buildFallbackPanchangamReply()}`);
      return;
    }
    if (panchanga.status === "success") {
      resolvePending(buildPanchangamReplyFromAgent(panchanga));
    } else {
      resolvePending(buildFallbackPanchangamReply());
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [panchanga.status, panchanga.lastRun]);

  if (!mounted) return null;

  const pushPending = (text: string) => {
    setMessages((p) => [...p, { sender: "bot", text, pending: true }]);
  };

  const resolvePending = (text: string, action?: ChatMessage["action"]) => {
    setMessages((p) => {
      const idxFromEnd = [...p].reverse().findIndex((m) => m.pending);
      if (idxFromEnd === -1) return [...p, { sender: "bot", text, action }];
      const idx = p.length - 1 - idxFromEnd;
      const copy = [...p];
      copy[idx] = { sender: "bot", text, action };
      return copy;
    });
  };

  /* ---------- PANCHANGAM ---------- */
  const handlePanchangamRequest = () => {
    setMessages((p) => [...p, { sender: "user", text: "పంచాంగం" }]);

    if (panchanga.status === "success") {
      setMessages((p) => [
        ...p,
        { sender: "bot", text: buildPanchangamReplyFromAgent(panchanga) },
      ]);
      return;
    }

    awaitingPanchangamRef.current = true;
    pushPending("🔄 పంచాంగం లెక్కిస్తోంది...");
  };

  /* ---------- GEETA ---------- */
  const handleGeetaRequest = async (chapter: number, shloka: number, userLabel?: string) => {
    setMessages((p) => [...p, { sender: "user", text: userLabel ?? `భగవద్గీత అధ్యాయం ${chapter} శ్లోకం ${shloka}` }]);
    pushPending("🔄 గీత శ్లోకం లోడ్ అవుతోంది...");

    try {
      const result = await fetchGeetaSloka(chapter, shloka);
      resolvePending(buildGeetaReply(result));
    } catch (err) {
      resolvePending(err instanceof Error ? `⚠️ ${err.message}` : "⚠️ గీత లోడ్ చేయడంలో సమస్య వచ్చింది.");
    }
  };

  /* ---------- POEMS / శతకాలు ---------- */
  const handlePoemListRequest = () => {
    setMessages((p) => [...p, { sender: "user", text: "శతకాలు" }]);
    setMessages((p) => [...p, { sender: "bot", text: buildPoemCollectionListReply() }]);
  };

  const handlePoemRequest = async (collectionKey: string, poemNumber: number | null, userLabel: string) => {
    setMessages((p) => [...p, { sender: "user", text: userLabel }]);
    pushPending("🔄 పద్యం లోడ్ అవుతోంది...");

    try {
      const result = await fetchPoem(collectionKey, poemNumber);
      resolvePending(buildPoemReply(result));
    } catch (err) {
      resolvePending(err instanceof Error ? `⚠️ ${err.message}` : "⚠️ పద్యాలను లోడ్ చేయడంలో సమస్య వచ్చింది.");
    }
  };

  /* ---------- POSTER ---------- */
  const handlePosterRequest = () => {
    setMessages((p) => [
      ...p,
      { sender: "user", text: "నేటి పోస్టర్" },
      {
        sender: "bot",
        text: POSTER_REPLY_TEXT,
        action: { label: "నేటి పోస్టర్ చూడండి →", href: "/dailyposter" },
      },
    ]);
  };

  /* ---------- ACTIONS ---------- */
  const sendMessage = (forcedText?: string) => {
    const query = (forcedText ?? input).trim();
    if (!query) return;

    const norm = normalize(query);

    if (isPosterQuery(norm)) {
      setInput("");
      handlePosterRequest();
      return;
    }

    if (isPanchangamQuery(norm)) {
      setInput("");
      handlePanchangamRequest();
      return;
    }

    if (isGeetaQuery(norm)) {
      setInput("");
      const { chapter, shloka } = extractGeetaRequest(query);
      void handleGeetaRequest(chapter, shloka, query);
      return;
    }

    if (isPoemQuery(norm)) {
      setInput("");
      const collectionKey = resolvePoemCollection(norm);

      if (!collectionKey) {
        handlePoemListRequest();
        return;
      }

      const poemNumber = extractPoemNumber(query);
      void handlePoemRequest(collectionKey, poemNumber, query);
      return;
    }

    setMessages((p) => [...p, { sender: "user", text: query }]);

    const result = resolveRitualQuery(query);

    if (!result) {
      setMessages((p) => [...p, { sender: "bot", text: NOT_UNDERSTOOD_MSG }]);
      setInput("");
      return;
    }

    if (result.type === "suggestions") {
      const list = result.slugs.map((s) => `• ${ALL_RITUALS[s]?.title ?? s}`).join("\n");
      setMessages((p) => [
        ...p,
        { sender: "bot", text: `🤔 మీరు వీటిలో దేని గురించి అడుగుతున్నారు?\n\n${list}\n\nదయచేసి పేరును మరింత స్పష్టంగా టైప్ చేయండి.` },
      ]);
      setInput("");
      return;
    }

    const ritual = ALL_RITUALS[result.slug];
    if (!ritual) {
      setMessages((p) => [...p, { sender: "bot", text: NOT_UNDERSTOOD_MSG }]);
      setInput("");
      return;
    }

    const preview = buildRitualPreview(ritual);
    const reply = [`🕉️ ${ritual.title}`, ritual.description ? `\n${ritual.description}` : "", preview ? `\n${preview}` : ""]
      .filter(Boolean)
      .join("\n");

    setMessages((p) => [...p, { sender: "bot", text: reply }]);
    setInput("");
  };

  const handleQuickTopic = (topic: string) => {
    if (topic === "పంచాంగం") {
      handlePanchangamRequest();
      return;
    }
    if (topic === "భగవద్గీత") {
      void handleGeetaRequest(1, 1, topic);
      return;
    }
    if (topic === "శతకాలు") {
      handlePoemListRequest();
      return;
    }
    if (topic === "నేటి పోస్టర్") {
      handlePosterRequest();
      return;
    }
    sendMessage(topic);
  };

  const clearChat = () => {
    setMessages([{ sender: "bot", text: "🧹 చాట్ క్లియర్ అయింది. కొత్త ప్రశ్న అడగండి." }]);
  };

  const handleTouchStart = (e: React.TouchEvent) => {
    touchStartY.current = e.touches[0].clientY;
  };

  const handleTouchEnd = (e: React.TouchEvent) => {
    if (!touchStartY.current) return;
    if (e.changedTouches[0].clientY - touchStartY.current > 120) setOpen(false);
  };

  return (
    <>
      {!open && (
        <IconButton
          onClick={() => setOpen(true)}
          className="fab-chat"
          aria-label="AI సంధ్యావందన సహాయకుడు తెరవండి"
          sx={{
            position: "fixed",
            bottom: 20,
            right: 20,
            bgcolor: CHATBOT_COLOR,
            color: "#fff",
            zIndex: 9999,
            width: 56,
            height: 56,
            boxShadow: "0 4px 14px rgba(15,76,67,0.35)",
            "&:hover": { bgcolor: "#0B3A33" },
          }}
        >
          <SelfImprovementRoundedIcon />
        </IconButton>
      )}

      {open && (
        <Paper
          onTouchStart={handleTouchStart}
          onTouchEnd={handleTouchEnd}
          elevation={6}
          sx={{
            position: "fixed",
            bottom: 0,
            right: 0,
            width: { xs: "100%", sm: 380 },
            height: { xs: "100dvh", sm: 560 },
            display: "flex",
            flexDirection: "column",
            zIndex: 9999,
            borderRadius: { xs: 0, sm: "16px 16px 0 0" },
            overflow: "hidden",
          }}
        >
          <Box
            sx={{
              display: "flex",
              justifyContent: "space-between",
              alignItems: "center",
              bgcolor: CHATBOT_COLOR,
              color: "#fff",
              p: 1.25,
            }}
          >
            <Box sx={{ display: "flex", alignItems: "center", gap: 1 }}>
              <SelfImprovementRoundedIcon sx={{ fontSize: 20 }} />
              <Typography fontWeight={700} fontSize="0.95rem">
                AI సంధ్యావందన సహాయకుడు
              </Typography>
            </Box>
            <Box>
              <IconButton onClick={clearChat} aria-label="చాట్ క్లియర్ చేయండి" sx={{ color: "#fff" }} size="small">
                <DeleteSweepIcon fontSize="small" />
              </IconButton>
              <IconButton onClick={() => setOpen(false)} aria-label="మూసివేయండి" sx={{ color: "#fff" }} size="small">
                <CloseIcon fontSize="small" />
              </IconButton>
            </Box>
          </Box>

          <Box sx={{ flex: 1, overflowY: "auto", p: 1.25, bgcolor: "background.default" }}>
            {messages.map((m, i) => (
              <Box key={i} sx={{ display: "flex", justifyContent: m.sender === "user" ? "flex-end" : "flex-start", mb: 1 }}>
                <Box
                  sx={{
                    maxWidth: "88%",
                    bgcolor: m.sender === "user" ? CHATBOT_COLOR : "grey.100",
                    color: m.sender === "user" ? "#fff" : "text.primary",
                    borderRadius: "14px",
                    borderTopRightRadius: m.sender === "user" ? 4 : "14px",
                    borderTopLeftRadius: m.sender === "bot" ? 4 : "14px",
                    px: 1.5,
                    py: 1,
                  }}
                >
                  <Box sx={{ display: "flex", alignItems: "center", gap: 0.75 }}>
                    {m.pending && <CircularProgress size={14} thickness={5} sx={{ color: m.sender === "user" ? "#fff" : CHATBOT_COLOR }} />}
                    <Typography whiteSpace="pre-line" fontSize="0.88rem" lineHeight={1.6}>
                      {m.text}
                    </Typography>
                  </Box>

                  {m.action && (
                    <Button
                      component={NextLink}
                      href={m.action.href}
                      variant="contained"
                      size="small"
                      endIcon={<ArrowForwardRoundedIcon fontSize="small" />}
                      sx={{
                        mt: 1,
                        textTransform: "none",
                        fontWeight: 700,
                        bgcolor: "background.paper",
                        color: CHATBOT_COLOR,
                        "&:hover": { bgcolor: "grey.200" },
                      }}
                    >
                      {m.action.label}
                    </Button>
                  )}
                </Box>
              </Box>
            ))}
            <div ref={scrollRef} />
          </Box>

          <Box sx={{ px: 1.25, pt: 1, pb: 0.5 }}>
            <Stack direction="row" spacing={1} sx={{ overflowX: "auto", pb: 0.5 }}>
              {QUICK_TOPICS.map((topic) => (
                <Chip
                  key={topic}
                  label={topic}
                  size="small"
                  icon={topic === "నేటి పోస్టర్" ? <ImageRoundedIcon fontSize="small" /> : undefined}
                  onClick={() => handleQuickTopic(topic)}
                  sx={{ flexShrink: 0, fontWeight: 600 }}
                />
              ))}
            </Stack>
          </Box>

          <Box sx={{ display: "flex", p: 1.25, gap: 0.75 }}>
            <TextField
              fullWidth
              size="small"
              placeholder="ఉదా: గాయత్రి, భగవద్గీత, నేటి పోస్టర్..."
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={(e) => e.key === "Enter" && sendMessage()}
            />
            <Button
              onClick={() => sendMessage()}
              variant="contained"
              aria-label="పంపండి"
              sx={{ minWidth: 44, px: 1.5, bgcolor: CHATBOT_COLOR, "&:hover": { bgcolor: "#0B3A33" } }}
            >
              <SendIcon fontSize="small" />
            </Button>
          </Box>
        </Paper>
      )}
    </>
  );
}