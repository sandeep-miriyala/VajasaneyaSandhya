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

// ICONS (MUI ONLY – BEST)
import SmartToyIcon from "@mui/icons-material/SmartToy";
import CloseIcon from "@mui/icons-material/Close";
import SendIcon from "@mui/icons-material/Send";
import DeleteSweepIcon from "@mui/icons-material/DeleteSweep";

/* =========================================================
   STEP 1️⃣ : DOMAIN KNOWLEDGE
========================================================= */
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

/* =========================================================
   NLP HELPERS
========================================================= */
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

/* =========================================================
   CHATBOT COMPONENT
========================================================= */
export default function AIChatbot() {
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

  /* ---------- AUTO SCROLL ---------- */
  const scrollRef = useRef<HTMLDivElement>(null);
  useEffect(() => {
    scrollRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  /* ---------- SWIPE TO CLOSE ---------- */
  const touchStartY = useRef<number | null>(null);

  const handleTouchStart = (e: React.TouchEvent) => {
    touchStartY.current = e.touches[0].clientY;
  };

  const handleTouchEnd = (e: React.TouchEvent) => {
    if (touchStartY.current === null) return;
    const diff = e.changedTouches[0].clientY - touchStartY.current;
    if (diff > 120) setOpen(false);
    touchStartY.current = null;
  };

  /* ---------- SEND MESSAGE ---------- */
  const sendMessage = () => {
    if (!input.trim()) return;

    const userText = input;
    const slug = resolveRitualSlug(userText);

    setMessages((p) => [...p, { sender: "user", text: userText }]);

    if (!slug || !ritualsMantras[slug]) {
      setMessages((p) => [
        ...p,
        {
          sender: "bot",
          text: "🤖 అర్థం కాలేదు.\nఉదాహరణ: గాయత్రి / gay / achamanam",
        },
      ]);
      setInput("");
      return;
    }

    const ritual = ritualsMantras[slug];

    const response = `
🕉️ ${ritual.title}

${ritual.description ?? ""}

🔹 ఇది సంధ్యావందనంలో ముఖ్యమైన భాగం  
🔹 శుద్ధి మరియు ఏకాగ్రత కోసం  
🔹 నిత్యం ఆచరించుట శ్రేయస్కరం
`.trim();

    setMessages((p) => [...p, { sender: "bot", text: response }]);
    setInput("");
  };

  /* ---------- CLEAR CHAT ---------- */
  const clearChat = () => {
    setMessages([
      {
        sender: "bot",
        text: "🧹 చాట్ క్లియర్ చేయబడింది. కొత్త ప్రశ్న అడగండి.",
      },
    ]);
  };

  return (
    <>
      {/* ===== AI BOT FAB ===== */}
      {!open && (
        <IconButton
          onClick={() => setOpen(true)}
          aria-label="AI సంధ్యావందన సహాయకుడు"
          sx={{
            position: "fixed",
            bottom: 20,
            right: 20,
            width: 56,
            height: 56,
            borderRadius: "50%",
            bgcolor: "primary.main",
            color: "#fff",
            zIndex: 9999,
            boxShadow: "0 8px 24px rgba(0,0,0,0.3)",
            "&:hover": {
              bgcolor: "primary.dark",
              transform: "scale(1.06)",
            },
            transition: "all 0.2s ease-in-out",
          }}
        >
          <SmartToyIcon fontSize="medium" />
        </IconButton>
      )}

      {/* ===== CHAT WINDOW ===== */}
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
              bgcolor: "primary.main",
              color: "#fff",
              p: 1,
              display: "flex",
              justifyContent: "space-between",
              alignItems: "center",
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
          <Box sx={{ flex: 1, p: 1.5, overflowY: "auto" }}>
            {messages.map((m, i) => (
              <Box
                key={i}
                sx={{
                  mb: 1,
                  textAlign: m.sender === "user" ? "right" : "left",
                }}
              >
                <Paper
                  sx={{
                    p: 1,
                    display: "inline-block",
                    bgcolor:
                      m.sender === "user"
                        ? "primary.light"
                        : "grey.200",
                  }}
                >
                  <Typography whiteSpace="pre-line" fontSize="0.9rem">
                    {m.text}
                  </Typography>
                </Paper>
              </Box>
            ))}
            <div ref={scrollRef} />
          </Box>

          {/* INPUT */}
          <Box sx={{ p: 1, display: "flex", gap: 1 }}>
            <TextField
              fullWidth
              size="small"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter") {
                  e.preventDefault();
                  sendMessage();
                }
              }}
              placeholder="gay / గాయత్రి / achamanam"
            />
            <Button variant="contained" onClick={sendMessage}>
              <SendIcon />
            </Button>
          </Box>
        </Paper>
      )}
    </>
  );
}
