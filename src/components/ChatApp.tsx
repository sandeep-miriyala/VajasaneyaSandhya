"use client";

import React, { useState, useEffect, useRef, useCallback } from "react";
import { ref, push, onValue, off, get, set, serverTimestamp } from "firebase/database";
import { db } from "@/lib/firebase";
import { calcForDate } from "@/components/PanchangaCard";

// ── MUI Icons only ────────────────────────────────────────────────────────────
import { ChatOutlined as ChatOutlinedIcon } from "../lib/yuktai-icons";
import { CloseOutlined as CloseOutlinedIcon } from "../lib/yuktai-icons";
import { SendOutlined as SendOutlinedIcon } from "../lib/yuktai-icons";
import { ArrowBackOutlined as ArrowBackOutlinedIcon } from "../lib/yuktai-icons";
import { CalendarTodayOutlined as CalendarTodayOutlinedIcon } from "../lib/yuktai-icons";
import { GroupsOutlined as GroupsOutlinedIcon } from "../lib/yuktai-icons";
import { AddCircleOutline as AddCircleOutlineIcon } from "../lib/yuktai-icons";
import { LoginOutlined as LoginOutlinedIcon } from "../lib/yuktai-icons";
import { ExitToAppOutlined as ExitToAppOutlinedIcon } from "../lib/yuktai-icons";
import { PersonOutlined as PersonOutlinedIcon } from "../lib/yuktai-icons";
import { ErrorOutlineOutlined as ErrorOutlineOutlinedIcon } from "../lib/yuktai-icons";

type LocationProp = { lat: number; lng: number; city?: string } | null;
const LOCATION_KEY = "vsv_location";

interface Message {
  id: string;
  sender: string;
  senderKey: string;
  type: "text" | "panchanga" | "system";
  text: string;
  panchanga?: {
    tithi: string; nakshatra: string; yoga: string;
    sunrise: string; sunset: string; rahuKaal: string;
  };
  timestamp: number;
}

const COLORS = [
  { bg:"#E1F5EE", text:"#085041" },
  { bg:"#EEEDFE", text:"#3C3489" },
  { bg:"#FAEEDA", text:"#633806" },
  { bg:"#E6F1FB", text:"#0C447C" },
  { bg:"#FAECE7", text:"#712B13" },
];

function avatarColor(name: string) {
  let h = 0;
  for (const c of name) h = (h * 31 + c.charCodeAt(0)) & 0xffff;
  return COLORS[h % COLORS.length];
}
function initials(name: string) { return name.trim().slice(0, 2); }
function fmtTime(ts: number) {
  if (!ts) return "";
  const d = new Date(ts);
  return `${String(d.getHours()).padStart(2,"0")}:${String(d.getMinutes()).padStart(2,"0")}`;
}
function genCode() {
  const c = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
  return Array.from({length:4}, () => c[Math.floor(Math.random()*c.length)]).join("");
}
function getPanchanga(location: LocationProp) {
  try {
    const now = new Date();
    const p = calcForDate(now, location?.lat, location?.lng);
    return { tithi:`${p.pakshaS} ${p.tithi}`, nakshatra:p.nak, yoga:p.yoga, sunrise:p.sunrise, sunset:p.sunset, rahuKaal:p.rahuKaal };
  } catch { return null; }
}

const QUICK = ["సంధ్య చేసాను ✓ 🙏","నమస్కారం 🙏","ధన్యవాదాలు","ఈరోజు పంచాంగం చూసాను"];

export default function ChatApp() {
  const [open,     setOpen]     = useState(false);
  const [view,     setView]     = useState<"join"|"chat">("join");
  const [joinMode, setJoinMode] = useState<"choose"|"create"|"enter">("choose");
  const [name,     setName]     = useState("");
  const [code,     setCode]     = useState("");
  const [roomCode, setRoomCode] = useState<string|null>(null);
  const [myName,   setMyName]   = useState<string|null>(null);
  const [messages, setMessages] = useState<Message[]>([]);
  const [input,    setInput]    = useState("");
  const [online,   setOnline]   = useState(1);
  const [loading,  setLoading]  = useState(false);
  const [err,      setErr]      = useState("");
  const [location, setLocation] = useState<LocationProp>(null);
  const [unread,   setUnread]   = useState(false);
  const [expiresAt, setExpiresAt] = useState<number|null>(null);
  const bottomRef = useRef<HTMLDivElement>(null);
  const inputRef  = useRef<HTMLInputElement>(null);

  useEffect(() => {
    // Step 1: saved location (from main page / pravarform)
    try {
      const s = localStorage.getItem(LOCATION_KEY);
      if (s) {
        setLocation(JSON.parse(s));
      } else if (navigator.geolocation) {
        // Step 2: browser geolocation — user actual location
        navigator.geolocation.getCurrentPosition(
          async (pos) => {
            const loc: LocationProp = { lat: pos.coords.latitude, lng: pos.coords.longitude };
            try {
              const r = await fetch(
                `https://nominatim.openstreetmap.org/reverse?lat=${loc.lat}&lon=${loc.lng}&format=json`
              );
              const d = await r.json();
              loc.city = d.address?.city || d.address?.town || d.address?.village || "";
            } catch {}
            setLocation(loc);
            localStorage.setItem(LOCATION_KEY, JSON.stringify(loc));
          },
          () => {
            // Step 3: permission denied → Hyderabad last fallback only
            setLocation({ lat: 17.385, lng: 78.487, city: "హైదరాబాద్" });
          }
        );
      } else {
        setLocation({ lat: 17.385, lng: 78.487, city: "హైదరాబాద్" });
      }
    } catch {
      setLocation({ lat: 17.385, lng: 78.487, city: "హైదరాబాద్" });
    }

    // Load saved chat session
    const n = localStorage.getItem("chat_name");
    const r = localStorage.getItem("chat_room");
    if (n && r) {
      setMyName(n); setRoomCode(r); setView("chat");
      // Load expiry time — async IIFE inside useEffect
      (async () => {
        try {
          const snap = await get(ref(db, `rooms/${r}`));
          if (snap.exists() && snap.val().expiresAt) {
            setExpiresAt(snap.val().expiresAt);
            const msLeft = snap.val().expiresAt - Date.now();
            if (msLeft > 0) {
              setTimeout(async () => {
                await set(ref(db, `rooms/${r}`), null);
                localStorage.removeItem("chat_name");
                localStorage.removeItem("chat_room");
                setMyName(null); setRoomCode(null); setView("join");
                setMessages([]); setJoinMode("choose");
              }, msLeft);
            }
          }
        } catch {}
      })();
    }
  }, []);

  useEffect(() => {
    if (!roomCode || view !== "chat") return;
    const msgsRef = ref(db, `rooms/${roomCode}/messages`);
    const memRef  = ref(db, `rooms/${roomCode}/members`);
    onValue(msgsRef, snap => {
      if (!snap.exists()) return;
      const list: Message[] = Object.entries(snap.val()).map(([id,v]:any) => ({id,...v}));
      list.sort((a,b) => (a.timestamp||0)-(b.timestamp||0));
      setMessages(list);
      if (!open) setUnread(true);
    });
    onValue(memRef, snap => { if (snap.exists()) setOnline(Object.keys(snap.val()).length); });
    return () => { off(msgsRef); off(memRef); };
  }, [roomCode, view, open]);

  useEffect(() => { if (open) setUnread(false); }, [open]);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior:"smooth" });
  }, [messages]);

  const createRoom = async () => {
    if (!name.trim()) { setErr("పేరు రాయండి"); return; }
    setLoading(true); setErr("");
    try {
      const c = genCode();
      const pan = getPanchanga(location);
      const expiresAt = Date.now() + 45 * 60 * 1000; // 45 minutes
      await set(ref(db, `rooms/${c}`), { code:c, createdBy:name.trim(), createdAt:serverTimestamp(), expiresAt, members:{[name.trim()]:true} });
      if (pan) await push(ref(db, `rooms/${c}/messages`), { sender:"సంధ్యా Agent", senderKey:"agent", type:"panchanga", text:"ఈరోజు పంచాంగం", panchanga:pan, timestamp:serverTimestamp() });
      await push(ref(db, `rooms/${c}/messages`), { sender:"సంధ్యా Agent", senderKey:"agent", type:"system", text:`${name.trim()} గారు room లో చేరారు 🙏`, timestamp:serverTimestamp() });
      localStorage.setItem("chat_name", name.trim());
      localStorage.setItem("chat_room", c);
      setMyName(name.trim()); setRoomCode(c); setView("chat");
    } catch { setErr("Error — మళ్ళీ try చేయండి"); }
    setLoading(false);
  };

  const joinRoom = async () => {
    if (!name.trim()) { setErr("పేరు రాయండి"); return; }
    if (code.length !== 4) { setErr("4 అక్షరాల code రాయండి"); return; }
    setLoading(true); setErr("");
    try {
      const snap = await get(ref(db, `rooms/${code.toUpperCase()}`));
      if (!snap.exists()) { setErr("Room కనపడలేదు"); setLoading(false); return; }
      // Check if room expired (45 minutes)
      const roomData = snap.val();
      if (roomData.expiresAt && Date.now() > roomData.expiresAt) {
        // Auto delete expired room
        await set(ref(db, `rooms/${code.toUpperCase()}`), null);
        setErr("Room expire అయింది (45 నిమిషాలు గడిచాయి)");
        setLoading(false);
        return;
      }
      await set(ref(db, `rooms/${code.toUpperCase()}/members/${name.trim()}`), true);
      await push(ref(db, `rooms/${code.toUpperCase()}/messages`), { sender:"సంధ్యా Agent", senderKey:"agent", type:"system", text:`${name.trim()} గారు room లో చేరారు 🙏`, timestamp:serverTimestamp() });
      localStorage.setItem("chat_name", name.trim());
      localStorage.setItem("chat_room", code.toUpperCase());
      setMyName(name.trim()); setRoomCode(code.toUpperCase()); setView("chat");
    } catch { setErr("Join అవ్వలేదు"); }
    setLoading(false);
  };

  const sendMsg = useCallback(async (text: string) => {
    if (!text.trim() || !roomCode || !myName) return;
    setInput("");
    await push(ref(db, `rooms/${roomCode}/messages`), { sender:myName, senderKey:myName, type:"text", text:text.trim(), timestamp:serverTimestamp() });
    inputRef.current?.focus();
  }, [roomCode, myName]);

  const leave = () => {
    localStorage.removeItem("chat_name"); localStorage.removeItem("chat_room");
    setMyName(null); setRoomCode(null); setView("join"); setMessages([]); setJoinMode("choose"); setName(""); setCode("");
  };

  return (
    <>
      <style>{`
        @keyframes chatSlideUp { from { opacity:0; transform:translateY(14px) scale(.97); } to { opacity:1; transform:none; } }
        .chat-popup { animation: chatSlideUp .2s ease-out; }
        .chat-msg   { animation: chatSlideUp .15s ease-out; }
      `}</style>

      {/* ── Floating chat button ── */}
      <button
        onClick={() => setOpen(o => !o)}
        aria-label={open ? "Chat మూసివేయి" : "కుటుంబ chat తెరవండి"}
        style={{ position:"fixed", bottom:"80px", right:"20px", zIndex:10001, width:"52px", height:"52px", borderRadius:"50%", background:"var(--nav-bg)", border:"none", cursor:"pointer", display:"flex", alignItems:"center", justifyContent:"center", boxShadow:"0 4px 16px var(--shadow)", transition:"transform .15s" }}
        onMouseEnter={e => (e.currentTarget.style.transform = "scale(1.1)")}
        onMouseLeave={e => (e.currentTarget.style.transform = "scale(1)")}
      >
        {open
          ? <CloseOutlinedIcon sx={{ color:"#fde68a", fontSize:22 }} />
          : <ChatOutlinedIcon  sx={{ color:"#fde68a", fontSize:22 }} />
        }
        {!open && (
          <span style={{ position:"absolute", top:"5px", right:"5px", width:"11px", height:"11px", borderRadius:"50%", background: unread ? "var(--error)" : "var(--success)", border:"2px solid var(--text-onNav)", transition:"background .3s" }}/>
        )}
      </button>

      {/* ── Popup ── */}
      {open && (
        <div className="chat-popup" style={{ position:"fixed", bottom:"144px", right:"16px", zIndex:10000, width:"min(360px,calc(100vw - 24px))", height:"min(540px,calc(100vh - 164px))", borderRadius:"20px", overflow:"hidden", boxShadow:"0 12px 40px var(--shadow)", display:"flex", flexDirection:"column", background:"var(--card-bg)" }}>

          {/* ══ JOIN VIEW ══ */}
          {view === "join" && (
            <div style={{ flex:1, display:"flex", flexDirection:"column", overflowY:"auto" }}>

              {/* Header */}
              <div style={{ background:"var(--nav-bg)", padding:"16px 16px 14px", flexShrink:0, display:"flex", alignItems:"center", gap:10 }}>
                <GroupsOutlinedIcon sx={{ color:"#fde68a", fontSize:24 }} />
                <div>
                  <p style={{ color:"#fde68a", fontSize:"15px", fontWeight:500, margin:0 }}>వాజసనేయీ సంధ్యావందనం</p>
                  <p style={{ color:"rgba(253,230,138,.6)", fontSize:"11px", margin:"2px 0 0" }}>సంధ్యావందనం చేయండి — చేయించండి — ఉపదేశించండి.</p>
                </div>
              </div>

              <div style={{ padding:"20px 16px", flex:1 }}>
                {joinMode === "choose" && (
                  <div style={{ display:"flex", flexDirection:"column", gap:10 }}>
                    <p style={{ fontSize:"13px", color:"#6d4c41", textAlign:"center", marginBottom:8 }}>Chat లో ఎలా చేరాలి?</p>

                    <button onClick={() => setJoinMode("create")}
                      style={{ padding:"14px 16px", borderRadius:"14px", background:"#4e342e", color:"#fde68a", border:"none", cursor:"pointer", fontSize:"14px", fontWeight:500, display:"flex", alignItems:"center", gap:10 }}>
                      <AddCircleOutlineIcon sx={{ fontSize:20 }} />
                      కొత్త సమూహం సృష్టించండి
                    </button>

                    <button onClick={() => setJoinMode("enter")}
                      style={{ padding:"14px 16px", borderRadius:"14px", background:"#fff", color:"#4e342e", border:"0.5px solid #d7b89a", cursor:"pointer", fontSize:"14px", fontWeight:500, display:"flex", alignItems:"center", gap:10 }}>
                      <LoginOutlinedIcon sx={{ fontSize:20, color:"#4e342e" }} />
                      సమూహం code తో join అవ్వు
                    </button>
                  </div>
                )}

                {(joinMode === "create" || joinMode === "enter") && (
                  <div style={{ display:"flex", flexDirection:"column", gap:12 }}>
                    <button onClick={() => { setJoinMode("choose"); setErr(""); }}
                      style={{ alignSelf:"flex-start", background:"none", border:"none", color:"#8d6e63", fontSize:"12px", cursor:"pointer", padding:0, display:"flex", alignItems:"center", gap:4 }}>
                      <ArrowBackOutlinedIcon sx={{ fontSize:15, color:"#8d6e63" }} />
                      వెనక్కి
                    </button>

                    <p style={{ fontSize:"14px", fontWeight:500, color:"#4e342e", margin:0 }}>
                      {joinMode === "create" ? "కొత్త సమూహం సృష్టించండి" : "సమూహం join అవ్వు"}
                    </p>

                    {/* Name input */}
                    <div>
                      <label style={{ fontSize:"11px", color:"#8d6e63", display:"flex", alignItems:"center", gap:4, marginBottom:5 }}>
                        <PersonOutlinedIcon sx={{ fontSize:14, color:"#8d6e63" }} />
                        మీ పేరు
                      </label>
                      <input value={name} onChange={e => { setName(e.target.value); setErr(""); }}
                        placeholder="పేరు రాయండి" maxLength={20}
                        style={{ width:"100%", padding:"10px 14px", borderRadius:"12px", border:"0.5px solid #d7b89a", background:"#fff9f3", fontSize:"14px", color:"#3e2723", outline:"none", boxSizing:"border-box" }}/>
                    </div>

                    {/* Room code input */}
                    {joinMode === "enter" && (
                      <div>
                        <label style={{ fontSize:"11px", color:"#8d6e63", display:"block", marginBottom:5 }}>Room code (4 అక్షరాలు)</label>
                        <input value={code} onChange={e => { setCode(e.target.value.toUpperCase().slice(0,4)); setErr(""); }}
                          placeholder="VSV7" maxLength={4}
                          style={{ width:"100%", padding:"10px 14px", borderRadius:"12px", border:"0.5px solid #d7b89a", background:"#fff9f3", fontSize:"20px", fontFamily:"monospace", letterSpacing:"10px", textAlign:"center", color:"#3e2723", outline:"none", boxSizing:"border-box" }}/>
                      </div>
                    )}

                    {/* Error */}
                    {err && (
                      <div style={{ display:"flex", alignItems:"center", gap:5, color:"#c62828" }}>
                        <ErrorOutlineOutlinedIcon sx={{ fontSize:15 }} />
                        <p style={{ fontSize:"12px", margin:0 }}>{err}</p>
                      </div>
                    )}

                    <button
                      onClick={joinMode === "create" ? createRoom : joinRoom}
                      disabled={loading}
                      style={{ padding:"13px 16px", borderRadius:"14px", background:"#4e342e", color:"#fde68a", border:"none", cursor:"pointer", fontSize:"14px", fontWeight:500, opacity:loading ? .6 : 1, display:"flex", alignItems:"center", justifyContent:"center", gap:8 }}>
                      {loading
                        ? "వేచి ఉండండి..."
                        : joinMode === "create"
                          ? <><AddCircleOutlineIcon sx={{ fontSize:18 }} /> Create చేయి</>
                          : <><LoginOutlinedIcon sx={{ fontSize:18 }} /> Join అవ్వు</>
                      }
                    </button>
                  </div>
                )}
              </div>
            </div>
          )}

          {/* ══ CHAT VIEW ══ */}
          {view === "chat" && roomCode && myName && (
            <div style={{ flex:1, display:"flex", flexDirection:"column", minHeight:0 }}>

              {/* Header */}
              <div style={{ background:"#3e2723", padding:"11px 14px", flexShrink:0, display:"flex", alignItems:"center", gap:10 }}>
                <div style={{ width:34, height:34, borderRadius:"50%", background:"#fde68a", display:"flex", alignItems:"center", justifyContent:"center", flexShrink:0 }}>
                  <GroupsOutlinedIcon sx={{ color:"#4e342e", fontSize:20 }} />
                </div>
                <div style={{ flex:1, minWidth:0 }}>
                  <p style={{ color:"#fde68a", fontSize:"13px", fontWeight:500, margin:0 }}>వాజసనేయీ సంధ్యావందనం</p>
                  <p style={{ color:"rgba(253,230,138,.55)", fontSize:"10px", margin:"1px 0 0", fontFamily:"monospace" }}>
                    {roomCode} · {online} online
                    {expiresAt && ` · ${Math.max(0, Math.round((expiresAt - Date.now()) / 60000))}మి మిగిలింది`}
                  </p>
                </div>
                <button onClick={leave}
                  style={{ background:"rgba(255,255,255,.1)", border:"none", color:"rgba(253,230,138,.8)", borderRadius:"8px", padding:"5px 8px", fontSize:"11px", cursor:"pointer", display:"flex", alignItems:"center", gap:3 }}>
                  <ExitToAppOutlinedIcon sx={{ fontSize:14, color:"rgba(253,230,138,.8)" }} />
                  leave
                </button>
              </div>

              {/* Messages */}
              <div style={{ flex:1, overflowY:"auto", padding:"10px 10px 6px", display:"flex", flexDirection:"column", gap:8, background:"#fdf6ee" }}>
                {messages.map(msg => {
                  const isMe = msg.senderKey === myName;

                  // System
                  if (msg.type === "system") return (
                    <div key={msg.id} style={{ textAlign:"center" }}>
                      <span style={{ fontSize:"10px", color:"#a1887f", background:"rgba(78,52,46,.07)", padding:"3px 10px", borderRadius:"20px" }}>{msg.text}</span>
                    </div>
                  );

                  // Panchanga card
                  if (msg.type === "panchanga" && msg.panchanga) return (
                    <div key={msg.id} className="chat-msg" style={{ display:"flex", gap:8, alignItems:"flex-end" }}>
                      <div style={{ display:"flex", flexDirection:"column", alignItems:"center", gap:2, flexShrink:0 }}>
                        <div style={{ width:28, height:28, borderRadius:"50%", background:"#fde68a", display:"flex", alignItems:"center", justifyContent:"center" }}>
                          <CalendarTodayOutlinedIcon sx={{ color:"#4e342e", fontSize:14 }} />
                        </div>
                        <span style={{ fontSize:"9px", color:"#a1887f" }}>agent</span>
                      </div>
                      <div style={{ flex:1, maxWidth:"82%" }}>
                        <div style={{ background:"#fff", border:"0.5px solid #e8d5c4", borderRadius:"12px 12px 12px 3px", overflow:"hidden" }}>
                          <div style={{ background:"#4e342e", padding:"6px 10px", display:"flex", gap:5, alignItems:"center" }}>
                            <CalendarTodayOutlinedIcon sx={{ color:"#fde68a", fontSize:13 }} />
                            <span style={{ color:"#fde68a", fontSize:"11px", fontWeight:500 }}>ఈరోజు పంచాంగం</span>
                          </div>
                          <div style={{ padding:"6px 10px" }}>
                            {[["తిధి",msg.panchanga.tithi],["నక్షత్రం",msg.panchanga.nakshatra],["సూర్యోదయం",msg.panchanga.sunrise],["రాహుకాలం",msg.panchanga.rahuKaal]].map(([l,v]) => (
                              <div key={l} style={{ display:"flex", justifyContent:"space-between", fontSize:"11px", padding:"2px 0", borderBottom:"0.5px solid #fdf6ee" }}>
                                <span style={{ color:"#8d6e63" }}>{l}</span>
                                <span style={{ color: l==="రాహుకాలం" ? "#c62828" : "#3e2723", fontWeight:500 }}>{v}</span>
                              </div>
                            ))}
                          </div>
                        </div>
                        <p style={{ fontSize:"9px", color:"#a1887f", margin:"2px 0 0 2px" }}>{fmtTime(msg.timestamp)}</p>
                      </div>
                    </div>
                  );

                  // Text message
                  const clr = avatarColor(msg.sender);
                  return (
                    <div key={msg.id} className="chat-msg" style={{ display:"flex", gap:8, alignItems:"flex-end", flexDirection: isMe ? "row-reverse" : "row" }}>
                      <div style={{ display:"flex", flexDirection:"column", alignItems:"center", gap:2, flexShrink:0 }}>
                        <div style={{ width:28, height:28, borderRadius:"50%", background: isMe ? "#fde68a" : clr.bg, display:"flex", alignItems:"center", justifyContent:"center", fontSize:"11px", fontWeight:500, color: isMe ? "#4e342e" : clr.text }}>
                          {initials(msg.sender)}
                        </div>
                        <span style={{ fontSize:"9px", color:"#a1887f", maxWidth:36, textAlign:"center", overflow:"hidden", textOverflow:"ellipsis", whiteSpace:"nowrap" }}>
                          {isMe ? "నేను" : msg.sender}
                        </span>
                      </div>
                      <div style={{ display:"flex", flexDirection:"column", alignItems: isMe ? "flex-end" : "flex-start", maxWidth:"72%" }}>
                        <div style={{ padding:"8px 11px", borderRadius: isMe ? "12px 12px 3px 12px" : "12px 12px 12px 3px", fontSize:"12px", lineHeight:1.5, background: isMe ? "#3e2723" : "#fff", color: isMe ? "#fde68a" : "#3e2723", border: isMe ? "none" : "0.5px solid #e8d5c4" }}>
                          {msg.text}
                        </div>
                        <p style={{ fontSize:"9px", color:"#a1887f", margin:"2px 0 0" }}>{fmtTime(msg.timestamp)}</p>
                      </div>
                    </div>
                  );
                })}
                <div ref={bottomRef}/>
              </div>

              {/* Quick buttons */}
              <div style={{ padding:"6px 10px 4px", display:"flex", gap:5, overflowX:"auto", background:"#fdf6ee", flexShrink:0 }}>
                {QUICK.map(q => (
                  <button key={q} onClick={() => sendMsg(q)}
                    style={{ flexShrink:0, padding:"5px 10px", borderRadius:"16px", border:"0.5px solid #d7b89a", background:"#fff", color:"#4e342e", fontSize:"10px", fontWeight:500, cursor:"pointer", whiteSpace:"nowrap" }}>
                    {q}
                  </button>
                ))}
              </div>

              {/* Input bar */}
              <div style={{ padding:"8px 10px", display:"flex", gap:8, alignItems:"center", background:"#fdf6ee", borderTop:"0.5px solid #e8d5c4", flexShrink:0 }}>
                <input
                  ref={inputRef}
                  value={input}
                  onChange={e => setInput(e.target.value)}
                  onKeyDown={e => { if (e.key === "Enter" && !e.shiftKey) { e.preventDefault(); sendMsg(input); }}}
                  placeholder="Message రాయండి..."
                  style={{ flex:1, padding:"9px 14px", borderRadius:"20px", border:"0.5px solid #d7b89a", background:"#fff", fontSize:"13px", color:"#3e2723", outline:"none" }}
                />
                <button onClick={() => sendMsg(input)} disabled={!input.trim()}
                  style={{ width:38, height:38, borderRadius:"50%", background:"#4e342e", border:"none", cursor:"pointer", display:"flex", alignItems:"center", justifyContent:"center", flexShrink:0, opacity: input.trim() ? 1 : .4 }}
                  aria-label="పంపు">
                  <SendOutlinedIcon sx={{ color:"#fde68a", fontSize:18 }} />
                </button>
              </div>

            </div>
          )}
        </div>
      )}
    </>
  );
}