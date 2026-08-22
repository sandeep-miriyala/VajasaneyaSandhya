import { BackgroundTrack } from "@/types/radio";

// Point these at your actual hosted loop files.
export const BACKGROUND_TRACKS: BackgroundTrack[] = [
  { id: "none", label: "నేపథ్య సంగీతం లేదు", icon: "🔇", url: "" },
  { id: "guitar", label: "గిటార్ లూప్", icon: "🎸", url: "/audio/bg/guitar-loop.mp3" },
  { id: "flute", label: "వేణువు లూప్", icon: "🎶", url: "/audio/bg/flute-loop.mp3" },
  { id: "tanpura", label: "తంబూర డ్రోన్", icon: "🎻", url: "/audio/bg/tanpura-loop.mp3" },
  { id: "rain", label: "వర్షం ధ్వని", icon: "🌧️", url: "/audio/bg/rain-loop.mp3" },
];

export const BACKGROUND_MUSIC_VOLUME = 0.12; // kept low so speech stays clear