"use client";

// src/components/SandhyaDashboard.jsx
// Uses <PanchangaCard /> standalone component

import { useState, useEffect, useCallback } from "react";
import PanchangaCard from "@/components/PanchangaCard";

const STORAGE = { LOG: "vsv_log", LOCATION: "vsv_location" };
const SANDHYAS = [
  { id: "pratah",    label: "ప్రాతః",      icon: "🌄" },
  { id: "madhyahna", label: "మాధ్యాహ్నం", icon: "☀️" },
  { id: "sayam",     label: "సాయం",       icon: "🌅" },
];
const DAYS_TE = ["ఆది","సోమ","మంగళ","బుధ","గురు","శుక్ర","శని"];

const ls = {
  get: (k, fb=null) => { try { const v=localStorage.getItem(k); return v?JSON.parse(v):fb; } catch { return fb; } },
  set: (k, v) => { try { localStorage.setItem(k,JSON.stringify(v)); } catch {} },
};
const toKey = d => d.toISOString().slice(0,10);
const today = () => new Date();

function getStreak(log) {
  let streak=0, d=new Date();
  while (log[toKey(d)]) { streak++; d.setDate(d.getDate()-1); }
  return streak;
}
function getLast84Days() {
  const days=[], d=new Date();
  for(let i=83;i>=0;i--) { const dd=new Date(d); dd.setDate(d.getDate()-i); days.push(dd); }
  return days;
}

async function fetchSunTimes(lat, lng) {
  const res=await fetch(`https://api.sunrisesunset.io/json?lat=${lat}&lng=${lng}&formatted=0`);
  const data=await res.json();
  if(data.status!=="OK") throw new Error("API error");
  return { sunrise:data.results.sunrise, sunset:data.results.sunset, solar_noon:data.results.solar_noon, day_length:data.results.day_length };
}

function formatTime12(isoTime) {
  if(!isoTime) return "--:--";
  return new Date(isoTime).toLocaleTimeString("te-IN",{hour:"2-digit",minute:"2-digit",hour12:true});
}

async function requestNotifPermission() {
  if(!("Notification" in window)) return "unsupported";
  if(Notification.permission==="granted") return "granted";
  return await Notification.requestPermission();
}
function sendNotif(title,body) {
  if(Notification.permission!=="granted") return;
  new Notification(title,{body,icon:"/icons/LogoStand.png",badge:"/icons/LogoStand.png"});
}
function scheduleNotif(label,timeStr,minutesBefore) {
  if(!timeStr||Notification.permission!=="granted") return;
  const d=new Date(timeStr); d.setMinutes(d.getMinutes()-minutesBefore);
  const delay=d-new Date(); if(delay<=0) return;
  setTimeout(()=>sendNotif(`🙏 ${label} సంధ్యావందనం`,`${minutesBefore} నిమిషాల్లో సమయం!`),delay);
}

// ── Sun Card ──────────────────────────────────
function SunCard({ sunTimes, location, onLocate, loading }) {
  return (
    <div className="rounded-3xl overflow-hidden shadow-xl"
      style={{ background:"linear-gradient(135deg, var(--nav-bg) 0%, var(--link) 40%, var(--focus-ring) 100%)" }}>
      <div className="px-6 pt-6 pb-4">
        <div className="flex items-center justify-between mb-4">
          <div>
            <h2 className="text-white font-bold text-lg">సంధ్యా సమయాలు</h2>
            {location && <p className="text-purple-200 text-xs mt-0.5">📍 {location.city||`${location.lat.toFixed(2)}°, ${location.lng.toFixed(2)}°`}</p>}
          </div>
          <button onClick={onLocate} disabled={loading}
            className="rounded-2xl bg-white/20 hover:bg-white/30 px-4 py-2 text-white text-xs font-semibold transition">
            {loading?"⏳":"📍 నా స్థానం"}
          </button>
        </div>
        {sunTimes ? (
          <div className="grid grid-cols-3 gap-3">
            {[
              {icon:"🌄",label:"ప్రాతః",      time:formatTime12(sunTimes.sunrise),    sub:"సూర్యోదయం"},
              {icon:"☀️",label:"మాధ్యాహ్నం", time:formatTime12(sunTimes.solar_noon), sub:"మధ్యాహ్నం"},
              {icon:"🌅",label:"సాయం",       time:formatTime12(sunTimes.sunset),     sub:"సూర్యాస్తమయం"},
            ].map(s=>(
              <div key={s.label} className="rounded-2xl bg-white/10 backdrop-blur p-3 text-center">
                <div className="text-2xl mb-1">{s.icon}</div>
                <div className="text-white font-bold text-sm">{s.time}</div>
                <div className="text-purple-200 text-xs">{s.sub}</div>
              </div>
            ))}
          </div>
        ) : (
          <div className="text-center py-6 text-purple-200 text-sm">📍 స్థానం తెలిపితే సమయాలు చూపిస్తాం</div>
        )}
      </div>
      {sunTimes?.day_length && (
        <div className="px-6 pb-5">
          <div className="flex justify-between text-purple-200 text-xs mb-1">
            <span>పగలు నిడివి</span><span>{sunTimes.day_length}</span>
          </div>
          <div className="h-1.5 rounded-full bg-white/20">
            <div className="h-full rounded-full bg-gradient-to-r from-amber-400 to-orange-400" style={{width:"60%"}} />
          </div>
        </div>
      )}
    </div>
  );
}

// ── Streak Card ───────────────────────────────
function StreakCard({ streak, todayDone, sandhyasDone, onMark }) {
  const milestones=[7,21,30,51,108];
  const next=milestones.find(m=>m>streak)||108;
  const pct=Math.min((streak/next)*100,100);
  return (
    <div className="rounded-3xl bg-white border border-orange-100 shadow-lg p-5">
      <div className="flex items-center justify-between mb-4">
        <div>
          <h2 className="font-bold text-gray-800 text-base">సాధన Streak</h2>
          <p className="text-gray-400 text-xs">వరుసగా చేసిన రోజులు</p>
        </div>
        <div className="text-right">
          <div className="text-4xl font-black text-orange-500">{streak}</div>
          <div className="text-xs text-gray-400">రోజులు 🔥</div>
        </div>
      </div>
      <div className="mb-4">
        <div className="flex justify-between text-xs text-gray-400 mb-1">
          <span>లక్ష్యం: {next} రోజులు</span><span>{streak}/{next}</span>
        </div>
        <div className="h-2 rounded-full bg-orange-100">
          <div className="h-full rounded-full bg-gradient-to-r from-orange-400 to-amber-400 transition-all duration-700" style={{width:`${pct}%`}} />
        </div>
      </div>
      <div className="grid grid-cols-3 gap-2 mb-4">
        {SANDHYAS.map(s=>(
          <button key={s.id} onClick={()=>onMark(s.id)}
            className={`rounded-2xl py-3 text-center transition-all ${sandhyasDone[s.id]?"bg-green-500 text-white shadow-md":"bg-gray-50 text-gray-400 hover:bg-orange-50"}`}>
            <div className="text-xl">{s.icon}</div>
            <div className="text-xs font-semibold mt-0.5">{s.label}</div>
            {sandhyasDone[s.id]&&<div className="text-xs">✓</div>}
          </button>
        ))}
      </div>
      {todayDone&&(
        <div className="rounded-2xl bg-green-50 border border-green-200 p-3 text-center">
          <span className="text-green-700 text-sm font-semibold">🙏 ఈరోజు సంధ్యావందనం పూర్తయింది!</span>
        </div>
      )}
    </div>
  );
}

// ── Heatmap Card ──────────────────────────────
function HeatmapCard({ log }) {
  const days=getLast84Days(), weeks=[];
  for(let i=0;i<days.length;i+=7) weeks.push(days.slice(i,i+7));
  const getColor=d=>{
    const entry=log[toKey(d)]; if(!entry) return "var(--bg-subtle)";
    const count=Object.values(entry).filter(Boolean).length;
    return count>=3?"var(--success)":count===2?"color-mix(in srgb, var(--success) 70%, var(--success-bg))":count===1?"color-mix(in srgb, var(--success) 35%, var(--success-bg))":"var(--bg-subtle)";
  };
  const t=toKey(today());
  return (
    <div className="rounded-3xl bg-white border border-gray-100 shadow-lg p-5">
      <div className="flex items-center justify-between mb-4">
        <div>
          <h2 className="font-bold text-gray-800 text-base">సాధన Calendar</h2>
          <p className="text-gray-400 text-xs">గత 12 వారాలు</p>
        </div>
        <div className="flex gap-1 items-center text-xs text-gray-400">
          <span>తక్కువ</span>
          {["#f3f4f6","#bbf7d0","#4ade80","#16a34a"].map(c=><div key={c} className="w-3 h-3 rounded-sm" style={{background:c}}/>)}
          <span>ఎక్కువ</span>
        </div>
      </div>
      <div className="flex gap-1">
        <div className="grid grid-rows-7 gap-1 mr-1">
          {DAYS_TE.map(d=><div key={d} className="text-xs text-gray-300 w-4 text-right h-3 leading-3">{d[0]}</div>)}
        </div>
        <div className="flex gap-1 overflow-x-auto">
          {weeks.map((week,wi)=>(
            <div key={wi} className="flex flex-col gap-1">
              {week.map((d,di)=>(
                <div key={di} title={toKey(d)} className="w-3 h-3 rounded-sm hover:scale-125 transition-transform cursor-default"
                  style={{background:getColor(d),outline:toKey(d)===t?"2px solid #f97316":"none",outlineOffset:"1px"}}/>
              ))}
            </div>
          ))}
        </div>
      </div>
      <div className="flex gap-4 mt-3 text-xs text-gray-400">
        <span>🟩 మూడూ</span><span>🟨 రెండు</span><span>⬜ ఒకటి/లేదు</span>
      </div>
    </div>
  );
}

// ── Notif Card ────────────────────────────────
function NotifCard({ sunTimes, permission, onRequestPermission }) {
  const [remind,setRemind]=useState({pratah:15,madhyahna:15,sayam:15});
  const [scheduled,setScheduled]=useState(false);
  const handleSchedule=()=>{
    if(!sunTimes) return;
    scheduleNotif("ప్రాతః",sunTimes.sunrise,remind.pratah);
    scheduleNotif("మాధ్యాహ్నం",sunTimes.solar_noon,remind.madhyahna);
    scheduleNotif("సాయం",sunTimes.sunset,remind.sayam);
    setScheduled(true); setTimeout(()=>setScheduled(false),3000);
  };
  return (
    <div className="rounded-3xl bg-white border border-violet-100 shadow-lg p-5">
      <h2 className="font-bold text-gray-800 text-base mb-1">🔔 నోటిఫికేషన్లు</h2>
      <p className="text-gray-400 text-xs mb-4">సంధ్యాకు ముందే హెచ్చరిక పొందండి</p>
      {permission!=="granted"?(
        <button onClick={onRequestPermission}
          className="w-full rounded-2xl py-3 bg-violet-600 text-white font-semibold text-sm hover:bg-violet-700 transition">
          🔔 అనుమతి ఇవ్వండి
        </button>
      ):(
        <div className="space-y-3">
          {[
            {id:"pratah",    label:"🌄 ప్రాతః",      time:formatTime12(sunTimes?.sunrise)},
            {id:"madhyahna", label:"☀️ మాధ్యాహ్నం", time:formatTime12(sunTimes?.solar_noon)},
            {id:"sayam",     label:"🌅 సాయం",       time:formatTime12(sunTimes?.sunset)},
          ].map(s=>(
            <div key={s.id} className="flex items-center justify-between bg-gray-50 rounded-2xl px-4 py-2.5">
              <div>
                <span className="text-sm font-semibold text-gray-700">{s.label}</span>
                <span className="ml-2 text-xs text-gray-400">{s.time}</span>
              </div>
              <select value={remind[s.id]} onChange={e=>setRemind(p=>({...p,[s.id]:Number(e.target.value)}))}
                className="text-xs rounded-xl border border-gray-200 px-2 py-1 text-gray-600 focus:outline-none">
                {[5,10,15,30].map(v=><option key={v} value={v}>{v} నిమి ముందు</option>)}
              </select>
            </div>
          ))}
          <button onClick={handleSchedule} disabled={!sunTimes}
            className="w-full rounded-2xl py-3 font-semibold text-sm text-white hover:opacity-90 disabled:opacity-40 transition"
            style={{background:"linear-gradient(135deg,#7c3aed,#c2410c)"}}>
            {scheduled?"✅ సెట్ చేశాం!":"🙏 రిమైండర్లు సెట్ చేయండి"}
          </button>
          <button onClick={()=>sendNotif("🙏 Test","సంధ్యావందనం Test నోటిఫికేషన్")}
            className="w-full rounded-2xl py-2 text-xs text-violet-600 border border-violet-200 hover:bg-violet-50 transition">
            Test Notification పంపు
          </button>
        </div>
      )}
    </div>
  );
}

// ══════════════════════════════════════════
// MAIN DASHBOARD
// ══════════════════════════════════════════
export default function SandhyaDashboard() {
  const [sunTimes,   setSunTimes]   = useState(null);
  const [location,   setLocation]   = useState(null);
  const [loading,    setLoading]    = useState(false);
  const [log,        setLog]        = useState({});
  const [permission, setPermission] = useState("default");
  const [srDate,     setSrDate]     = useState(null);
  const [ssDate,     setSsDate]     = useState(null);

  useEffect(()=>{
    setLocation(ls.get(STORAGE.LOCATION));
    setLog(ls.get(STORAGE.LOG,{}));
    if("Notification" in window) setPermission(Notification.permission);
  },[]);

  useEffect(()=>{
    if(!location) return;
    fetchSunTimes(location.lat,location.lng).then(st=>{
      setSunTimes(st);
      if(st?.sunrise) setSrDate(new Date(st.sunrise));
      if(st?.sunset)  setSsDate(new Date(st.sunset));
    }).catch(()=>{});
  },[location]);

  const todayKey=toKey(today()), todayLog=log[todayKey]||{};
  const sandhyasDone={pratah:!!todayLog.pratah,madhyahna:!!todayLog.madhyahna,sayam:!!todayLog.sayam};
  const todayDone=Object.values(sandhyasDone).every(Boolean);
  const streak=getStreak(log), totalDays=Object.keys(log).length;
  const completeDays=Object.values(log).filter(e=>e.pratah&&e.madhyahna&&e.sayam).length;

  const handleLocate=useCallback(()=>{
    if(!navigator.geolocation) return;
    setLoading(true);
    navigator.geolocation.getCurrentPosition(async pos=>{
      const loc={lat:pos.coords.latitude,lng:pos.coords.longitude};
      try {
        const r=await fetch(`https://nominatim.openstreetmap.org/reverse?lat=${loc.lat}&lon=${loc.lng}&format=json`);
        const d=await r.json();
        loc.city=d.address?.city||d.address?.town||d.address?.village||"";
      } catch {}
      setLocation(loc); ls.set(STORAGE.LOCATION,loc); setLoading(false);
    },()=>setLoading(false));
  },[]);

  const handleMark=useCallback(id=>{
    setLog(prev=>{
      const updated={...prev,[todayKey]:{...(prev[todayKey]||{}),[id]:!prev[todayKey]?.[id]}};
      ls.set(STORAGE.LOG,updated); return updated;
    });
  },[todayKey]);

  return (
    <div className="min-h-screen py-6 px-4"
      style={{background:"linear-gradient(160deg,#fdf4ff 0%,#fff7ed 50%,#f0fdf4 100%)"}}>
      <div className="max-w-md mx-auto space-y-4">

        {/* Header */}
        <div className="text-center py-2">
          <div className="text-4xl mb-2">🕉️</div>
          <h1 className="text-2xl font-black text-gray-800 tracking-tight">వాజసనేయీ సంధ్యావందనం</h1>
          <p className="text-gray-400 text-sm mt-1">సంధ్యావందనం చేయండి — చేయించండి — ఉపదేశించండి</p>
        </div>

        {/* Quick Stats */}
        <div className="grid grid-cols-3 gap-3">
          {[
            {label:"Streak",  value:streak,      unit:"🔥",color:"text-orange-500"},
            {label:"మొత్తం", value:totalDays,    unit:"📅",color:"text-blue-500"},
            {label:"పూర్తి", value:completeDays, unit:"✅",color:"text-green-500"},
          ].map(s=>(
            <div key={s.label} className="rounded-2xl bg-white shadow-sm border border-gray-100 p-3 text-center">
              <div className={`text-2xl font-black ${s.color}`}>{s.value}</div>
              <div className="text-xs text-gray-400 mt-0.5">{s.unit} {s.label}</div>
            </div>
          ))}
        </div>

       
        {/* 🌅 Sun Times */}
        <SunCard sunTimes={sunTimes} location={location} onLocate={handleLocate} loading={loading} />

        {/* 🔥 Streak */}
        <StreakCard streak={streak} todayDone={todayDone} sandhyasDone={sandhyasDone} onMark={handleMark} />

        {/* 📅 Heatmap */}
        <HeatmapCard log={log} />

        {/* 🔔 Notifications */}
        <NotifCard sunTimes={sunTimes} permission={permission}
          onRequestPermission={async()=>setPermission(await requestNotifPermission())} />

        <p className="text-center text-xs text-gray-300 py-2">
          మీ డేటా మీ పరికరంలోనే ఉంటుంది 🔐 — సందీప్ మిరియాల
        </p>
      </div>
    </div>
  );
}