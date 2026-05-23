"use client";

/**
 * components/ChatRoom.tsx
 *
 * Unique Sandhya chat UI:
 *  - Left side: avatar circle (initials) + name below — not WhatsApp style
 *  - Top: agent strip — sandhya time + minutes left
 *  - Panchanga card: agent automatically shares
 *  - Quick buttons: one-tap messages
 *  - Real-time: Firebase onValue listener
 */

import React, { useState, useEffect, useRef, useCallback } from "react";
import { ref, push, onValue, serverTimestamp, off } from "firebase/database";
import { db }                from "@/lib/firebase";
import { getSandhyaStrip }  from "@/lib/agents/roomAgent";

type LocationProp = { lat: number; lng: number; city?: string } | null;

interface Message {
  id:        string;
  sender:    string;
  senderKey: string;
  type:      "text" | "panchanga" | "system";
  text:      string;
  panchanga?: {
    tithi: string; nakshatra: string; yoga: string;
    sunrise: string; sunset: string; rahuKaal: string;
    varjyam: string; samvatsara: string; sandhya: string;
  };
  timestamp: number;
}

interface Props {
  name:     string;
  roomCode: string;
  location: LocationProp;
  onLeave:  () => void;
}

// ── Color per user — deterministic ───────────────────────────────────────────
const AVATAR_COLORS = [
  { bg: "#E1F5EE", text: "#085041" },
  { bg: "#EEEDFE", text: "#3C3489" },
  { bg: "#FAEEDA", text: "#633806" },
  { bg: "#E6F1FB", text: "#0C447C" },
  { bg: "#FAECE7", text: "#712B13" },
];

function getAvatarColor(name: string) {
  let hash = 0;
  for (const c of name) hash = (hash * 31 + c.charCodeAt(0)) & 0xffff;
  return AVATAR_COLORS[hash % AVATAR_COLORS.length];
}

function getInitials(name: string): string {
  return name.trim().slice(0, 2);
}

function fmtTime(ts: number): string {
  if (!ts) return "";
  const d  = new Date(ts);
  const hh = String(d.getHours()).padStart(2, "0");
  const mm = String(d.getMinutes()).padStart(2, "0");
  return `${hh}:${mm}`;
}

// ── Quick messages ────────────────────────────────────────────────────────────
const QUICK = [
  { label: "సంధ్య చేసాను ✓", text: "సంధ్య చేసాను ✓ 🙏" },
  { label: "పంచాంగం చూసాను", text: "ఈరోజు పంచాంగం చూసాను" },
  { label: "నమస్కారం",        text: "నమస్కారం 🙏" },
  { label: "ధన్యవాదాలు",      text: "ధన్యవాదాలు 🙏" },
];

export default function ChatRoom({ name, roomCode, location, onLeave }: Props) {
  const [messages,  setMessages]  = useState<Message[]>([]);
  const [input,     setInput]     = useState("");
  const [strip,     setStrip]     = useState({ label: "", minutesLeft: 0, active: false });
  const [online,    setOnline]    = useState(1);
  const bottomRef = useRef<HTMLDivElement>(null);
  const inputRef  = useRef<HTMLInputElement>(null);

  // Load sandhya strip + refresh every 60s
  useEffect(() => {
    const update = () => setStrip(getSandhyaStrip(location));
    update();
    const t = setInterval(update, 60_000);
    return () => clearInterval(t);
  }, [location]);

  // Firebase real-time listener
  useEffect(() => {
    const msgsRef = ref(db, `rooms/${roomCode}/messages`);
    const unsub   = onValue(msgsRef, snap => {
      if (!snap.exists()) return;
      const data = snap.val();
      const list: Message[] = Object.entries(data).map(([id, v]: any) => ({
        id, ...v,
      }));
      list.sort((a, b) => (a.timestamp || 0) - (b.timestamp || 0));
      setMessages(list);
    });
    return () => off(msgsRef);
  }, [roomCode]);

  // Firebase members count
  useEffect(() => {
    const memRef = ref(db, `rooms/${roomCode}/members`);
    const unsub  = onValue(memRef, snap => {
      if (snap.exists()) setOnline(Object.keys(snap.val()).length);
    });
    return () => off(memRef);
  }, [roomCode]);

  // Auto scroll to bottom
  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  const sendMessage = useCallback(async (text: string) => {
    const trimmed = text.trim();
    if (!trimmed) return;
    setInput("");
    try {
      await push(ref(db, `rooms/${roomCode}/messages`), {
        sender:    name,
        senderKey: name,
        type:      "text",
        text:      trimmed,
        timestamp: serverTimestamp(),
      });
    } catch (e) {
      console.error("send failed:", e);
    }
    inputRef.current?.focus();
  }, [name, roomCode]);

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      sendMessage(input);
    }
  };

  return (
    <div
      className="min-h-screen flex flex-col"
      style={{ background: "#fdf6ee", maxWidth: "640px", margin: "0 auto" }}
    >

      {/* ── Room header ── */}
      <div
        className="px-4 py-3 flex items-center gap-3 flex-shrink-0"
        style={{ background: "#3e2723" }}
      >
        <div
          className="w-10 h-10 rounded-full flex items-center justify-center flex-shrink-0"
          style={{ background: "#fde68a" }}
        >
          <span className="text-[#4e342e] text-lg">🙏</span>
        </div>
        <div className="flex-1 min-w-0">
          <p className="text-amber-200 font-semibold text-sm leading-tight">సంధ్యా కుటుంబం</p>
          <p className="text-amber-300/60 text-xs font-mono mt-0.5">
            room · {roomCode} · {online} online
          </p>
        </div>
        <button
          onClick={onLeave}
          className="text-amber-300/60 hover:text-amber-200 transition text-xs px-2 py-1 rounded-lg border border-amber-300/20"
        >
          leave
        </button>
      </div>

      {/* ── Agent sandhya strip ── */}
      {strip.active && (
        <div
          className="px-4 py-2 flex items-center gap-3 flex-shrink-0"
          style={{ background: "#4e342e" }}
        >
          <span className="text-amber-300 text-sm">☀️</span>
          <p className="text-amber-200 text-xs flex-1">
            {strip.label} — {strip.minutesLeft} నిమిషాలు మిగిలాయి
          </p>
          <span
            className="text-xs px-2 py-0.5 rounded"
            style={{ background: "rgba(253,230,138,0.15)", color: "#fde68a" }}
          >
            agent
          </span>
        </div>
      )}

      {/* ── Messages ── */}
      <div className="flex-1 overflow-y-auto px-3 py-4 flex flex-col gap-3">
        {messages.length === 0 && (
          <p className="text-center text-xs text-[#a1887f] py-8">
            Messages లోడ్ అవుతున్నాయి...
          </p>
        )}

        {messages.map(msg => {

          const isMe     = msg.senderKey === name;
          const isAgent  = msg.senderKey === "agent";
          const isSystem = msg.type      === "system";

          // System message
          if (isSystem) return (
            <div key={msg.id} className="text-center">
              <span
                className="text-xs px-3 py-1 rounded-full"
                style={{ background: "rgba(78,52,46,0.08)", color: "#8d6e63" }}
              >
                {msg.text}
              </span>
            </div>
          );

          // Panchanga card (from agent)
          if (msg.type === "panchanga" && msg.panchanga) {
            return (
              <div key={msg.id} className="flex items-end gap-3">
                {/* Left avatar */}
                <div className="flex flex-col items-center gap-1 flex-shrink-0">
                  <div
                    className="w-8 h-8 rounded-full flex items-center justify-center text-xs font-semibold"
                    style={{ background: "#fde68a", color: "#4e342e" }}
                  >
                    🙏
                  </div>
                  <span className="text-[9px] text-[#a1887f] text-center w-8 leading-tight">
                    agent
                  </span>
                </div>
                {/* Card */}
                <div className="flex-1 max-w-xs">
                  <div
                    className="rounded-2xl rounded-bl-sm border overflow-hidden"
                    style={{ background: "#fff", borderColor: "#e8d5c4" }}
                  >
                    <div
                      className="px-3 py-2 flex items-center gap-2"
                      style={{ background: "#4e342e" }}
                    >
                      <span className="text-amber-300 text-xs">📅</span>
                      <span className="text-amber-200 text-xs font-semibold">
                        ఈరోజు పంచాంగం
                      </span>
                    </div>
                    <div className="px-3 py-2 space-y-1">
                      {[
                        ["తిధి",      msg.panchanga.tithi],
                        ["నక్షత్రం",   msg.panchanga.nakshatra],
                        ["యోగం",      msg.panchanga.yoga],
                        ["సూర్యోదయం", msg.panchanga.sunrise],
                        ["రాహుకాలం",  msg.panchanga.rahuKaal],
                      ].map(([l, v]) => (
                        <div key={l} className="flex justify-between text-xs border-b border-amber-50 pb-0.5">
                          <span className="text-[#8d6e63]">{l}</span>
                          <span
                            className="font-semibold"
                            style={{ color: l === "రాహుకాలం" ? "#c62828" : "#3e2723" }}
                          >
                            {v}
                          </span>
                        </div>
                      ))}
                    </div>
                    {msg.panchanga.sandhya && (
                      <div
                        className="px-3 py-1.5 text-xs font-semibold"
                        style={{ background: "#fdf0e6", color: "#4e342e" }}
                      >
                        ☀️ {msg.panchanga.sandhya}
                      </div>
                    )}
                  </div>
                  <p className="text-[9px] text-[#a1887f] mt-1 pl-1">
                    {fmtTime(msg.timestamp)} · agent పంపింది
                  </p>
                </div>
              </div>
            );
          }

          // Regular text message
          const color = getAvatarColor(msg.sender);

          if (isMe) {
            return (
              <div key={msg.id} className="flex items-end gap-3 flex-row-reverse">
                {/* Right avatar (me) */}
                <div className="flex flex-col items-center gap-1 flex-shrink-0">
                  <div
                    className="w-8 h-8 rounded-full flex items-center justify-center text-xs font-semibold"
                    style={{ background: "#fde68a", color: "#4e342e" }}
                  >
                    {getInitials(name)}
                  </div>
                  <span className="text-[9px] text-[#a1887f] text-center w-10 leading-tight truncate">
                    నేను
                  </span>
                </div>
                {/* Bubble */}
                <div className="flex flex-col items-end max-w-[72%]">
                  <div
                    className="px-3 py-2 rounded-2xl rounded-br-sm text-sm leading-relaxed"
                    style={{ background: "#3e2723", color: "#fde68a" }}
                  >
                    {msg.text}
                  </div>
                  <p className="text-[9px] text-[#a1887f] mt-1 pr-1">{fmtTime(msg.timestamp)}</p>
                </div>
              </div>
            );
          }

          // Other user
          return (
            <div key={msg.id} className="flex items-end gap-3">
              {/* Left avatar */}
              <div className="flex flex-col items-center gap-1 flex-shrink-0">
                <div
                  className="w-8 h-8 rounded-full flex items-center justify-center text-xs font-semibold"
                  style={{ background: color.bg, color: color.text }}
                >
                  {getInitials(msg.sender)}
                </div>
                <span className="text-[9px] text-[#a1887f] text-center w-10 leading-tight truncate">
                  {msg.sender}
                </span>
              </div>
              {/* Bubble */}
              <div className="flex flex-col max-w-[72%]">
                <div
                  className="px-3 py-2 rounded-2xl rounded-bl-sm text-sm leading-relaxed border"
                  style={{ background: "#fff", borderColor: "#e8d5c4", color: "#3e2723" }}
                >
                  {msg.text}
                </div>
                <p className="text-[9px] text-[#a1887f] mt-1 pl-1">{fmtTime(msg.timestamp)}</p>
              </div>
            </div>
          );
        })}

        <div ref={bottomRef} />
      </div>

      {/* ── Quick buttons ── */}
      <div className="px-3 pb-2 flex gap-2 overflow-x-auto flex-shrink-0">
        {QUICK.map(q => (
          <button
            key={q.label}
            onClick={() => sendMessage(q.text)}
            className="flex-shrink-0 text-xs px-3 py-1.5 rounded-full border transition active:scale-95"
            style={{
              background: "#fff",
              borderColor: "#d7b89a",
              color: "#4e342e",
            }}
          >
            {q.label}
          </button>
        ))}
      </div>

      {/* ── Input bar ── */}
      <div
        className="px-3 py-3 flex items-center gap-2 flex-shrink-0"
        style={{ background: "#fdf6ee", borderTop: "0.5px solid #e8d5c4" }}
      >
        <div
          className="flex-1 flex items-center gap-2 rounded-2xl px-4 py-2.5 border"
          style={{ background: "#fff", borderColor: "#e8d5c4" }}
        >
          <input
            ref={inputRef}
            value={input}
            onChange={e => setInput(e.target.value)}
            onKeyDown={handleKeyDown}
            placeholder="మీ message రాయండి..."
            className="flex-1 text-sm text-[#3e2723] outline-none bg-transparent placeholder:text-[#c5a48a]"
          />
        </div>
        <button
          onClick={() => sendMessage(input)}
          disabled={!input.trim()}
          className="w-10 h-10 rounded-full flex items-center justify-center flex-shrink-0 transition active:scale-95 disabled:opacity-40"
          style={{ background: "#4e342e" }}
          aria-label="పంపు"
        >
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#fde68a" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <path d="M22 2L11 13M22 2L15 22L11 13L2 9L22 2Z"/>
          </svg>
        </button>
      </div>

    </div>
  );
}