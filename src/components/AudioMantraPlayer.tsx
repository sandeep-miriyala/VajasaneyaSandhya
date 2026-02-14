"use client";

import { useEffect, useState, useCallback } from "react";
import Paper from "@mui/material/Paper";
import Typography from "@mui/material/Typography";
import Button from "@mui/material/Button";
import { Volume2, Pause } from "lucide-react";

type Props = {
  text: string;
  title?: string;
};

export default function AudioMantraPlayer({ text, title }: Props) {

  /* ---------------- ALL HOOKS FIRST ---------------- */

  const [mounted, setMounted] = useState(false);
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [speechRate, setSpeechRate] = useState(0.9);
  const [repeat, setRepeat] = useState(false);

  /* Mount guard */
  useEffect(() => {
    setMounted(true);
  }, []);

  /* Load voices */
  useEffect(() => {
    if (!mounted) return;

    const synth = window.speechSynthesis;

    const loadVoices = () => {
      synth.getVoices();
    };

    loadVoices();
    synth.onvoiceschanged = loadVoices;

    return () => {
      synth.cancel();
    };
  }, [mounted]);

  /* Speak function */
  const speakMantra = useCallback(() => {
    const synth = window.speechSynthesis;

    const utterance = new SpeechSynthesisUtterance(text);

    const voices = synth.getVoices();
    const teluguVoice =
      voices.find((v) => v.lang === "te-IN") ||
      voices.find((v) => v.lang?.startsWith("te")) ||
      null;

    if (teluguVoice) {
      utterance.voice = teluguVoice;
    }

    utterance.lang = "te-IN";
    utterance.rate = speechRate;

    utterance.onend = () => {
      if (repeat) {
        speakMantra();
      } else {
        setIsSpeaking(false);
      }
    };

    utterance.onerror = () => setIsSpeaking(false);

    synth.speak(utterance);
  }, [text, speechRate, repeat]);

  /* Toggle */
  const handleAudioToggle = () => {
    const synth = window.speechSynthesis;

    if (isSpeaking) {
      synth.cancel();
      setIsSpeaking(false);
      return;
    }

    if (synth.speaking) synth.cancel();

    setIsSpeaking(true);
    speakMantra();
  };

  /* ---------------- AFTER ALL HOOKS ---------------- */

  if (!mounted) return null;

  /* ---------------- UI ---------------- */

  return (
    <Paper elevation={1} sx={{ p: 3, borderRadius: 3, textAlign: "center", mt: 2 }}>
      {title && (
        <Typography variant="subtitle1" sx={{ mb: 2, fontWeight: 600 }}>
          {title}
        </Typography>
      )}

      <Button
        variant="contained"
        onClick={handleAudioToggle}
        startIcon={isSpeaking ? <Pause size={18} /> : <Volume2 size={18} />}
        sx={{ mb: 2, borderRadius: 20 }}
      >
        {isSpeaking ? "ఆపు" : "శ్రవణం"}
      </Button>

      <Typography variant="caption" display="block" sx={{ mb: 1 }}>
        వేగం: {speechRate.toFixed(1)}x
      </Typography>

      <input
        type="range"
        min="0.7"
        max="1.3"
        step="0.1"
        value={speechRate}
        onChange={(e) => setSpeechRate(parseFloat(e.target.value))}
        style={{ width: "100%", marginBottom: "16px" }}
      />

      <Button
        variant={repeat ? "contained" : "outlined"}
        onClick={() => setRepeat(!repeat)}
        sx={{ borderRadius: 20 }}
      >
        {repeat ? "🔁 పునరావృతం ఆన్" : "🔁 పునరావృతం ఆఫ్"}
      </Button>
    </Paper>
  );
}
