"use client";

/**
 * components/JoinRoom.tsx
 *
 * Entry screen — name + room code enter చేయడానికి.
 * Create new room లేదా existing room join చేయడానికి.
 */

import React, { useState } from "react";
import { ref, get, set, serverTimestamp } from "firebase/database";
import { db }               from "@/lib/firebase";
import { createRoom, generateRoomCode, sendWelcomeMessage } from "@/lib/agents/roomAgent";

type LocationProp = { lat: number; lng: number; city?: string } | null;

interface Props {
  onJoined: (name: string, roomCode: string) => void;
  location: LocationProp;
}

export default function JoinRoom({ onJoined, location }: Props) {
  const [name,     setName]     = useState("");
  const [roomCode, setRoomCode] = useState("");
  const [mode,     setMode]     = useState<"choose" | "create" | "join">("choose");
  const [loading,  setLoading]  = useState(false);
  const [error,    setError]    = useState("");

  const handleCreate = async () => {
    if (!name.trim()) { setError("పేరు రాయండి"); return; }
    setLoading(true); setError("");
    try {
      const code = generateRoomCode();
      await createRoom(code, name.trim(), location);
      // Save to localStorage
      localStorage.setItem("chat_name", name.trim());
      localStorage.setItem("chat_room", code);
      onJoined(name.trim(), code);
    } catch {
      setError("Room create అవ్వలేదు. మళ్ళీ try చేయండి.");
    } finally { setLoading(false); }
  };

  const handleJoin = async () => {
    if (!name.trim())          { setError("పేరు రాయండి"); return; }
    if (roomCode.length !== 4) { setError("4 అక్షరాల room code రాయండి"); return; }
    setLoading(true); setError("");
    try {
      const snap = await get(ref(db, `rooms/${roomCode.toUpperCase()}`));
      if (!snap.exists()) { setError("Room కనపడలేదు. Code check చేయండి."); return; }
      // Add member
      await set(ref(db, `rooms/${roomCode.toUpperCase()}/members/${name.trim()}`), true);
      await sendWelcomeMessage(roomCode.toUpperCase(), name.trim());
      localStorage.setItem("chat_name", name.trim());
      localStorage.setItem("chat_room", roomCode.toUpperCase());
      onJoined(name.trim(), roomCode.toUpperCase());
    } catch {
      setError("Join అవ్వలేదు. మళ్ళీ try చేయండి.");
    } finally { setLoading(false); }
  };

  return (
    <div
      className="min-h-screen flex items-center justify-center px-4"
      style={{ background: "#fdf6ee" }}
    >
      <div className="w-full max-w-sm">

        {/* Header */}
        <div className="text-center mb-8">
          <div
            className="w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-4"
            style={{ background: "#4e342e" }}
          >
            <span className="text-2xl text-amber-200">🙏</span>
          </div>
          <h1 className="text-2xl font-bold text-[#3e2723]"> వాజసనేయీ సంధ్యావందనం</h1>
          <p className="text-sm text-[#8d6e63] mt-1">Private family chat room</p>
        </div>

        {/* Mode: Choose */}
        {mode === "choose" && (
          <div className="flex flex-col gap-3">
            <button
              onClick={() => setMode("create")}
              className="w-full py-4 rounded-2xl text-amber-200 font-semibold text-base transition active:scale-95"
              style={{ background: "#4e342e" }}
            >
              కొత్త room create చేయి
            </button>
            <button
              onClick={() => setMode("join")}
              className="w-full py-4 rounded-2xl font-semibold text-base border border-[#d7b89a] text-[#4e342e] bg-white transition active:scale-95"
            >
              Room లో join అవ్వు
            </button>
          </div>
        )}

        {/* Mode: Create */}
        {mode === "create" && (
          <div className="bg-white rounded-3xl border border-amber-100 px-5 py-6 flex flex-col gap-4">
            <h2 className="font-semibold text-[#4e342e] text-base">కొత్త room create చేయి</h2>

            <div>
              <label className="text-xs text-[#8d6e63] font-medium mb-1.5 block">మీ పేరు</label>
              <input
                value={name}
                onChange={e => { setName(e.target.value); setError(""); }}
                placeholder="పేరు రాయండి"
                className="w-full px-4 py-3 rounded-2xl border border-amber-200 bg-amber-50/30 text-[#3e2723] text-base outline-none focus:border-amber-400"
              />
            </div>

            {error && <p className="text-red-600 text-sm">{error}</p>}

            <button
              onClick={handleCreate}
              disabled={loading}
              className="w-full py-3.5 rounded-2xl text-amber-200 font-semibold transition active:scale-95 disabled:opacity-50"
              style={{ background: "#4e342e" }}
            >
              {loading ? "తయారవుతోంది..." : "Room create చేయి →"}
            </button>
            <button onClick={() => setMode("choose")} className="text-sm text-[#8d6e63] text-center">
              వెనక్కి వెళ్ళు
            </button>
          </div>
        )}

        {/* Mode: Join */}
        {mode === "join" && (
          <div className="bg-white rounded-3xl border border-amber-100 px-5 py-6 flex flex-col gap-4">
            <h2 className="font-semibold text-[#4e342e] text-base">Room లో join అవ్వు</h2>

            <div>
              <label className="text-xs text-[#8d6e63] font-medium mb-1.5 block">మీ పేరు</label>
              <input
                value={name}
                onChange={e => { setName(e.target.value); setError(""); }}
                placeholder="పేరు రాయండి"
                className="w-full px-4 py-3 rounded-2xl border border-amber-200 bg-amber-50/30 text-[#3e2723] text-base outline-none focus:border-amber-400"
              />
            </div>

            <div>
              <label className="text-xs text-[#8d6e63] font-medium mb-1.5 block">Room code (4 అక్షరాలు)</label>
              <input
                value={roomCode}
                onChange={e => { setRoomCode(e.target.value.toUpperCase().slice(0, 4)); setError(""); }}
                placeholder="VSV7"
                maxLength={4}
                className="w-full px-4 py-3 rounded-2xl border border-amber-200 bg-amber-50/30 text-[#3e2723] text-base font-mono tracking-widest text-center outline-none focus:border-amber-400 uppercase"
              />
            </div>

            {error && <p className="text-red-600 text-sm">{error}</p>}

            <button
              onClick={handleJoin}
              disabled={loading}
              className="w-full py-3.5 rounded-2xl text-amber-200 font-semibold transition active:scale-95 disabled:opacity-50"
              style={{ background: "#4e342e" }}
            >
              {loading ? "వెతుకుతున్నాం..." : "Join అవ్వు →"}
            </button>
            <button onClick={() => setMode("choose")} className="text-sm text-[#8d6e63] text-center">
              వెనక్కి వెళ్ళు
            </button>
          </div>
        )}

      </div>
    </div>
  );
}