"use client";

import { useEffect, useState, useRef, } from "react";
import { Paper } from "@yuktishaalaa/yuktai/ui";
import { Typography } from "@yuktishaalaa/yuktai/ui";
import { Button } from "@yuktishaalaa/yuktai/ui";
import { SpeakerIcon as Volume2, PauseIcon as Pause } from "@yuktishaalaa/yuktai/icons";

type Props = {
  text: string;
  title?: string;
};

export default function AudioMantraPlayer({ text, title }: Props) {
  const [isSpeaking, setIsSpeaking] = useState(false);
  const synthRef = useRef<SpeechSynthesis | null>(null);

  useEffect(() => {
    synthRef.current = window.speechSynthesis;

    return () => {
      synthRef.current?.cancel();
    };
  }, []);

  const handleToggle = () => {
    if (!synthRef.current) return;

    const synth = synthRef.current;

    if (isSpeaking) {
      synth.cancel();
      setIsSpeaking(false);
      return;
    }

    const utterance = new SpeechSynthesisUtterance(text);
    utterance.lang = "te-IN";
    utterance.rate = 0.75;

    utterance.onend = () => {
      setIsSpeaking(false);
    };

    synth.speak(utterance);
    setIsSpeaking(true);
  };

  return (
    <Paper elevation={1} sx={{ p: 3, borderRadius: 3, textAlign: "center", mt: 2 }}>
      {title && (
        <Typography variant="subtitle1" sx={{ mb: 2, fontWeight: 600 }}>
          {title}
        </Typography>
      )}

      <Button
        variant="contained"
        onClick={handleToggle}
        startIcon={isSpeaking ? <Pause size={18} /> : <Volume2 size={18} />}
        sx={{ borderRadius: 20 }}
      >
        {isSpeaking ? "ఆపు" : "శ్రవణం"}
      </Button>
    </Paper>
  );
}
