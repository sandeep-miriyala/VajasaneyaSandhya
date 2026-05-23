"use client";

/**
 * app/chat/page.tsx
 *
 * Chat page — JoinRoom → ChatRoom flow.
 * localStorage తో session persist చేస్తుంది.
 */

import React, { useState, useEffect } from "react";
import JoinRoom from "@/components/JoinRoom";
import ChatRoom from "@/components/ChatRoom";

type LocationProp = { lat: number; lng: number; city?: string } | null;

const LOCATION_KEY = "vsv_location";

export default function ChatPage() {
  const [name,     setName]     = useState<string | null>(null);
  const [roomCode, setRoomCode] = useState<string | null>(null);
  const [location, setLocation] = useState<LocationProp>(null);

  // Load location + saved session
  useEffect(() => {
    // Location
    try {
      const saved = localStorage.getItem(LOCATION_KEY);
      if (saved) setLocation(JSON.parse(saved));
      else setLocation({ lat: 17.385, lng: 78.487, city: "హైదరాబాద్" });
    } catch {
      setLocation({ lat: 17.385, lng: 78.487, city: "హైదరాబాద్" });
    }

    // Saved session — auto-rejoin
    const savedName = localStorage.getItem("chat_name");
    const savedRoom = localStorage.getItem("chat_room");
    if (savedName && savedRoom) {
      setName(savedName);
      setRoomCode(savedRoom);
    }
  }, []);

  const handleJoined = (n: string, code: string) => {
    setName(n);
    setRoomCode(code);
  };

  const handleLeave = () => {
    localStorage.removeItem("chat_name");
    localStorage.removeItem("chat_room");
    setName(null);
    setRoomCode(null);
  };

  if (!name || !roomCode) {
    return <JoinRoom onJoined={handleJoined} location={location} />;
  }

  return (
    <ChatRoom
      name={name}
      roomCode={roomCode}
      location={location}
      onLeave={handleLeave}
    />
  );
}