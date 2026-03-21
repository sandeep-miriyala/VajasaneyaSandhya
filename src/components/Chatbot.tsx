"use client";

import React, { useState, useRef, useEffect } from "react";
import { ritualsMantras } from "@/data/ritualsMantras";
import {
  Box,
  Paper,
  IconButton,
  Typography,
  TextField,
  Button,
} from "@mui/material";

import SmartToyIcon from "@mui/icons-material/SmartToy";
import CloseIcon from "@mui/icons-material/Close";
import SendIcon from "@mui/icons-material/Send";
import DeleteSweepIcon from "@mui/icons-material/DeleteSweep";

/* ================= DOMAIN MAP ================= */
const KEYWORD_MAP: Record<string, string> = {
  gayatri: "PuranoktaGayatri_JapaLakshanam",
  గాయత్రి: "PuranoktaGayatri_JapaLakshanam",
  dhyanam: "TrikalaGayatriDhyanam",
  ధ్యానం: "TrikalaGayatriDhyanam",
  achamanam: "Achamanam",
  ఆచమనం: "Achamanam",
  smrutyachamanam: "SmrutyAchamanam",
  స్మృత్యాచమనం: "SmrutyAchamanam",
  yajnavalkya: "YajnavalkyaPrarthana",
  యాజ్ఞవల్క్య: "YajnavalkyaPrarthana",
  apavitra: "ApavitrahPavitra",
  అపవిత్రః: "ApavitrahPavitra",
  bhumi: "BhumiPrarthana",
  భూమి: "BhumiPrarthana",
  nyasam: "Nyasam",
  న్యాసం: "Nyasam",
  pravara: "Pravara",
  ప్రవర: "Pravara",
  japaphalam: "Japaphalam",
  జపఫలం: "Japaphalam",
};

/* ================= NLP ================= */
const normalize = (t: string) => t.toLowerCase().trim();
const tokenize = (t: string) => normalize(t).split(/[\s,.-]+/);

function resolveRitualSlug(input: string): string | null {
  const tokens = tokenize(input);
  const full = normalize(input);

  for (const t of tokens) {
    if (KEYWORD_MAP[t]) return KEYWORD_MAP[t];
  }

  for (const t of tokens) {
    for (const key in KEYWORD_MAP) {
      if (key.startsWith(t) || key.includes(t)) {
        return KEYWORD_MAP[key];
      }
    }
  }

  for (const key in KEYWORD_MAP) {
    if (full.includes(key)) return KEYWORD_MAP[key];
  }

  return null;
}

/* ================= COMPONENT ================= */
export default function AIChatbot() {
  const [mounted, setMounted] = useState(false);
  const [open, setOpen] = useState(false);
  const [input, setInput] = useState("");

  const [messages, setMessages] = useState<
    { sender: "user" | "bot"; text: string }[]
  >([
    {
      sender: "bot",
      text: "🙏 నమస్కారం! సంధ్యావందన అంశాన్ని టైప్ చేయండి.",
    },
  ]);

  const scrollRef = useRef<HTMLDivElement>(null);
  const touchStartY = useRef<number | null>(null);

  useEffect(() => setMounted(true), []);

  useEffect(() => {
    scrollRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  if (!mounted) return null;

  /* ---------- ACTIONS ---------- */
  const sendMessage = () => {
    if (!input.trim()) return;

    const slug = resolveRitualSlug(input);

    setMessages((p) => [...p, { sender: "user", text: input }]);

    if (!slug || !ritualsMantras[slug]) {
      setMessages((p) => [
        ...p,
        {
          sender: "bot",
          text: "🤖 అర్థం కాలేదు.\nఉదాహరణ: గాయత్రి / achamanam",
        },
      ]);
      setInput("");
      return;
    }

    const ritual = ritualsMantras[slug];

    setMessages((p) => [
      ...p,
      {
        sender: "bot",
        text: `🕉️ ${ritual.title}\n\n${ritual.description ?? ""}`,
      },
    ]);

    setInput("");
  };

  const clearChat = () => {
    setMessages([
      {
        sender: "bot",
        text: "🧹 చాట్ క్లియర్ అయింది. కొత్త ప్రశ్న అడగండి.",
      },
    ]);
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
          sx={{
            position: "fixed",
            bottom: 20,
            right: 20,
            bgcolor: "primary.main",
            color: "#fff",
            zIndex: 9999,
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
          sx={{
            position: "fixed",
            bottom: 0,
            right: 0,
            width: { xs: "100%", sm: 360 },
            height: { xs: "100dvh", sm: 520 },
            display: "flex",
            flexDirection: "column",
            zIndex: 9999,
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
              p: 1,
            }}
          >
            <Typography fontWeight={600}>
              AI సంధ్యావందన సహాయకుడు
            </Typography>

            <Box>
              <IconButton onClick={clearChat} sx={{ color: "#fff" }}>
                <DeleteSweepIcon />
              </IconButton>

              <IconButton onClick={() => setOpen(false)} sx={{ color: "#fff" }}>
                <CloseIcon />
              </IconButton>
            </Box>
          </Box>

          {/* MESSAGES */}
          <Box sx={{ flex: 1, overflowY: "auto", p: 1 }}>
            {messages.map((m, i) => (
              <Typography key={i} whiteSpace="pre-line">
                {m.text}
              </Typography>
            ))}
            <div ref={scrollRef} />
          </Box>

          {/* INPUT */}
          <Box sx={{ display: "flex", p: 1 }}>
            <TextField
              fullWidth
              size="small"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={(e) => e.key === "Enter" && sendMessage()}
            />
            <Button onClick={sendMessage}>
              <SendIcon />
            </Button>
          </Box>
        </Paper>
      )}
    </>
  );
}