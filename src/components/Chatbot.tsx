"use client";

import React, { useState, useRef, useEffect } from "react";
import { ritualsMantras } from "@/data/ritualsMantras";
import { shuklaYajurveda } from "@/data/veda/shuklayajurveda";

// ASSUMPTION: usePanchangaAgent is a hook exporting { result, loading, error,
// refresh } and AgentResult has the fields listed below. Adjust the
// destructuring / field access in buildPanchangamReply() once the real
// hook/type is available — grep this file for "ASSUMPTION" to find every
// spot that depends on this guess.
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
} from "@mui/material";

import SmartToyIcon from "@mui/icons-material/SmartToy";
import CloseIcon from "@mui/icons-material/Close";
import SendIcon from "@mui/icons-material/Send";
import DeleteSweepIcon from "@mui/icons-material/DeleteSweep";

/* =========================================================
   DATA MODEL — minimal local shape matching both ritual files.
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

const ALL_RITUALS: Record<string, RitualEntry> = {
  ...(ritualsMantras as unknown as Record<string, RitualEntry>),
  ...(shuklaYajurveda as unknown as Record<string, RitualEntry>),
};

/* =========================================================
   CURATED ALIASES
========================================================= */
const RITUAL_ALIASES: Record<string, string[]> = {
  PuranoktaGayatri_JapaLakshanam: ["gayatri", "గాయత్రి", "గాయత్రీ", "గాయత్రి మంత్రం", "gayatri mantram", "జపం", "japam"],
  TrikalaGayatriDhyanam: ["dhyanam", "ధ్యానం", "trikala", "గాయత్రీ ధ్యానం"],
  Achamanam: ["achamanam", "ఆచమనం"],
  PuranaAchamanam: ["purana achamanam", "పురాణ ఆచమనం"],
  SmrutyAchamanam: ["smrutyachamanam", "స్మృత్యాచమనం", "smruty achamanam"],
  GayatriSmrutyAchama: ["gayatri smrutyachamanam", "గాయత్రీ స్మృత్యాచమనం"],
  YajnavalkyaPrarthana: ["yajnavalkya prarthana", "యాజ్ఞవల్క్య ప్రార్థన", "yajnavalkya"],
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
  return slug
    .replace(/([a-z0-9])([A-Z])/g, "$1 $2")
    .replace(/_/g, " ")
    .toLowerCase();
}

const FLAT_ALIAS_MAP: Record<string, string> = {};

for (const [slug, aliases] of Object.entries(RITUAL_ALIASES)) {
  for (const alias of aliases) {
    FLAT_ALIAS_MAP[normalize(alias)] = slug;
  }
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

/* =========================================================
   RESOLVER
========================================================= */
type ResolveResult =
  | { type: "panchangam" }
  | { type: "ritual"; slug: string }
  | { type: "suggestions"; slugs: string[] }
  | null;

function isPanchangamQuery(norm: string): boolean {
  return norm.includes("పంచాంగం") || norm.includes("panchangam") || norm.includes("panchang");
}

function resolveQuery(input: string): ResolveResult {
  const norm = normalize(input);
  if (isPanchangamQuery(norm)) return { type: "panchangam" };

  const tokens = tokenize(input);

  for (const t of tokens) {
    if (FLAT_ALIAS_MAP[t]) return { type: "ritual", slug: FLAT_ALIAS_MAP[t] };
  }

  for (const t of tokens) {
    if (t.length < 2) continue;
    for (const key in FLAT_ALIAS_MAP) {
      if (key.startsWith(t) || key.includes(t)) {
        return { type: "ritual", slug: FLAT_ALIAS_MAP[key] };
      }
    }
  }

  for (const key in FLAT_ALIAS_MAP) {
    if (norm.includes(key) || key.includes(norm)) {
      return { type: "ritual", slug: FLAT_ALIAS_MAP[key] };
    }
  }

  const matches = RITUAL_INDEX.filter((entry) =>
    tokens.some((t) => t.length >= 3 && entry.corpus.includes(t))
  );

  if (matches.length === 1) return { type: "ritual", slug: matches[0].slug };
  if (matches.length > 1) return { type: "suggestions", slugs: matches.slice(0, 6).map((m) => m.slug) };

  return null;
}

/* =========================================================
   RITUAL PREVIEW BUILDER
========================================================= */
function buildRitualPreview(ritual: RitualEntry, maxLines = 4): string {
  const lines: string[] = [];

  for (const instr of ritual.instructions) {
    for (const line of instr.mantra) {
      const text = line
        .map((t) => t.char)
        .join("")
        .replace(/\s+/g, " ")
        .trim();
      if (text) lines.push(text);
      if (lines.length >= maxLines) break;
    }
    if (lines.length >= maxLines) break;
  }

  return lines.join("\n");
}

/* =========================================================
   PANCHANGAM REPLY — now backed by usePanchangaAgent's live
   result when available, falling back to the honest "can't
   calculate" message only if the agent has no data yet.

   ASSUMPTION: AgentResult field names below (tithi, nakshatra,
   yoga, karana, vaara, paksha, sunrise, sunset). Rename these
   accessors to match the real AgentResult shape once known.
========================================================= */
function buildPanchangamReplyFromAgent(result: AgentResult): string {
  const now = new Date();
  const dateStr = now.toLocaleDateString("te-IN", {
    day: "numeric",
    month: "long",
    year: "numeric",
  });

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

  if (lines.length <= 2) {
    lines.push("పంచాంగ వివరాలు అందుబాటులో లేవు.");
  }

  return lines.join("\n");
}

function buildFallbackPanchangamReply(): string {
  const now = new Date();

  const teluguDays = [
    "ఆదివారం",
    "సోమవారం",
    "మంగళవారం",
    "బుధవారం",
    "గురువారం",
    "శుక్రవారం",
    "శనివారం",
  ];

  const dayName = teluguDays[now.getDay()];
  const dateStr = now.toLocaleDateString("te-IN", {
    day: "numeric",
    month: "long",
    year: "numeric",
  });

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
const QUICK_TOPICS = ["గాయత్రి", "ఆచమనం", "సంకల్పం", "తర్పణం", "పంచాంగం", "శివ రక్ష"];

const WELCOME_MSG =
  "🙏 నమస్కారం! సంధ్యావందన అంశాన్ని టైప్ చేయండి — ఉదా: గాయత్రి, ఆచమనం, సంకల్పం, తర్పణం, పంచాంగం. లేదా క్రింది బటన్లను నొక్కండి.";

const NOT_UNDERSTOOD_MSG =
  "🤖 అర్థం కాలేదు.\nఉదాహరణలు: గాయత్రి, ఆచమనం, సంకల్పం, తర్పణం, పంచాంగం, శివ రక్షా స్తోత్రం";

/* ================= COMPONENT ================= */
export default function AIChatbot() {
  const [mounted, setMounted] = useState(false);
  const [open, setOpen] = useState(false);
  const [input, setInput] = useState("");

  const [messages, setMessages] = useState<{ sender: "user" | "bot"; text: string }[]>([
    { sender: "bot", text: WELCOME_MSG },
  ]);

  const panchanga = usePanchangaAgent(null);

  // Tracks whether the user is actively waiting on a panchangam request,
  // so we know to push a message once `panchanga.loading` flips to false.
  const awaitingPanchangamRef = useRef(false);

  const scrollRef = useRef<HTMLDivElement>(null);
  const touchStartY = useRef<number | null>(null);

  useEffect(() => setMounted(true), []);

  useEffect(() => {
    scrollRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  // When a pending panchangam request finishes loading, push the result
  // (or error/fallback) as a bot message.
  useEffect(() => {
    if (!awaitingPanchangamRef.current) return;
    if (panchanga.status === "loading") return;

    awaitingPanchangamRef.current = false;

    if (panchanga.status === "error") {
      setMessages((p) => [
        ...p,
        { sender: "bot", text: `⚠️ పంచాంగం లోడ్ చేయడంలో సమస్య వచ్చింది.\n\n${buildFallbackPanchangamReply()}` },
      ]);
      return;
    }

    if (panchanga.status === "success") {
      setMessages((p) => [...p, { sender: "bot", text: buildPanchangamReplyFromAgent(panchanga) }]);
    } else {
      setMessages((p) => [...p, { sender: "bot", text: buildFallbackPanchangamReply() }]);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [panchanga.status, panchanga.lastRun]);

  if (!mounted) return null;

  /* ---------- PANCHANGAM TRIGGER ---------- */
  const handlePanchangamRequest = () => {
    setMessages((p) => [...p, { sender: "user", text: "పంచాంగం" }]);

    // If the agent already has a fresh result and isn't currently loading,
    // show it immediately instead of waiting on a refresh round-trip.
    if (panchanga.status === "success") {
      setMessages((p) => [...p, { sender: "bot", text: buildPanchangamReplyFromAgent(panchanga) }]);
      return;
    }

    awaitingPanchangamRef.current = true;
    setMessages((p) => [...p, { sender: "bot", text: "🔄 పంచాంగం లెక్కిస్తోంది..." }]);
  };

  /* ---------- ACTIONS ---------- */
  const sendMessage = (forcedText?: string) => {
    const query = (forcedText ?? input).trim();
    if (!query) return;

    const result = resolveQuery(query);

    // Route panchangam queries (typed OR via chip) through the same
    // agent-backed path instead of the old static reply.
    if (result?.type === "panchangam") {
      setInput("");
      handlePanchangamRequest();
      return;
    }

    setMessages((p) => [...p, { sender: "user", text: query }]);

    if (!result) {
      setMessages((p) => [...p, { sender: "bot", text: NOT_UNDERSTOOD_MSG }]);
      setInput("");
      return;
    }

    if (result.type === "suggestions") {
      const list = result.slugs.map((s) => `• ${ALL_RITUALS[s]?.title ?? s}`).join("\n");
      setMessages((p) => [
        ...p,
        {
          sender: "bot",
          text: `🤔 మీరు వీటిలో దేని గురించి అడుగుతున్నారు?\n\n${list}\n\nదయచేసి పేరును మరింత స్పష్టంగా టైప్ చేయండి.`,
        },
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

    const reply = [
      `🕉️ ${ritual.title}`,
      ritual.description ? `\n${ritual.description}` : "",
      preview ? `\n${preview}` : "",
    ]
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
    sendMessage(topic);
  };

  const clearChat = () => {
    setMessages([{ sender: "bot", text: "🧹 చాట్ క్లియర్ అయింది. కొత్త ప్రశ్న అడగండి." }]);
  };

  /* ---------- SWIPE ---------- */
  const handleTouchStart = (e: React.TouchEvent) => {
    touchStartY.current = e.touches[0].clientY;
  };

  const handleTouchEnd = (e: React.TouchEvent) => {
    if (!touchStartY.current) return;
    if (e.changedTouches[0].clientY - touchStartY.current > 120) {
      setOpen(false);
    }
  };

  return (
    <>
      {/* FAB */}
      {!open && (
        <IconButton
          onClick={() => setOpen(true)}
          aria-label="AI సంధ్యావందన సహాయకుడు తెరవండి"
          sx={{
            position: "fixed",
            bottom: 20,
            right: 20,
            bgcolor: "primary.main",
            color: "#fff",
            zIndex: 9999,
            width: 56,
            height: 56,
            "&:hover": { bgcolor: "primary.dark" },
          }}
        >
          <SmartToyIcon />
        </IconButton>
      )}

      {/* CHAT */}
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
          {/* HEADER */}
          <Box
            sx={{
              display: "flex",
              justifyContent: "space-between",
              alignItems: "center",
              bgcolor: "primary.main",
              color: "#fff",
              p: 1.25,
            }}
          >
            <Typography fontWeight={700} fontSize="0.95rem">
              🕉️ AI సంధ్యావందన సహాయకుడు
            </Typography>

            <Box>
              <IconButton
                onClick={clearChat}
                aria-label="చాట్ క్లియర్ చేయండి"
                sx={{ color: "#fff" }}
                size="small"
              >
                <DeleteSweepIcon fontSize="small" />
              </IconButton>

              <IconButton
                onClick={() => setOpen(false)}
                aria-label="మూసివేయండి"
                sx={{ color: "#fff" }}
                size="small"
              >
                <CloseIcon fontSize="small" />
              </IconButton>
            </Box>
          </Box>

          {/* MESSAGES */}
          <Box sx={{ flex: 1, overflowY: "auto", p: 1.25, bgcolor: "background.default" }}>
            {messages.map((m, i) => (
              <Box
                key={i}
                sx={{
                  display: "flex",
                  justifyContent: m.sender === "user" ? "flex-end" : "flex-start",
                  mb: 1,
                }}
              >
                <Box
                  sx={{
                    maxWidth: "88%",
                    bgcolor: m.sender === "user" ? "primary.main" : "grey.100",
                    color: m.sender === "user" ? "#fff" : "text.primary",
                    borderRadius: "14px",
                    borderTopRightRadius: m.sender === "user" ? 4 : "14px",
                    borderTopLeftRadius: m.sender === "bot" ? 4 : "14px",
                    px: 1.5,
                    py: 1,
                  }}
                >
                  <Typography whiteSpace="pre-line" fontSize="0.88rem" lineHeight={1.6}>
                    {m.text}
                  </Typography>
                </Box>
              </Box>
            ))}
            <div ref={scrollRef} />
          </Box>

          {/* QUICK TOPIC CHIPS */}
          <Box sx={{ px: 1.25, pt: 1, pb: 0.5 }}>
            <Stack direction="row" spacing={1} sx={{ overflowX: "auto", pb: 0.5 }}>
              {QUICK_TOPICS.map((topic) => (
                <Chip
                  key={topic}
                  label={topic}
                  size="small"
                  onClick={() => handleQuickTopic(topic)}
                  icon={
                    topic === "పంచాంగం" && panchanga.status === "loading" ? (
                      <CircularProgress size={12} sx={{ ml: 0.5 }} />
                    ) : undefined
                  }
                  sx={{ flexShrink: 0, fontWeight: 600 }}
                />
              ))}
            </Stack>
          </Box>

          {/* INPUT */}
          <Box sx={{ display: "flex", p: 1.25, gap: 0.75 }}>
            <TextField
              fullWidth
              size="small"
              placeholder="ఉదా: గాయత్రి, తర్పణం, పంచాంగం..."
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={(e) => e.key === "Enter" && sendMessage()}
            />
            <Button
              onClick={() => sendMessage()}
              variant="contained"
              aria-label="పంపండి"
              sx={{ minWidth: 44, px: 1.5 }}
            >
              <SendIcon fontSize="small" />
            </Button>
          </Box>
        </Paper>
      )}
    </>
  );
}