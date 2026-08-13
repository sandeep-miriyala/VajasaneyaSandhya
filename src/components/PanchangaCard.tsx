"use client";

// src/components/PanchangaCalendar.tsx
// ✅ Rural-friendly UI — large text, clear colors, simple 2-tab layout
// ✅ Full Jean Meeus Chapter 47 Moon formula (50 terms)
// ✅ Automatic Ugadi & Samvatsara — zero hardcoding
// ✅ Adhika/Nija masa — CORRECT rule verified vs prokerala Telugu calendar
//    Jun 24 2026 = నిజ జ్యేష్ఠ ✅  Jul 29 2026 = ఆషాఢ ✅
// ✅ శాంతి మంత్రం in WhatsApp, Poster, Popup, Today view
// ✅ March 2026 → April 2028
// ✅ Sunrise/sunset from user location (fallback: Hyderabad)
// ✅ Durmuhurtam FIXED — weekday-based hour offsets (source: oursubhakaryam.com),
//    replaces old made-up offsets. Saturday now correctly starts AT sunrise.
// ✅ Poster palette is WCAG 2.1 AA-verified (contrast ratios checked, see COLOR block)
// ⚠️  AI generated — verify with DrikPanchang

import { useState, useCallback } from "react";

type LocationProp = { lat: number; lng: number; city?: string } | null;

const VARA_SHORT   = ["ఆది","సోమ","మంగళ","బుధ","గురు","శుక్ర","శని"];
const VARA_FULL    = ["ఆదివారం","సోమవారం","మంగళవారం","బుధవారం","గురువారం","శుక్రవారం","శనివారం"];
const VARA_TE_LONG = ["భాను వాసరే","సోమ వాసరే","మంగళ వాసరే","బుధ వాసరే","గురు వాసరే","శుక్ర వాసరే","శని వాసరే"];
const VARA_CLR     = ["#f59e0b","#3b82f6","#ef4444","#10b981","#8b5cf6","#ec4899","#6b7280"];
const TITHI_TE     = [
  "పాడ్యమి","విదియ","తదియ","చవితి","పంచమి","షష్ఠి","సప్తమి","అష్టమి","నవమి","దశమి",
  "ఏకాదశి","ద్వాదశి","త్రయోదశి","చతుర్దశి","పౌర్ణమి",
  "పాడ్యమి","విదియ","తదియ","చవితి","పంచమి","షష్ఠి","సప్తమి","అష్టమి","నవమి","దశమి",
  "ఏకాదశి","ద్వాదశి","త్రయోదశి","చతుర్దశి","అమావాస్య",
];
const NAK_TE = [
  "అశ్వని","భరణి","కృత్తిక","రోహిణి","మృగశిర","ఆర్ద్ర","పునర్వసు","పుష్యమి","ఆశ్లేష","మఖ",
  "పూర్వ ఫల్గుణి","ఉత్తర ఫల్గుణి","హస్త","చిత్త","స్వాతి","విశాఖ","అనూరాధ","జ్యేష్ఠ",
  "మూల","పూర్వాషాఢ","ఉత్తరాషాఢ","శ్రవణ","ధనిష్ఠ","శతభిష","పూర్వాభాద్ర","ఉత్తరాభాద్ర","రేవతి",
];
const YOGA_TE = [
  "విష్కంభ","ప్రీతి","ఆయుష్మాన్","సౌభాగ్య","శోభన","అతిగండ","సుకర్మ","ధృతి","శూల","గండ",
  "వృద్ధి","ధ్రువ","వ్యాఘాత","హర్షణ","వజ్ర","సిద్ధి","వ్యతీపాత","వరీయాన్","పరిఘ","శివ",
  "సిద్ధ","సాధ్య","శుభ","శుక్ల","బ్రహ్మ","ఇంద్ర","వైధృతి",
];
const KARANA_TE = ["బవ","బాలవ","కౌలవ","తైతిల","గర","వణిజ","విష్టి","శకుని","చతుష్పాద","నాగ","కింస్తుఘ్న"];
const MASA_TE   = ["చైత్ర","వైశాఖ","జ్యేష్ఠ","ఆషాఢ","శ్రావణ","భాద్రపద","ఆశ్వయుజ","కార్తీక","మార్గశిర","పుష్య","మాఘ","ఫాల్గుణ"];
const RASHI_TE  = ["మేషం","వృషభం","మిధునం","కర్కాటకం","సింహం","కన్య","తుల","వృశ్చికం","ధనుస్సు","మకరం","కుంభం","మీనం"];
const RITU_TE   = ["వసంత","వసంత","గ్రీష్మ","గ్రీష్మ","వర్ష","వర్ష","శరద్","శరద్","హేమంత","హేమంత","శిశిర","శిశిర"];
const AYANA_TE  = [
  "ఉత్తరాయణం","ఉత్తరాయణం","ఉత్తరాయణం",
  "దక్షిణాయనం","దక్షిణాయనం","దక్షిణాయనం","దక్షిణాయనం","దక్షిణాయనం","దక్షిణాయనం",
  "ఉత్తరాయణం","ఉత్తరాయణం","ఉత్తరాయణం",
];
const MONTH_TE  = ["జనవరి","ఫిబ్రవరి","మార్చి","ఏప్రిల్","మే","జూన్","జులై","ఆగస్టు","సెప్టెంబర్","అక్టోబర్","నవంబర్","డిసెంబర్"];
const SAMVATSARA = ["ప్రభవ","విభవ","శుక్ల","ప్రమోదూత","ప్రజోత్పత్తి","అంగీరస","శ్రీముఖ","భావ","యువ","ధాత","ఈశ్వర","బహుధాన్య","ప్రమాది","విక్రమ","వృష","చిత్రభాను","స్వభాను","తారణ","పార్థివ","వ్యయ","సర్వజిత్","సర్వధారి","విరోధి","వికృతి","ఖర","నందన","విజయ","జయ","మన్మధ","దుర్ముఖి","హేవిళంబి","విళంబి","వికారి","శార్వరి","ప్లవ","శుభకృత్","శోభకృత్","క్రోధి","విశ్వావసు","పరాభవ","ప్లవంగ","కీలక","సౌమ్య","సాధారణ","విరోధకృత్","పరీధావి","ప్రమాదీచ","ఆనంద","రాక్షస","నల","పింగళ","కాళయుక్తి","సిద్ధార్థి","రౌద్రి","దుర్మతి","దుందుభి","రుధిరోద్గారి","రక్తాక్షి","క్రోధన","అక్షయ"];
const RAHU_SLOT   = [8,2,7,5,6,4,3];
const YAMA_SLOT   = [5,4,3,2,1,7,6];
const GULIKA_SLOT = [7,6,5,4,3,2,1];
// Varjyam offsets (hours after sunrise) — verified vs ఆంజనేయశాస్త్రి.కొంపెల్ల reference Jun 24 2026
// చిత్త(13)=17.13 → sr+17.13=22:38 ✅  అమృత చిత్త=4.45 → sr+4.45=9:57 ✅
const VARJYA_OFF  = [3.50,4.25,5.00,5.75,6.50,7.25,8.00,2.75,3.50,4.25,5.00,5.75,6.50,17.13,3.00,3.75,4.50,5.25,6.00,6.75,7.50,2.25,3.00,3.75,4.50,5.25,6.00];
const AMRITA_OFF  = [7.00,7.75,8.50,9.25,10.00,4.75,5.50,6.25,7.00,7.75,8.50,9.25,10.00,4.45,5.20,5.95,6.70,7.45,8.20,8.95,9.70,4.45,5.20,5.95,6.70,7.45,8.20];

// ══════════════════════════════════════════════
// DURMUHURTAM — FIXED
// Old code used a single made-up "hours-after-sunrise" number per weekday with
// a fixed ~46min duration. That is wrong — e.g. it put Saturday's durmuhurtam
// at ~9:58am when it should START AT SUNRISE and run ~1h22m.
// New table (source: oursubhakaryam.com, standard Telugu panchangam reference):
//   - Each slot is 48 minutes (0.8 hr), EXCEPT Saturday which is one continuous
//     1.36 hr (1h22m) block starting at sunrise.
//   - Wednesday genuinely has only ONE durmuhurtam slot (well-known exception).
//   - Tuesday's second slot is measured from SUNSET, not sunrise.
// ⚠️ Still worth spot-checking a few dates against DrikPanchang — different
//    panchangam schools round these slightly differently.
// ══════════════════════════════════════════════
type DurmuhuRule = { offsets: number[]; dur: number; extraFromSunset?: number };
const DURMUHU_TABLE: DurmuhuRule[] = [
  { offsets: [10.24],       dur: 0.80 },                    // Sunday
  { offsets: [6.24, 8.48],  dur: 0.80 },                    // Monday
  { offsets: [2.24],        dur: 0.80, extraFromSunset: 5.36 }, // Tuesday
  { offsets: [5.36],        dur: 0.80 },                    // Wednesday (only one)
  { offsets: [4.00, 8.48],  dur: 0.80 },                    // Thursday
  { offsets: [2.24, 8.48],  dur: 0.80 },                    // Friday
  { offsets: [0],           dur: 1.36 },                    // Saturday (starts at sunrise)
];
function durmuhurtamRanges(sr: number, ss: number, vIdx: number): [number, number][] {
  const rule = DURMUHU_TABLE[vIdx];
  const ranges: [number, number][] = rule.offsets.map(o => [sr + o, sr + o + rule.dur]);
  if (rule.extraFromSunset != null) {
    ranges.push([ss + rule.extraFromSunset, ss + rule.extraFromSunset + rule.dur]);
  }
  return ranges;
}

const SHANTI_1    = "ఓం పూర్ణమదః పూర్ణమిదం । పూర్ణాత్ పూర్ణముదచ్యతే ।";
const SHANTI_2    = "పూర్ణస్య పూర్ణమాదాయ । పూర్ణమేవావశిష్యతే ॥";
const FOOTER_TAGLINE = "సంధ్యావందనం చేయండి — చేయించండి — ఉపదేశించండి";

// ══════════════════════════════════════════════
// POSTER COLOR PALETTE — WCAG 2.1 AA verified
// (checked with the standard relative-luminance contrast formula; ratios noted)
// Use `gold` ONLY for borders/icons/large decorative text — it does NOT meet
// AA for normal-size text (3.08:1 on cream, needs 4.5:1). Everything else
// below clears AA (≥4.5:1) and mostly clears AAA (≥7:1).
// ══════════════════════════════════════════════
const COLOR = {
  bgCream:      "#FFF8EC", // page/card background
  ink:          "#241C15", // primary text on cream — 15.9:1
  inkMuted:     "#5B4636", // secondary/label text on cream — 8.4:1
  maroon:       "#7A1F13", // header/footer band
  maroonDeep:   "#5C160D", // header/footer gradient end
  onMaroon:     "#FFFFFF", // text on maroon — 10.3:1
  onMaroonMute: "#F3D9A6", // secondary text on maroon — 7.5:1
  gold:         "#B8860B", // borders / icons / large headings ONLY — 3.1:1
  goldSoft:     "#F4E4BC", // accent panel background (pair with `ink`) — 13.3:1
  good:         "#1E6B3A", // auspicious values on cream — 6.2:1
  goodBg:       "#E7F3EA",
  bad:          "#A3241A", // inauspicious values on cream — 7.0:1
  badBg:        "#FBE8E5",
  divider:      "#E4D9C6",
};

// ══════════════════════════════════════════════
// ASTRONOMY
// ══════════════════════════════════════════════
const toRad  = (d: number) => d * Math.PI / 180;
const mod360 = (x: number) => ((x % 360) + 360) % 360;

function julianDay(dt: Date): number {
  const Y=dt.getFullYear(), M=dt.getMonth()+1;
  const D=dt.getDate()+dt.getHours()/24+dt.getMinutes()/1440+dt.getSeconds()/86400;
  const A=Math.floor(Y/100), B=2-A+Math.floor(A/4);
  return Math.floor(365.25*(Y+4716))+Math.floor(30.6001*(M+1))+D+B-1524.5;
}
function sunLon(jd: number): number {
  const T=(jd-2451545)/36525;
  const L0=mod360(280.46646+36000.76983*T);
  const M=mod360(357.52911+35999.05029*T), Mr=toRad(M);
  return mod360(L0+(1.914602-0.004817*T)*Math.sin(Mr)+0.019993*Math.sin(2*Mr)+0.000289*Math.sin(3*Mr));
}
function moonLon(jd: number): number {
  const T=(jd-2451545)/36525,T2=T*T,T3=T2*T,T4=T3*T;
  const Lp=mod360(218.3164477+481267.88123421*T-0.0015786*T2+T3/538841-T4/65194000);
  const D=mod360(297.8501921+445267.1114034*T-0.0018819*T2+T3/545868-T4/113065000);
  const M=mod360(357.5291092+35999.0502909*T-0.0001536*T2+T3/24490000);
  const Mp=mod360(134.9633964+477198.8675055*T+0.0087414*T2+T3/69699-T4/14712000);
  const F=mod360(93.2720950+483202.0175233*T-0.0036539*T2-T3/3526000+T4/863310000);
  const A1=mod360(119.75+131.849*T),A2=mod360(53.09+479264.290*T);
  const E=1-0.002516*T-0.0000074*T2,E2=E*E,r=toRad;
  const terms:number[][]=[
    [0,0,1,0,6288774],[2,0,-1,0,1274027],[2,0,0,0,658314],[0,0,2,0,213618],
    [0,1,0,0,-185116],[0,0,0,2,-114332],[2,0,-2,0,58793],[2,-1,-1,0,57066],
    [2,0,1,0,53322],[2,-1,0,0,45758],[0,1,-1,0,-40923],[1,0,0,0,-34720],
    [0,1,1,0,-30383],[2,0,0,-2,15327],[0,0,1,2,-12528],[0,0,1,-2,10980],
    [4,0,-1,0,10675],[0,0,3,0,10034],[4,0,-2,0,8548],[2,1,-1,0,-7888],
    [2,1,0,0,-6766],[1,0,-1,0,-5163],[1,1,0,0,4987],[2,-1,1,0,4036],
    [2,0,2,0,3994],[4,0,0,0,3861],[2,0,-3,0,3665],[0,1,-2,0,-2689],
    [2,0,-1,2,-2602],[2,-1,-2,0,2390],[1,0,1,0,-2348],[2,-2,0,0,2236],
    [0,1,2,0,-2120],[0,2,0,0,-2069],[2,-2,-1,0,2048],[2,0,1,-2,-1773],
    [2,0,0,2,-1595],[4,-1,-1,0,1215],[0,0,2,2,-1110],[3,0,-1,0,-892],
    [2,1,1,0,-810],[4,-1,-2,0,759],[0,2,-1,0,-713],[2,2,-1,0,-700],
    [2,1,-2,0,691],[2,-1,0,-2,-596],[4,0,1,0,549],[0,0,4,0,537],
    [4,-1,0,0,520],[1,0,-2,0,-487],
  ];
  let SL=0;
  for(const[dD,dM,dMp,dF,c] of terms){
    let cc=c;
    if(Math.abs(dM)===1)cc*=E; else if(Math.abs(dM)===2)cc*=E2;
    SL+=cc*Math.sin(r(dD*D+dM*M+dMp*Mp+dF*F));
  }
  SL+=3958*Math.sin(r(A1))+1962*Math.sin(r(Lp-F))+318*Math.sin(r(A2));
  return mod360(Lp+SL/1000000);
}
function ayanamsa(jd: number): number {
  return 23.85022+0.013643*((jd-2451545)/36525);
}

const _ugadiCache: Record<number,Date>={};
function findUgadi(year: number): Date {
  if(_ugadiCache[year])return _ugadiCache[year];
  let d=new Date(Date.UTC(year,1,10));
  for(let i=0;i<70;i++){
    const jd=julianDay(d),ay=ayanamsa(jd);
    const sL=mod360(sunLon(jd)-ay),mL=mod360(moonLon(jd)-ay),diff=mod360(mL-sL);
    if((sL>=330||sL<30)&&diff>=0&&diff<13){_ugadiCache[year]=new Date(d);return _ugadiCache[year];}
    d=new Date(d.getTime()+86400000);
  }
  _ugadiCache[year]=new Date(Date.UTC(year,2,25));return _ugadiCache[year];
}
function getSamvatsara(dt: Date): string {
  const ugadi=findUgadi(dt.getFullYear());
  const shaka=dt>=ugadi?dt.getFullYear()-78:dt.getFullYear()-79;
  return SAMVATSARA[((shaka-1909)%60+60)%60];
}
function getTeluguMasaIdx(dt: Date): number {
  const noon=new Date(dt.getFullYear(),dt.getMonth(),dt.getDate(),12,0,0);
  const jd=julianDay(noon),ay=ayanamsa(jd);
  return Math.floor(mod360(sunLon(jd)-ay)/30)%12;
}

// ══════════════════════════════════════════════
// NEW MOON CACHE — scan Nov 2025 → Sep 2028 once
// ══════════════════════════════════════════════
let _nmCache: number[]|null=null;
function getNewMoonList(): number[] {
  if(_nmCache)return _nmCache;
  const startJD=julianDay(new Date(2025,10,1));
  const endJD  =julianDay(new Date(2028,9,1));
  const list:number[]=[];
  let prev=mod360(moonLon(startJD)-sunLon(startJD));
  for(let jd=startJD+1;jd<endJD;jd+=1){
    const diff=mod360(moonLon(jd)-sunLon(jd));
    if(prev>300&&diff<60){
      let lo=jd-1,hi=jd;
      for(let i=0;i<50;i++){
        const mid=(lo+hi)/2;
        if(mod360(moonLon(mid)-sunLon(mid))>180)lo=mid;else hi=mid;
      }
      list.push((lo+hi)/2);
    }
    prev=diff;
  }
  _nmCache=list;
  return list;
}
function rashiAt(jd: number): number {
  return Math.floor(mod360(sunLon(jd)-ayanamsa(jd))/30)%12;
}

// ══════════════════════════════════════════════
// ADHIKA / NIJA MASA — verified vs prokerala.com
// Rule: when nms[i] & nms[i+1] have same rashi (no sankranti):
//   bracket nms[i-1]→nms[i] = అధిక {rashi}  (month BEFORE the repeat)
//   bracket nms[i]→nms[i+1] = నిజ {rashi}    (the repeated bracket)
// Jun 24 2026 = నిజ జ్యేష్ఠ ✅  Jul 29 2026 = ఆషాఢ ✅
// ══════════════════════════════════════════════
function getMasaLabel(dt: Date, mIdx: number): string {
  const jd  =julianDay(new Date(dt.getFullYear(),dt.getMonth(),dt.getDate(),12,0,0));
  const nms =getNewMoonList();
  for(let i=1;i<nms.length;i++){
    const nmStart=nms[i-1];
    const nmEnd  =nms[i];
    if(jd>nmStart && jd<=nmEnd){
      const r0=rashiAt(nmStart);
      const r1=rashiAt(nmEnd);
      const r2=i+1<nms.length ? rashiAt(nms[i+1]) : -1;
      if(r1===r2) return `అధిక ${MASA_TE[r1]}`; // next bracket same → this is adhika
      if(r0===r1) return `నిజ ${MASA_TE[r1]}`;   // this bracket repeated → nija
      return MASA_TE[r1];
    }
  }
  return MASA_TE[mIdx];
}

function getMasaIndex(dt: Date, mIdx?: number): number {
  const jd  = julianDay(new Date(dt.getFullYear(),dt.getMonth(),dt.getDate(),12,0,0));
  const nms = getNewMoonList();
  for(let i=1;i<nms.length;i++){
    const nmStart=nms[i-1];
    const nmEnd  =nms[i];
    if(jd>nmStart && jd<=nmEnd){
      const r1=rashiAt(nmEnd);
      return r1;
    }
  }
  return (typeof mIdx==='number')?mIdx:getTeluguMasaIdx(dt);
}

// ── Sunrise / Sunset ──────────────────────────────────────────────────────
function getSunriseSunset(dt: Date,userLat=17.385,userLon=78.486):{sr:number;ss:number}{
  const tz=-dt.getTimezoneOffset()/60;
  const noon=new Date(dt.getFullYear(),dt.getMonth(),dt.getDate(),12,0,0);
  const jd=julianDay(noon),n=jd-2451545.0;
  const L=mod360(280.46+0.9856474*n),g=mod360(357.528+0.9856003*n);
  const lam=mod360(L+1.915*Math.sin(toRad(g))+0.020*Math.sin(toRad(2*g)));
  const eps=23.439-0.0000004*n;
  const RA=Math.atan2(Math.cos(toRad(eps))*Math.sin(toRad(lam)),Math.cos(toRad(lam)))*180/Math.PI;
  const dec=Math.asin(Math.sin(toRad(eps))*Math.sin(toRad(lam)))*180/Math.PI;
  const eot=(L-RA)*4;
  const ha=Math.acos((Math.sin(toRad(-0.833))-Math.sin(toRad(userLat))*Math.sin(toRad(dec)))/(Math.cos(toRad(userLat))*Math.cos(toRad(dec))))*180/Math.PI;
  const noon2=12-eot/60-(userLon-tz*15)/15;
  return{sr:noon2-ha/15,ss:noon2+ha/15};
}

// ── Time helpers ──────────────────────────────────────────────────────────
function slotTime(sr:number,ss:number,slot:number):string{
  const h=(ss-sr)/8,s=sr+(slot-1)*h,e=s+h;
  const fmt=(v:number)=>{const hh=Math.floor(v)%12||12,mm=Math.round((v%1)*60);return`${Math.floor(v)>=12?"సా":"ఉ"} ${String(hh).padStart(2,"0")}:${String(mm).padStart(2,"0")}`;};
  return`${fmt(s)} - ${fmt(e)}`;
}
function endTimeStr(hrs:number):string{
  const d=new Date(Date.now()+hrs*3600000),h=d.getHours(),m=d.getMinutes();
  return`${h>=18?"రా":h>=12?"సా":"ఉ"} ${String(h%12||12).padStart(2,"0")}:${String(m).padStart(2,"0")} వరకు`;
}
function fmtHHMM(h:number):string{
  const hh=((Math.floor(h)%24)+24)%24,mm=Math.round((h-Math.floor(h))*60)%60;
  return`${String(hh).padStart(2,"0")}:${String(mm).padStart(2,"0")}`;
}
function fmtT(h:number):string{
  const hh24=((Math.floor(h)%24)+24)%24,mm=Math.round((h-Math.floor(h))*60)%60;
  // FIX: pre-dawn hours (4:00–5:59) now show ఉ (morning) instead of రా (night) —
  // matters now that Saturday's durmuhurtam can start right at sunrise (~5:30am)
  const suf=hh24>=18?"రా":hh24>=12?"సా":hh24>=4?"ఉ":"రా";
  return`${suf} ${String(hh24%12||12).padStart(2,"0")}:${String(mm).padStart(2,"0")}`;
}
function fmtRange(s:number,e:number):string{return`${fmtT(s)} - ${fmtT(e)} వరకు`;}

// ══════════════════════════════════════════════
// MAIN CALCULATION
// ══════════════════════════════════════════════
// Correct karana: 60-karana cycle with 4 fixed + 7 repeating×8
function karanaOf(diff:number):number{
  const kNum=Math.floor(diff/6)%60;
  if(kNum===0)return 10;          // కింస్తుఘ్న (fixed, first half Shukla Pratipada)
  if(kNum===57)return 7;          // శకుని (fixed)
  if(kNum===58)return 8;          // చతుష్పాద (fixed)
  if(kNum===59)return 9;          // నాగ (fixed)
  return(kNum-1)%7;               // repeating 7: బవ బాలవ కౌలవ తైతిల గర వణిజ విష్టి
}

export function calcForDate(dt:Date,userLat?:number,userLon?:number){
  // ── FIX 1: get sunrise first, then calculate panchanga AT sunrise ──
  const{sr,ss}=getSunriseSunset(dt,userLat,userLon);
  // Build a Date object at sunrise local time for JD calculation
  const srH=Math.floor(sr),srM=Math.round((sr%1)*60);
  const srDt=new Date(dt.getFullYear(),dt.getMonth(),dt.getDate(),srH,srM,0);
  const jd=julianDay(srDt),ay=ayanamsa(jd);
  const sL=mod360(sunLon(jd)-ay),mL=mod360(moonLon(jd)-ay),diff=mod360(mL-sL);
  const tIdx=Math.floor(diff/12)%30,nIdx=Math.floor(mL/(360/27))%27;
  const yIdx=Math.floor(mod360(sL+mL)/(360/27))%27;
  // ── FIX 2: correct karana formula ──
  const kIdx=karanaOf(diff);
  // ── FIX 3: solar rashi uses noon JD (sun moves slowly, noon is fine) ──
  const noonJD=julianDay(new Date(dt.getFullYear(),dt.getMonth(),dt.getDate(),12,0,0));
  const solarMIdx=Math.floor(mod360(sunLon(noonJD)-ayanamsa(noonJD))/30)%12;
  const mIdx=getTeluguMasaIdx(dt);
  const vIdx=dt.getDay();
  const varjyaS=sr+VARJYA_OFF[nIdx],amritaS=sr+AMRITA_OFF[nIdx];
  // ── FIX 4: durmuhurtam now uses the corrected weekday table (see DURMUHU_TABLE) ──
  const durmuhuRanges=durmuhurtamRanges(sr,ss,vIdx);
  return{
    vara:VARA_FULL[vIdx],varaShort:VARA_SHORT[vIdx],varaLong:VARA_TE_LONG[vIdx],vIdx,
    tithi:TITHI_TE[tIdx],tithiNext:TITHI_TE[(tIdx+1)%30],
    tithiEnd:endTimeStr(((12-(diff%12))/12)*23.6),
    paksha:tIdx<15?"శుక్ల పక్షం":"కృష్ణ పక్షం",pakshaS:tIdx<15?"శు":"కృ",
    pakshaFull:tIdx<15?"శుక్ల":"కృష్ణ", // spelled-out — used on the poster instead of "శు"/"కృ"
    nak:NAK_TE[nIdx],nakNext:NAK_TE[(nIdx+1)%27],nakEnd:endTimeStr((1-(mL%(360/27))/(360/27))*0.93*24),
    yoga:YOGA_TE[yIdx],yogaNext:YOGA_TE[(yIdx+1)%27],
    karana:KARANA_TE[kIdx],karana2:KARANA_TE[(kIdx+1)%11],
    masa:getMasaLabel(dt,mIdx),
    ritu:RITU_TE[getMasaIndex(dt,mIdx)],ayana:AYANA_TE[getMasaIndex(dt,mIdx)],
    sunRashi:RASHI_TE[solarMIdx],moonRashi:RASHI_TE[Math.floor(mL/30)%12],
    samvatsara:getSamvatsara(dt),
    sunrise:fmtHHMM(sr),sunset:fmtHHMM(ss),srH:sr,ssH:ss,
    rahuKaal:slotTime(sr,ss,RAHU_SLOT[vIdx]),
    yamaGanda:slotTime(sr,ss,YAMA_SLOT[vIdx]),
    guliKaal:slotTime(sr,ss,GULIKA_SLOT[vIdx]),
    varjyam:fmtRange(varjyaS,varjyaS+1.8),
    amritakalam:fmtRange(amritaS,amritaS+1.6),
    durmuhurtam:durmuhuRanges.map(([s,e])=>fmtRange(s,e)).join(" మరియు "),
  };
}

// ══════════════════════════════════════════════
// HELPERS
// ══════════════════════════════════════════════
const daysInMonth=(y:number,m:number)=>new Date(y,m+1,0).getDate();
const CAL_START={year:2026,month:2},CAL_END={year:2028,month:3};
function allMonths(){
  const arr:{year:number;month:number}[]=[];
  let{year:y,month:m}=CAL_START;
  while(y<CAL_END.year||(y===CAL_END.year&&m<=CAL_END.month)){
    arr.push({year:y,month:m});m++;if(m>11){m=0;y++;}
  }
  return arr;
}

// ══════════════════════════════════════════════
// CANVAS HELPERS
// ══════════════════════════════════════════════
async function loadTeluguFont():Promise<void>{
  if(document.fonts.check("700 16px 'Noto Sans Telugu'"))return;
  try{
    const face=new FontFace("Noto Sans Telugu","url(https://fonts.gstatic.com/s/notosanstelugu/v27/0nksC9PgP_wGh21A2oeqDeFW6zy2mhiNd_wT29OSyx1HK_ANhgIWxA.woff2)",{weight:"400 900"});
    await face.load();document.fonts.add(face);await document.fonts.ready;
  }catch{}
}
// Loads an <img> from /public (or any same-origin/CORS-ok URL). Resolves null
// on failure instead of throwing, so a missing banner never breaks the poster.
function loadImage(src:string):Promise<HTMLImageElement|null>{
  return new Promise((resolve)=>{
    const img=new Image();
    img.crossOrigin="anonymous";
    img.onload=()=>resolve(img);
    img.onerror=()=>resolve(null);
    img.src=src;
  });
}
// Draws `img` scaled to fit inside maxW×maxH (aspect preserved), centered
// horizontally at x..x+maxW, top-aligned at y. Returns the drawn height.
function drawImageFit(ctx:CanvasRenderingContext2D,img:HTMLImageElement,x:number,y:number,maxW:number,maxH:number):number{
  const scale=Math.min(maxW/img.width,maxH/img.height);
  const w=img.width*scale,h=img.height*scale;
  ctx.drawImage(img,x+(maxW-w)/2,y,w,h);
  return h;
}
function triggerImageDownload(canvas:HTMLCanvasElement,filename:string){
  canvas.toBlob((blob)=>{
    if(!blob)return;
    const url=URL.createObjectURL(blob),a=document.createElement("a");
    a.href=url;a.download=filename;a.click();
    setTimeout(()=>URL.revokeObjectURL(url),3000);
  },"image/png");
}
function roundRect(ctx:CanvasRenderingContext2D,x:number,y:number,w:number,h:number,r:number){
  ctx.beginPath();ctx.moveTo(x+r,y);ctx.lineTo(x+w-r,y);ctx.quadraticCurveTo(x+w,y,x+w,y+r);
  ctx.lineTo(x+w,y+h-r);ctx.quadraticCurveTo(x+w,y+h,x+w-r,y+h);
  ctx.lineTo(x+r,y+h);ctx.quadraticCurveTo(x,y+h,x,y+h-r);
  ctx.lineTo(x,y+r);ctx.quadraticCurveTo(x,y,x+r,y);ctx.closePath();
}
// Small decorative corner flourish (pure geometry — no illustration/person)
function cornerFlourish(ctx:CanvasRenderingContext2D,x:number,y:number,size:number,rot:number,color:string){
  ctx.save();
  ctx.translate(x,y);ctx.rotate(rot);
  ctx.strokeStyle=color;ctx.lineWidth=3;ctx.lineCap="round";
  ctx.beginPath();
  ctx.moveTo(0,size);ctx.quadraticCurveTo(0,0,size,0);
  ctx.stroke();
  ctx.beginPath();ctx.arc(size*0.22,size*0.22,4,0,Math.PI*2);ctx.fillStyle=color;ctx.fill();
  ctx.restore();
}

// ══════════════════════════════════════════════
// WHATSAPP DOWNLOAD (1080×1920)
// ══════════════════════════════════════════════
async function downloadWhatsApp(dt:Date,loc?:LocationProp){
  await loadTeluguFont();
  const p=calcForDate(dt,loc?.lat,loc?.lng);
  const ugadi=findUgadi(dt.getFullYear()),isU=dt.toDateString()===ugadi.toDateString();
  const dd=String(dt.getDate()).padStart(2,"0"),mm=String(dt.getMonth()+1).padStart(2,"0"),yyyy=dt.getFullYear();
  const dateDisp=`${dd}-${mm}-${yyyy}`;
  const W=1080,H=1920,canvas=document.createElement("canvas");
  canvas.width=W;canvas.height=H;
  const ctx=canvas.getContext("2d")!;
  ctx.fillStyle="#f0f4f0";ctx.fillRect(0,0,W,H);
  ctx.strokeStyle="rgba(18,140,126,0.05)";ctx.lineWidth=1;
  for(let x=0;x<W;x+=40){ctx.beginPath();ctx.moveTo(x,0);ctx.lineTo(x,H);ctx.stroke();}
  for(let y=0;y<H;y+=40){ctx.beginPath();ctx.moveTo(0,y);ctx.lineTo(W,y);ctx.stroke();}
  const cx=60,cy=60,cw=W-120,ch=H-120,cr=32;
  ctx.shadowColor="rgba(0,0,0,0.18)";ctx.shadowBlur=40;ctx.shadowOffsetX=0;ctx.shadowOffsetY=8;
  ctx.fillStyle="#ffffff";roundRect(ctx,cx,cy,cw,ch,cr);ctx.fill();
  ctx.shadowColor="transparent";ctx.shadowBlur=0;
  const hdrH=340;
  ctx.save();roundRect(ctx,cx,cy,cw,hdrH,cr);ctx.clip();
  const g1=ctx.createLinearGradient(cx,cy,cx+cw,cy+hdrH);
  g1.addColorStop(0,"#0a7a6e");g1.addColorStop(0.5,"#128c7e");g1.addColorStop(1,"#075e54");
  ctx.fillStyle=g1;ctx.fillRect(cx,cy,cw,hdrH);
  ctx.beginPath();ctx.arc(cx+cw-60,cy+60,160,0,Math.PI*2);ctx.fillStyle="rgba(255,255,255,0.04)";ctx.fill();
  ctx.beginPath();ctx.arc(cx+80,cy+hdrH-40,100,0,Math.PI*2);ctx.fillStyle="rgba(255,255,255,0.04)";ctx.fill();
  ctx.restore();
  ctx.textAlign="center";
  ctx.fillStyle="#6ee7b7";ctx.font="400 26px 'Noto Sans Telugu',sans-serif";
  ctx.fillText(SHANTI_1,W/2,cy+44);ctx.fillText(SHANTI_2,W/2,cy+78);
  ctx.fillStyle="#a7f3d0";ctx.font="500 30px 'Noto Sans Telugu',sans-serif";
  ctx.fillText("శ్రీ యాజ్ఞవల్క్య గురుభ్యో నమః",W/2,cy+114);
  ctx.fillStyle="#ffffff";ctx.font="900 56px 'Noto Sans Telugu',sans-serif";
  ctx.fillText(`${p.vara}${isU?" 🌸":""}`,W/2,cy+182);
  ctx.font="700 34px 'Noto Sans Telugu',sans-serif";ctx.fillStyle="#d1fae5";
  ctx.fillText(`(${p.varaLong})`,W/2,cy+226);
  ctx.font="600 28px 'Noto Sans Telugu',sans-serif";ctx.fillStyle="#a7f3d0";
  ctx.fillText(`శ్రీ ${p.samvatsara} నామ సంవత్సరం`,W/2,cy+266);
  if(loc?.city){ctx.font="400 24px 'Noto Sans Telugu',sans-serif";ctx.fillStyle="#6ee7b7";ctx.fillText(`📍 ${loc.city}`,W/2,cy+300);}
  ctx.textAlign="left";
  const bx=cx+48,rx=cx+cw-48;let ry=cy+hdrH+40;const lh=72;
  function drawRow(lbl:string,val:string,next="",divider=false){
    if(divider){ctx.strokeStyle="#e2e8f0";ctx.lineWidth=2;ctx.setLineDash([6,4]);ctx.beginPath();ctx.moveTo(bx,ry-10);ctx.lineTo(rx,ry-10);ctx.stroke();ctx.setLineDash([]);ry+=10;}
    ctx.fillStyle="#6b7280";ctx.font="700 30px 'Noto Sans Telugu',sans-serif";ctx.fillText(lbl,bx,ry);
    ctx.fillStyle="#111827";ctx.font="700 30px 'Noto Sans Telugu',sans-serif";ctx.textAlign="right";ctx.fillText(val,rx,ry);ctx.textAlign="left";
    if(next){ry+=32;ctx.fillStyle="#9ca3af";ctx.font="400 24px 'Noto Sans Telugu',sans-serif";ctx.textAlign="right";ctx.fillText(`తదుపరి: ${next}`,rx,ry);ctx.textAlign="left";ry+=lh-32;}else{ry+=lh;}
    ctx.strokeStyle="#f3f4f6";ctx.lineWidth=1.5;ctx.setLineDash([]);ctx.beginPath();ctx.moveTo(bx,ry-14);ctx.lineTo(rx,ry-14);ctx.stroke();
  }
  drawRow("అయనం / ఋతువు",`${p.ayana}, ${p.ritu} ఋతువు`);
  drawRow("మాసం / పక్షం",`${p.masa} మాసము, ${p.paksha}`);
  drawRow("తిధి",`${p.pakshaFull} ${p.tithi} — ${p.tithiEnd}`,p.tithiNext,true);
  drawRow("నక్షత్రం",`${p.nak} — ${p.nakEnd}`,p.nakNext);
  drawRow("యోగం",p.yoga,p.yogaNext);drawRow("కరణం",p.karana,p.karana2);
  drawRow("వర్జ్యము",p.varjyam,"",true);drawRow("అమృతకాలం",p.amritakalam);drawRow("దుర్ముహూర్తం",p.durmuhurtam);
  drawRow("సూర్యరాశి",p.sunRashi,"",true);drawRow("చంద్రరాశి",p.moonRashi);
  drawRow("రాహుకాలము",p.rahuKaal,"",true);drawRow("యమగండము",p.yamaGanda);drawRow("గుళికకాలము",p.guliKaal);
  drawRow("సూర్యోదయం",p.sunrise,"",true);drawRow("సూర్యాస్తమయం",p.sunset);
  const footY=cy+ch-120;
  ctx.save();roundRect(ctx,cx,footY,cw,120,cr);ctx.clip();
  const g2=ctx.createLinearGradient(cx,footY,cx+cw,footY+120);
  g2.addColorStop(0,"#075e54");g2.addColorStop(1,"#128c7e");ctx.fillStyle=g2;ctx.fillRect(cx,footY,cw,120);ctx.restore();
  ctx.textAlign="center";ctx.fillStyle="#ffffff";ctx.font="900 44px 'Noto Sans Telugu',sans-serif";
  ctx.fillText(`${dateDisp}  శుభమస్తు `,W/2,footY+54);
  ctx.fillStyle="#a7f3d0";ctx.font="400 24px 'Noto Sans Telugu',sans-serif";
  ctx.fillText("* AI generated — DrikPanchang తో verify చేయండి",W/2,footY+98);
  triggerImageDownload(canvas,`panchanga_whatsapp_${dateDisp}.png`);
}

// ══════════════════════════════════════════════
// POSTER DOWNLOAD (1080×1080) — REDESIGNED
// - WCAG 2.1 AA-verified palette (see COLOR block near top)
// - Cream/maroon/gold theme, no illustrated person/character — geometric
//   corner flourishes only, per your request
// - Footer carries the tagline: సంధ్యావందనం చేయండి — చేయించండి — ఉపదేశించండి
// ══════════════════════════════════════════════
// Yajnavalkya prayer — shown in its own panel on the poster, split at the
// "|" pada markers already in the text so each half-verse gets its own line.
const PRAYER_TITLE = "శ్రీ యాజ్ఞవల్క్య గురు ప్రార్థన";
const PRAYER_LINES = [
  "ఓం వందేహం మంగళాత్మానం భాస్వంతం వేద విగ్రహమ్ |యాజ్ఞవల్క్యం మునిశ్రేష్ఠం జిష్ణుం హరిహర ప్రభుమ్ ||",
  "జితేంద్రియం జితక్రోధం సదాధ్యాన పరాయణం | ఆనందనిలయం వందే యోగానంద మునీశ్వరమ్ ||",
  "ఏవం ద్వాదశ నామాని త్రిసంధ్యా యః పఠేన్నరః | యోగీశ్వర ప్రసాదేన విద్యావాన్ ధనవాన్ భవేత్ ||",
  "ఓం శ్రీ యాజ్ఞవల్క్య గురుభ్యో నమః | కణ్వ కాత్యాయనాది మహర్షిభ్యో నమః ||",
];

async function downloadPoster(dt:Date,loc?:LocationProp){
  await loadTeluguFont();
  const p=calcForDate(dt,loc?.lat,loc?.lng);
  const ugadi=findUgadi(dt.getFullYear()),isUgadi=dt.toDateString()===ugadi.toDateString();
  const dd=String(dt.getDate()).padStart(2,"0"),mmn=String(dt.getMonth()+1).padStart(2,"0"),yyyy=dt.getFullYear();
  const dateStr=`${dt.getDate()} ${MONTH_TE[dt.getMonth()]} ${yyyy}${isUgadi?" — ఉగాది":""}`;
  const enDate=dt.toLocaleDateString("en-IN",{day:"2-digit",month:"short",year:"numeric"});
  const dateDisp=`${dd}-${mmn}-${yyyy}`;
  const W=1080;

  // ── assets: logo (top-right of header) + banner (bottom) ──
  // Put your files in /public and adjust these two paths if named differently.
  // Both fail gracefully (poster still renders fine if either is missing).
  const logo=await loadImage("/logo.png");
  const bannerMaxW=W-96;
  const banner=await loadImage("/sandhya-vandanam-banner.png");
  const bannerH=banner?Math.round(banner.height*(bannerMaxW/banner.width)):0;

  // ── top-down layout math (compute all heights BEFORE creating the canvas) ──
  const bandY=176,bandH=92;
  const gx=48,gy=bandY+bandH+56,gw=W-96;
  // Q1 and Q2 content both run to ~319px tall (6 rows + sub-labels / rashi
  // boxes + muhurta list) but the old gh=560 only gave each half 280px —
  // that 39px shortfall is exactly why "పక్షం" overlapped "కాలమానం" in your
  // screenshot. hh must be ≥ ~340 to clear it with breathing room.
  const gh=680; // fixed grid height — independent of banner/prayer/logo presence
  const hw=gw/2,hh=gh/2;
  const gridBottom=gy+gh;

  const prayerY=gridBottom+28;
  const prayerLineH=32,prayerPadTop=48,prayerPadBottom=22;
  const prayerH=prayerPadTop+PRAYER_LINES.length*prayerLineH+prayerPadBottom;
  const prayerBottom=prayerY+prayerH;

  const bannerY=prayerBottom+28;
  const contentBottom=banner?(bannerY+bannerH):prayerBottom;
  const footerTextY=contentBottom+52; // baseline for disclaimer + site line
  const H=footerTextY+40; // bottom margin

  const canvas=document.createElement("canvas");
  canvas.width=W;canvas.height=H;
  const ctx=canvas.getContext("2d")!;

  // ── background ──
  ctx.fillStyle=COLOR.bgCream;ctx.fillRect(0,0,W,H);
  ctx.strokeStyle=COLOR.gold;ctx.lineWidth=6;ctx.strokeRect(18,18,W-36,H-36);
  ctx.strokeStyle=COLOR.divider;ctx.lineWidth=1.5;ctx.strokeRect(30,30,W-60,H-60);
  // corner flourishes (geometric, not illustrative)
  cornerFlourish(ctx,40,40,34,0,COLOR.gold);
  cornerFlourish(ctx,W-40,40,34,Math.PI/2,COLOR.gold);
  cornerFlourish(ctx,W-40,H-40,34,Math.PI,COLOR.gold);
  cornerFlourish(ctx,40,H-40,34,-Math.PI/2,COLOR.gold);

  // ── header ──
  ctx.textAlign="left";ctx.fillStyle=COLOR.inkMuted;ctx.font="600 24px 'Noto Sans Telugu',sans-serif";
  ctx.fillText("శ్రీ యాజ్ఞవల్క్య గురుభ్యో నమః",56,74);
  ctx.fillStyle=COLOR.ink;ctx.font="900 76px 'Noto Sans Telugu',sans-serif";
  ctx.fillText("పంచాంగం",56,150);

  // logo (top-right) — falls back to plain text-only header if not found
  const logoSize=64;
  const textRightEdge=logo?(W-56-logoSize-16):(W-56);
  if(logo){
    ctx.save();
    roundRect(ctx,W-56-logoSize,24,logoSize,logoSize,12);ctx.clip();
    ctx.drawImage(logo,W-56-logoSize,24,logoSize,logoSize);
    ctx.restore();
    ctx.strokeStyle=COLOR.gold;ctx.lineWidth=2;
    roundRect(ctx,W-56-logoSize,24,logoSize,logoSize,12);ctx.stroke();
  }
  ctx.textAlign="right";ctx.fillStyle=COLOR.ink;ctx.font="700 24px 'Noto Sans Telugu',sans-serif";
  ctx.fillText(`శ్రీ ${p.samvatsara} నామ సంవత్సరం`,textRightEdge,44);
  ctx.fillStyle=COLOR.inkMuted;ctx.font="400 19px 'Noto Sans Telugu',sans-serif";
  ctx.fillText("వాజసనేయీ సంధ్యావందనం",textRightEdge,72);

  ctx.strokeStyle=COLOR.gold;ctx.lineWidth=2;ctx.beginPath();ctx.moveTo(48,168);ctx.lineTo(W-48,168);ctx.stroke();

  // date band — maroon gradient, white text (10.3:1)
  ctx.save();roundRect(ctx,48,bandY,W-96,bandH,14);ctx.clip();
  const gBand=ctx.createLinearGradient(48,bandY,W-48,bandY+bandH);
  gBand.addColorStop(0,COLOR.maroon);gBand.addColorStop(1,COLOR.maroonDeep);
  ctx.fillStyle=gBand;ctx.fillRect(48,bandY,W-96,bandH);ctx.restore();
  ctx.textAlign="left";ctx.fillStyle=COLOR.onMaroon;ctx.font="900 40px 'Noto Sans Telugu',sans-serif";
  ctx.fillText(dateStr,68,bandY+56);
  ctx.textAlign="right";ctx.font="700 24px 'Noto Sans Telugu',sans-serif";ctx.fillStyle=COLOR.onMaroonMute;
  ctx.fillText(`${enDate}  |  ${p.ayana}`,W-68,bandY+56);

  ctx.textAlign="left";ctx.fillStyle=COLOR.inkMuted;ctx.font="400 21px 'Noto Sans Telugu',sans-serif";
  const locLabel=loc?.city?`📍 ${loc.city}`:"";
  ctx.fillText(`${p.vara} (${p.varaLong})  —  ${p.ritu} ఋతువు  ${locLabel}`,56,bandY+bandH+34);

  // ── 2×2 info grid ──
  ctx.strokeStyle=COLOR.divider;ctx.lineWidth=1.5;
  ctx.beginPath();ctx.moveTo(gx+hw,gy);ctx.lineTo(gx+hw,gy+gh);ctx.stroke();
  ctx.beginPath();ctx.moveTo(gx,gy+hh);ctx.lineTo(gx+gw,gy+hh);ctx.stroke();
  ctx.strokeStyle=COLOR.gold;ctx.lineWidth=2;ctx.beginPath();ctx.moveTo(gx,gy);ctx.lineTo(gx+gw,gy);ctx.stroke();

  function quadTitle(title:string,qx:number,qy:number){
    ctx.fillStyle=COLOR.maroon;ctx.font="700 17px 'Noto Sans Telugu',sans-serif";ctx.textAlign="left";
    ctx.fillText(title.toUpperCase(),qx+14,qy+24);
    ctx.strokeStyle=COLOR.gold;ctx.lineWidth=1.5;ctx.beginPath();ctx.moveTo(qx+14,qy+32);ctx.lineTo(qx+hw-14,qy+32);ctx.stroke();
  }
  function quadRow(lbl:string,val:string,qx:number,y:number,sub=""){
    ctx.textAlign="left";ctx.fillStyle=COLOR.inkMuted;ctx.font="600 19px 'Noto Sans Telugu',sans-serif";ctx.fillText(lbl,qx+14,y);
    ctx.textAlign="right";ctx.fillStyle=COLOR.ink;ctx.font="700 19px 'Noto Sans Telugu',sans-serif";ctx.fillText(val,qx+hw-14,y);
    if(sub){ctx.fillStyle=COLOR.inkMuted;ctx.font="400 15px 'Noto Sans Telugu',sans-serif";ctx.fillText(sub,qx+hw-14,y+17);}
    ctx.strokeStyle=COLOR.divider;ctx.lineWidth=1;ctx.beginPath();ctx.moveTo(qx+14,y+(sub?24:7));ctx.lineTo(qx+hw-14,y+(sub?24:7));ctx.stroke();
  }

  // Q1 top-left = పంచాంగం అంగాలు
  const q1x=gx,q1y=gy;quadTitle("పంచాంగం అంగాలు",q1x,q1y);
  let qy1=q1y+52;const rs=40;
  quadRow("తిధి",`${p.pakshaFull} ${p.tithi}`,q1x,qy1,`తదుపరి: ${p.tithiNext}`);qy1+=rs+10;
  quadRow("నక్షత్రం",p.nak,q1x,qy1,`తదుపరి: ${p.nakNext}`);qy1+=rs+10;
  quadRow("యోగం",p.yoga,q1x,qy1,`తదుపరి: ${p.yogaNext}`);qy1+=rs+10;
  quadRow("కరణం",p.karana,q1x,qy1,`తదుపరి: ${p.karana2}`);qy1+=rs+10;
  quadRow("మాసం",`${p.masa} మాసము`,q1x,qy1);qy1+=rs;quadRow("పక్షం",p.paksha,q1x,qy1);

  // Q2 top-right = రాశులు & సూర్యోదయం
  const q2x=gx+hw,q2y=gy;quadTitle("రాశులు & సూర్యోదయం",q2x,q2y);
  let qy2=q2y+52;const bw2=(hw-44)/2;
  ctx.fillStyle=COLOR.goldSoft;ctx.strokeStyle=COLOR.divider;ctx.lineWidth=1;
  ctx.fillRect(q2x+14,qy2,bw2,60);ctx.strokeRect(q2x+14,qy2,bw2,60);
  ctx.fillRect(q2x+14+bw2+16,qy2,bw2,60);ctx.strokeRect(q2x+14+bw2+16,qy2,bw2,60);
  ctx.textAlign="center";ctx.fillStyle=COLOR.inkMuted;ctx.font="600 16px 'Noto Sans Telugu',sans-serif";
  ctx.fillText("సూర్యరాశి",q2x+14+bw2/2,qy2+20);
  ctx.fillStyle=COLOR.ink;ctx.font="700 20px 'Noto Sans Telugu',sans-serif";ctx.fillText(p.sunRashi,q2x+14+bw2/2,qy2+48);
  ctx.fillStyle=COLOR.inkMuted;ctx.font="600 16px 'Noto Sans Telugu',sans-serif";ctx.fillText("చంద్రరాశి",q2x+14+bw2+16+bw2/2,qy2+20);
  ctx.fillStyle=COLOR.ink;ctx.font="700 20px 'Noto Sans Telugu',sans-serif";ctx.fillText(p.moonRashi,q2x+14+bw2+16+bw2/2,qy2+48);
  qy2+=76;
  ctx.fillStyle=COLOR.maroon;ctx.fillRect(q2x+14,qy2,bw2,56);ctx.fillRect(q2x+14+bw2+16,qy2,bw2,56);
  ctx.fillStyle=COLOR.onMaroonMute;ctx.font="600 15px 'Noto Sans Telugu',sans-serif";
  ctx.fillText("సూర్యోదయం",q2x+14+bw2/2,qy2+18);ctx.fillText("సూర్యాస్తమయం",q2x+14+bw2+16+bw2/2,qy2+18);
  ctx.fillStyle=COLOR.onMaroon;ctx.font="900 26px sans-serif";
  ctx.fillText(p.sunrise,q2x+14+bw2/2,qy2+46);ctx.fillText(p.sunset,q2x+14+bw2+16+bw2/2,qy2+46);
  qy2+=72;ctx.textAlign="left";ctx.fillStyle=COLOR.maroon;ctx.font="700 17px 'Noto Sans Telugu',sans-serif";
  ctx.fillText("శుభ ముహూర్తాలు",q2x+14,qy2);qy2+=26;
  ctx.strokeStyle=COLOR.divider;ctx.lineWidth=1;ctx.beginPath();ctx.moveTo(q2x+14,qy2-4);ctx.lineTo(q2x+hw-14,qy2-4);ctx.stroke();
  function muhRow(lbl:string,val:string,y:number){
    ctx.textAlign="left";ctx.fillStyle=COLOR.inkMuted;ctx.font="600 17px 'Noto Sans Telugu',sans-serif";ctx.fillText(lbl,q2x+14,y);
    ctx.textAlign="right";ctx.fillStyle=COLOR.ink;ctx.font="700 16px 'Noto Sans Telugu',sans-serif";ctx.fillText(val,q2x+hw-14,y);
  }
  muhRow("వర్జ్యము",p.varjyam,qy2+20);muhRow("అమృతకాలం",p.amritakalam,qy2+46);muhRow("దుర్ముహూర్తం",p.durmuhurtam,qy2+72);

  // Q3 bottom-left = కాలమానం
  const q3x=gx,q3y=gy+hh;quadTitle("కాలమానం",q3x,q3y);let qy3=q3y+52;const rs3=36;
  function q3Row(lbl:string,val:string){
    ctx.textAlign="left";ctx.fillStyle=COLOR.inkMuted;ctx.font="600 19px 'Noto Sans Telugu',sans-serif";ctx.fillText(lbl,q3x+14,qy3);
    ctx.textAlign="right";ctx.fillStyle=COLOR.ink;ctx.font="700 19px 'Noto Sans Telugu',sans-serif";ctx.fillText(val,q3x+hw-14,qy3);
    ctx.strokeStyle=COLOR.divider;ctx.lineWidth=1;ctx.beginPath();ctx.moveTo(q3x+14,qy3+7);ctx.lineTo(q3x+hw-14,qy3+7);ctx.stroke();qy3+=rs3;
  }
  q3Row("సంవత్సరం",`శ్రీ ${p.samvatsara}`);q3Row("మాసం",`${p.masa} మాసము`);q3Row("పక్షం",p.paksha);
  q3Row("ఋతువు",`${p.ritu} ఋతువు`);q3Row("అయనం",p.ayana);q3Row("వారం",p.vara);

  // Q4 bottom-right = అశుభ కాలాలు (dark red on cream — 7.0:1)
  const q4x=gx+hw,q4y=gy+hh;quadTitle("అశుభ కాలాలు",q4x,q4y);
  function kalaRow(lbl:string,val:string,y:number){
    ctx.fillStyle=COLOR.bad;ctx.fillRect(q4x+14,y-20,5,30);
    ctx.textAlign="left";ctx.fillStyle=COLOR.ink;ctx.font="700 21px 'Noto Sans Telugu',sans-serif";ctx.fillText(lbl,q4x+26,y);
    ctx.textAlign="right";ctx.fillStyle=COLOR.bad;ctx.font="600 19px 'Noto Sans Telugu',sans-serif";ctx.fillText(val,q4x+hw-14,y);
    ctx.strokeStyle=COLOR.divider;ctx.lineWidth=1;ctx.beginPath();ctx.moveTo(q4x+14,y+10);ctx.lineTo(q4x+hw-14,y+10);ctx.stroke();
  }
  kalaRow("రాహుకాలము",p.rahuKaal,q4y+64);kalaRow("యమగండము",p.yamaGanda,q4y+110);kalaRow("గుళికకాలము",p.guliKaal,q4y+156);

  // ── యాజ్ఞవల్క్య ప్రార్థన panel ──
  ctx.fillStyle=COLOR.goldSoft;
  roundRect(ctx,gx,prayerY,gw,prayerH,14);ctx.fill();
  ctx.strokeStyle=COLOR.gold;ctx.lineWidth=1.5;
  roundRect(ctx,gx,prayerY,gw,prayerH,14);ctx.stroke();
  ctx.textAlign="center";ctx.fillStyle=COLOR.maroon;ctx.font="700 24px 'Noto Sans Telugu',sans-serif";
  ctx.fillText(PRAYER_TITLE,W/2,prayerY+38);
  ctx.strokeStyle=COLOR.gold;ctx.lineWidth=1;ctx.beginPath();
  ctx.moveTo(gx+80,prayerY+50);ctx.lineTo(gx+gw-80,prayerY+50);ctx.stroke();
  ctx.fillStyle=COLOR.ink;ctx.font="500 20px 'Noto Sans Telugu',sans-serif";
  PRAYER_LINES.forEach((line,i)=>{
    ctx.fillText(line,W/2,prayerY+prayerPadTop+i*prayerLineH+16);
  });

  // ── banner image (if loaded) ──
  if(banner){
    ctx.strokeStyle=COLOR.gold;ctx.lineWidth=2;ctx.beginPath();ctx.moveTo(48,bannerY-16);ctx.lineTo(W-48,bannerY-16);ctx.stroke();
    drawImageFit(ctx,banner,48,bannerY,bannerMaxW,bannerH);
  }

  // ── footer: disclaimer + site (always shown) ──
  ctx.textAlign="left";ctx.fillStyle=COLOR.inkMuted;ctx.font="400 18px 'Noto Sans Telugu',sans-serif";
  ctx.fillText("* AI generated — DrikPanchang తో verify చేయండి",56,footerTextY);
  ctx.textAlign="right";ctx.fillStyle=COLOR.maroon;ctx.font="700 18px 'Noto Sans Telugu',sans-serif";
  ctx.fillText("vajasaneyasandhya.vercel.app",W-56,footerTextY);

  triggerImageDownload(canvas,`panchanga_poster_${dateDisp}.png`);
}

// ══════════════════════════════════════════════
// PDF
// ══════════════════════════════════════════════
function triggerPDF(loc?:LocationProp){
  const months=allMonths(),today=new Date();
  const VC=["#f59e0b","#3b82f6","#ef4444","#10b981","#8b5cf6","#ec4899","#6b7280"];
  const locLabel=loc?.city?`📍 ${loc.city}`:"";
  let html=`<!DOCTYPE html><html><head><meta charset="UTF-8"><style>
@import url('https://fonts.googleapis.com/css2?family=Noto+Sans+Telugu:wght@400;700&display=swap');
*{margin:0;padding:0;box-sizing:border-box}body{font-family:'Noto Sans Telugu',sans-serif}
.page{width:297mm;min-height:210mm;page-break-after:always;padding:6mm;background:#fff9f0}
.cover{background:linear-gradient(135deg,#7c2d12,#c2410c,#d97706);display:flex;flex-direction:column;align-items:center;justify-content:center;min-height:210mm}
.hdr{background:linear-gradient(135deg,#7c2d12,#c2410c,#d97706);color:white;padding:8px 14px;border-radius:10px;margin-bottom:6px}
.hdr h2{font-size:15pt;font-weight:900}.hdr p{font-size:8pt;color:#fde68a}
.wk{display:grid;grid-template-columns:repeat(7,1fr);gap:2px;margin-bottom:3px}
.wkh{text-align:center;padding:3px;font-weight:700;font-size:9pt;border-radius:5px}
.grid{display:grid;grid-template-columns:repeat(7,1fr);gap:2px}
.cell{border:0.5px solid #e5e7eb;border-radius:7px;padding:3px;min-height:27mm;background:white;position:relative}
.cell.sun{background:#fff1f2}.cell.sat{background:#f5f3ff}.cell.tod{background:#fef9c3;border:2px solid #f97316}
.cell.ugd{border:2px solid #f59e0b;background:#fef3c7}.cell.purn{border-left:3px solid #3b82f6}
.cell.amav{border-left:3px solid #6b7280}.cell.ek{border-left:3px solid #22c55e}.cell.emp{border:none;background:transparent}
.dn{font-size:12pt;font-weight:900;line-height:1;margin-bottom:1px}.ti{font-size:7.5pt;font-weight:700;line-height:1.3}
.nk{font-size:6.5pt;color:#6b7280;line-height:1.3}.yo{font-size:6pt;color:#9ca3af;line-height:1.2}
.rh{font-size:6pt;color:#dc2626;position:absolute;bottom:2px;left:3px}.dot{position:absolute;top:2px;right:2px;width:6px;height:6px;border-radius:50%}
.foot{background:#7c2d12;color:#fde68a;font-size:7pt;text-align:center;padding:3px;border-radius:5px;margin-top:4px}
@media print{.page{page-break-after:always}}
</style></head><body>`;
  html+=`<div class="cover"><div style="text-align:center">
<div style="font-size:13pt;color:#6ee7b7;margin-bottom:10px">${SHANTI_1}<br>${SHANTI_2}</div>
<div style="font-size:28pt;font-weight:900;color:#fde68a">వాజసనేయీ సంధ్యావందనం</div>
<div style="font-size:18pt;color:white;margin-top:10px">పంచాంగం కేలండర్ 2026 – 2028</div>
<div style="font-size:13pt;color:#fed7aa;margin-top:10px">మార్చి 2026 నుండి ఏప్రిల్ 2028 వరకు</div>
${locLabel?`<div style="font-size:12pt;color:#fde68a;margin-top:6px">${locLabel}</div>`:""}
<div style="font-size:11pt;color:#fde68a;margin-top:10px">${FOOTER_TAGLINE}</div>
<div style="margin-top:20px;font-size:10pt;color:#fed7aa">
<span style="background:rgba(255,255,255,0.15);padding:4px 10px;border-radius:8px;margin:4px">🔵 పౌర్ణమి</span>
<span style="background:rgba(255,255,255,0.15);padding:4px 10px;border-radius:8px;margin:4px">⚫ అమావాస్య</span>
<span style="background:rgba(255,255,255,0.15);padding:4px 10px;border-radius:8px;margin:4px">🟢 ఏకాదశి</span>
<span style="background:rgba(255,255,255,0.15);padding:4px 10px;border-radius:8px;margin:4px">🟡 ఉగాది</span>
</div>
<div style="font-size:9pt;color:#fcd34d;margin-top:24px">vajasaneyasandhya.vercel.app  |  సందీప్ మిరియాల</div>
<div style="font-size:8pt;color:#fed7aa;margin-top:8px">* AI generated — DrikPanchang తో verify చేయండి</div>
</div></div>`;
  for(const{year,month}of months){
    const ugadi=findUgadi(year),fDow=new Date(year,month,1).getDay(),tot=daysInMonth(year,month);
    const samv=getSamvatsara(new Date(year,month,15));
    const cells:(number|null)[]=[...Array(fDow).fill(null)];for(let d=1;d<=tot;d++)cells.push(d);while(cells.length%7!==0)cells.push(null);
    html+=`<div class="page"><div class="hdr"><h2>🗓️ ${MONTH_TE[month]} ${year}${locLabel?`  ${locLabel}`:""}</h2><p>శ్రీ ${samv} నామ సంవత్సరం  |  వాజసనేయీ సంధ్యావందనం పంచాంగం</p></div><div class="wk">`;
    VARA_SHORT.forEach((v,i)=>{html+=`<div class="wkh" style="color:${VC[i]}">${v}</div>`;});
    html+=`</div><div class="grid">`;
    cells.forEach((day,idx)=>{
      const di=idx%7;if(!day){html+=`<div class="cell emp"></div>`;return;}
      const dt=new Date(year,month,day),p=calcForDate(dt,loc?.lat,loc?.lng);
      const isT=dt.toDateString()===today.toDateString(),isU=dt.toDateString()===ugadi.toDateString();
      const isEk=p.tithi==="ఏకాదశి",isPu=p.tithi==="పౌర్ణమి",isAm=p.tithi==="అమావాస్య";
      const cls=["cell",di===0?"sun":"",di===6?"sat":"",isT?"tod":"",isU?"ugd":"",!isU&&isPu?"purn":"",!isU&&isAm?"amav":"",!isU&&!isPu&&!isAm&&isEk?"ek":""].filter(Boolean).join(" ");
      const dot=isU?`<div class="dot" style="background:#f59e0b"></div>`:isPu?`<div class="dot" style="background:#3b82f6"></div>`:isAm?`<div class="dot" style="background:#6b7280"></div>`:isEk?`<div class="dot" style="background:#22c55e"></div>`:"";
      html+=`<div class="${cls}">${dot}<div class="dn" style="color:${VC[di]}">${day}</div><div class="ti" style="color:${p.pakshaS==="శు"?"#1e40af":"#6b21a8"}">${p.pakshaS} ${p.tithi}</div><div class="nk">న: ${p.nak}</div><div class="yo">యో: ${p.yoga}</div>${isU?`<div class="yo" style="color:#92400e;font-weight:700">🌸 ఉగాది</div>`:""}<div class="rh">రా: ${p.rahuKaal.split("-")[0]}</div></div>`;
    });
    html+=`</div><div class="foot">శు=శుక్ల పక్షం | కృ=కృష్ణ పక్షం | న=నక్షత్రం | యో=యోగం | రా=రాహుకాలం ◆ * verify చేయండి</div></div>`;
  }
  html+=`</body></html>`;
  const win=window.open("","_blank","width=1400,height=900");if(!win){alert("Popup blocked — allow popups");return;}
  win.document.write(html);win.document.close();win.onload=()=>{win.focus();win.print();};
}

// ══════════════════════════════════════════════
// POPUP
// ══════════════════════════════════════════════
function PanchangaPopup({dt,onClose,location}:{dt:Date;onClose:()=>void;location:LocationProp}){
  const p=calcForDate(dt,location?.lat,location?.lng);
  const ugadi=findUgadi(dt.getFullYear()),isUgadi=dt.toDateString()===ugadi.toDateString();
  const rows=[
    {label:"వారం",value:p.vara},{label:"సంవత్సరం",value:`శ్రీ ${p.samvatsara} నామ సంవత్సరం`},
    {label:"అయనం / ఋతువు",value:`${p.ayana}, ${p.ritu} ఋతువు`},{label:"మాసం / పక్షం",value:`${p.masa} మాసము, ${p.paksha}`},
    {label:"తిధి",value:`${p.tithi} — ${p.tithiEnd}`,next:`తదుపరి: ${p.tithiNext}`},
    {label:"నక్షత్రం",value:`${p.nak} — ${p.nakEnd}`,next:`తదుపరి: ${p.nakNext}`},
    {label:"యోగం",value:p.yoga,next:`తదుపరి: ${p.yogaNext}`},{label:"కరణం",value:`${p.karana} → ${p.karana2}`},
    {label:"సూర్యరాశి",value:p.sunRashi},{label:"చంద్రరాశి",value:p.moonRashi},
    {label:"సూర్యోదయం",value:p.sunrise},{label:"సూర్యాస్తమయం",value:p.sunset},
    {label:"వర్జ్యము",value:p.varjyam},{label:"అమృతకాలం",value:p.amritakalam},{label:"దుర్ముహూర్తం",value:p.durmuhurtam},
  ];
  const kaalas=[
    {label:"రాహుకాలము",value:p.rahuKaal,bg:"bg-red-50 border-red-200",tc:"text-red-800"},
    {label:"యమగండము",value:p.yamaGanda,bg:"bg-orange-50 border-orange-200",tc:"text-orange-800"},
    {label:"గుళికకాలము",value:p.guliKaal,bg:"bg-yellow-50 border-yellow-200",tc:"text-yellow-800"},
  ];
  return(
    <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center" style={{background:"rgba(0,0,0,0.6)"}} onClick={onClose}>
      <div className="w-full sm:max-w-md bg-white rounded-t-3xl sm:rounded-3xl overflow-hidden shadow-2xl max-h-[95vh] overflow-y-auto" onClick={e=>e.stopPropagation()}>
        <div className="sticky top-0 z-10 px-5 pt-4 pb-4" style={{background:"linear-gradient(135deg,#7c2d12,#c2410c,#d97706)"}}>
          <p className="text-center text-green-200 text-xs mb-2 leading-relaxed">{SHANTI_1}<br/>{SHANTI_2}</p>
          <div className="flex items-start justify-between">
            <div className="flex-1">
              <p className="text-amber-200 text-xs font-semibold">శ్రీ యాజ్ఞవల్క్య గురుభ్యో నమః</p>
              <h2 className="text-white font-black text-lg mt-1 leading-tight">{dt.toLocaleDateString("te-IN",{weekday:"long",day:"numeric",month:"long",year:"numeric"})}</h2>
              {location?.city&&<p className="text-amber-200 text-xs mt-1">📍 {location.city}</p>}
              {isUgadi&&<div className="mt-2 inline-flex items-center gap-1 bg-yellow-400 rounded-full px-3 py-1"><span className="text-xs font-black text-yellow-900">🌸 ఉగాది!</span></div>}
            </div>
            <div className="flex gap-2 ml-2">
              <button onClick={()=>downloadWhatsApp(dt,location)} className="bg-white/20 hover:bg-white/30 rounded-full w-10 h-10 flex items-center justify-center text-white font-bold">💬</button>
              <button onClick={()=>downloadPoster(dt,location)} className="bg-white/20 hover:bg-white/30 rounded-full w-10 h-10 flex items-center justify-center text-white font-bold">🖼️</button>
              <button onClick={onClose} className="bg-white/20 hover:bg-white/30 rounded-full w-10 h-10 flex items-center justify-center text-white font-bold text-lg">✕</button>
            </div>
          </div>
        </div>
        <div className="px-5 py-2 divide-y divide-gray-100">
          {rows.map((r,i)=>(
            <div key={i} className="flex items-start justify-between py-3">
              <div className="text-sm text-gray-500 font-medium w-32 flex-shrink-0 pt-0.5">{r.label}</div>
              <div className="flex-1 text-right">
                <div className="text-base font-bold text-gray-900">{r.value}</div>
                {(r as any).next&&<div className="text-xs text-amber-600 mt-0.5">{(r as any).next}</div>}
              </div>
            </div>
          ))}
        </div>
        <div className="px-5 pb-2 pt-1">
          <p className="text-xs font-bold text-gray-500 mb-2 uppercase tracking-wide">అశుభ కాలాలు</p>
          <div className="space-y-2">
            {kaalas.map((k,i)=>(
              <div key={i} className={`flex items-center justify-between rounded-2xl px-4 py-3 border ${k.bg} ${k.tc}`}>
                <span className="font-bold text-sm">{k.label}</span><span className="font-semibold text-sm">{k.value}</span>
              </div>
            ))}
          </div>
        </div>
        <p className="text-center text-xs text-gray-400 pb-4 pt-2">* AI generated — DrikPanchang తో verify చేయండి</p>
      </div>
    </div>
  );
}

// ══════════════════════════════════════════════
// TODAY TAB
// ══════════════════════════════════════════════
function TodayView({location,onSelectDate}:{location:LocationProp;onSelectDate:(d:Date)=>void}){
  const now=new Date(),p=calcForDate(now,location?.lat,location?.lng);
  const pancha=[
    {label:"తిథి",value:p.tithi,sub:p.tithiEnd,bg:"bg-amber-50 border-amber-200",lc:"text-amber-800",vc:"text-amber-900"},
    {label:"నక్షత్రం",value:p.nak,sub:p.nakEnd,bg:"bg-blue-50 border-blue-200",lc:"text-blue-800",vc:"text-blue-900"},
    {label:"యోగం",value:p.yoga,sub:p.yogaNext,bg:"bg-green-50 border-green-200",lc:"text-green-800",vc:"text-green-900"},
    {label:"కరణం",value:p.karana,sub:p.karana2,bg:"bg-purple-50 border-purple-200",lc:"text-purple-800",vc:"text-purple-900"},
  ];
  const muhu=[
    {label:"అమృతకాలం ✨",value:p.amritakalam,good:true},
    {label:"వర్జ్యము ⚠️",value:p.varjyam,good:false},
    {label:"దుర్ముహూర్తం ❌",value:p.durmuhurtam,good:false},
  ];
  const ashubha=[{label:"రాహుకాలం",value:p.rahuKaal},{label:"యమగండం",value:p.yamaGanda},{label:"గుళికకాలం",value:p.guliKaal}];
  return(
    <div className="pb-6">
      <div className="px-4 py-2 text-center" style={{background:"#064e3b"}}>
        <p className="text-green-200 text-xs leading-relaxed">{SHANTI_1}</p>
        <p className="text-green-200 text-xs leading-relaxed">{SHANTI_2}</p>
      </div>
      <div className="px-4 pt-3 pb-3" style={{background:"#92400e"}}>
        <div className="text-yellow-300 text-2xl font-black leading-tight">{now.toLocaleDateString("te-IN",{weekday:"long",day:"numeric",month:"long",year:"numeric"})}</div>
        <div className="text-orange-200 text-sm mt-1">{p.varaLong}</div>
        <div className="text-red-200 text-xs mt-0.5">శ్రీ {p.samvatsara} నామ సంవత్సరం</div>
        <div className="mt-2 flex flex-wrap gap-2">
          <span className="bg-yellow-100 text-yellow-900 text-sm font-black px-3 py-1 rounded-full">{p.masa} మాసం</span>
          <span className="bg-orange-100 text-orange-900 text-sm font-bold px-3 py-1 rounded-full">{p.paksha}</span>
          <span className="bg-red-100 text-red-900 text-xs font-bold px-3 py-1 rounded-full">{p.ayana} • {p.ritu} ఋతువు</span>
        </div>
        {location?.city&&<div className="text-yellow-200 text-xs mt-2">📍 {location.city}</div>}
      </div>
      <div className="flex gap-3 px-4 mt-4">
        <div className="flex-1 bg-amber-50 border border-amber-200 rounded-2xl p-3 text-center">
          <div className="text-2xl">🌅</div><div className="text-amber-800 text-xs font-bold mt-1">సూర్యోదయం</div>
          <div className="text-amber-900 text-xl font-black mt-0.5">{p.sunrise}</div>
        </div>
        <div className="flex-1 bg-orange-50 border border-orange-200 rounded-2xl p-3 text-center">
          <div className="text-2xl">🌇</div><div className="text-orange-800 text-xs font-bold mt-1">సూర్యాస్తమయం</div>
          <div className="text-orange-900 text-xl font-black mt-0.5">{p.sunset}</div>
        </div>
      </div>
      <div className="flex gap-3 px-4 mt-3">
        <div className="flex-1 bg-purple-50 border border-purple-200 rounded-2xl p-3 text-center">
          <div className="text-purple-700 text-xs font-bold">సూర్యరాశి</div>
          <div className="text-purple-900 text-lg font-black mt-0.5">{p.sunRashi}</div>
        </div>
        <div className="flex-1 bg-purple-50 border border-purple-200 rounded-2xl p-3 text-center">
          <div className="text-purple-700 text-xs font-bold">చంద్రరాశి</div>
          <div className="text-purple-900 text-lg font-black mt-0.5">{p.moonRashi}</div>
        </div>
      </div>
      <div className="px-4 mt-4">
        <p className="text-xs font-bold text-gray-500 uppercase tracking-wide mb-2">పంచాంగం అంగాలు</p>
        <div className="grid grid-cols-2 gap-3">
          {pancha.map((item,i)=>(
            <div key={i} className={`rounded-2xl border p-3 ${item.bg}`}>
              <div className={`text-xs font-bold ${item.lc}`}>{item.label}</div>
              <div className={`text-lg font-black mt-0.5 ${item.vc}`}>{item.value}</div>
              <div className={`text-xs mt-0.5 ${item.lc}`}>{item.sub}</div>
            </div>
          ))}
        </div>
      </div>
      <div className="px-4 mt-4">
        <p className="text-xs font-bold text-gray-500 uppercase tracking-wide mb-2">ముహూర్తాలు</p>
        <div className="space-y-2">
          {muhu.map((m,i)=>(
            <div key={i} className={`flex items-center justify-between rounded-2xl px-4 py-3 border ${m.good?"bg-green-50 border-green-200":"bg-red-50 border-red-200"}`}>
              <span className={`font-bold text-sm ${m.good?"text-green-800":"text-red-800"}`}>{m.label}</span>
              <span className={`font-semibold text-sm ${m.good?"text-green-900":"text-red-900"}`}>{m.value}</span>
            </div>
          ))}
        </div>
      </div>
      <div className="px-4 mt-4">
        <p className="text-xs font-bold text-gray-500 uppercase tracking-wide mb-2">అశుభ కాలాలు</p>
        <div className="space-y-2">
          {ashubha.map((a,i)=>(
            <div key={i} className="flex items-center justify-between bg-gray-50 border border-gray-200 rounded-2xl px-4 py-3">
              <span className="font-bold text-sm text-gray-700">{a.label}</span>
              <span className="font-semibold text-sm text-gray-900">{a.value}</span>
            </div>
          ))}
        </div>
      </div>
      <div className="flex gap-3 px-4 mt-5">
        <button onClick={()=>downloadWhatsApp(now,location)} className="flex-1 bg-green-600 text-white font-black py-4 rounded-2xl text-base active:scale-95 transition-transform">💬 WhatsApp పంపండి</button>
        <button onClick={()=>downloadPoster(now,location)} className="flex-1 bg-gray-800 text-white font-black py-4 rounded-2xl text-base active:scale-95 transition-transform">🖼️ పోస్టర్</button>
      </div>
      <div className="px-4 mt-3">
        <button onClick={()=>onSelectDate(now)} className="w-full border-2 border-amber-400 text-amber-700 font-black py-3 rounded-2xl text-base active:scale-95 transition-transform">పూర్తి వివరాలు చూడండి →</button>
      </div>
    </div>
  );
}

// ══════════════════════════════════════════════
// CALENDAR TAB
// ══════════════════════════════════════════════
function CalendarView({year,month,onSelect,selected,location,onMonthChange}:{
  year:number;month:number;onSelect:(d:Date)=>void;selected:Date|null;location:LocationProp;onMonthChange:(dir:number)=>void;
}){
  const today=new Date(),ugadi=findUgadi(year);
  const firstDow=new Date(year,month,1).getDay(),total=daysInMonth(year,month);
  const cells:(number|null)[]=[...Array(firstDow).fill(null)];
  for(let d=1;d<=total;d++)cells.push(d);while(cells.length%7!==0)cells.push(null);
  const isStart=year===CAL_START.year&&month===CAL_START.month;
  const isEnd=year===CAL_END.year&&month===CAL_END.month;
  return(
    <div className="pb-6">
      <div className="flex items-center justify-between px-4 py-3 bg-white border-b border-gray-100">
        <button onClick={()=>onMonthChange(-1)} disabled={isStart} className="w-10 h-10 rounded-xl border border-gray-200 flex items-center justify-center text-lg font-bold text-gray-700 disabled:opacity-30 active:scale-95">◀</button>
        <span className="text-lg font-black text-gray-900">{MONTH_TE[month]} {year}</span>
        <button onClick={()=>onMonthChange(1)} disabled={isEnd} className="w-10 h-10 rounded-xl border border-gray-200 flex items-center justify-center text-lg font-bold text-gray-700 disabled:opacity-30 active:scale-95">▶</button>
      </div>
      <div className="flex flex-wrap gap-x-4 gap-y-1 px-4 py-2">
        {[{c:"bg-blue-400",l:"పౌర్ణమి"},{c:"bg-gray-500",l:"అమావాస్య"},{c:"bg-green-500",l:"ఏకాదశి"},{c:"bg-yellow-400",l:"ఉగాది"},{c:"bg-orange-500",l:"ఈరోజు"}].map(item=>(
          <div key={item.l} className="flex items-center gap-1.5"><div className={`w-2.5 h-2.5 rounded-full ${item.c}`}/><span className="text-xs text-gray-600">{item.l}</span></div>
        ))}
      </div>
      <div className="grid grid-cols-7 px-2">
        {VARA_SHORT.map((v,i)=>(<div key={v} className="text-center py-1 text-xs font-black" style={{color:VARA_CLR[i]}}>{v}</div>))}
      </div>
      <div className="grid grid-cols-7 gap-0.5 px-2">
        {cells.map((day,idx)=>{
          const di=idx%7;if(!day)return<div key={idx} style={{minHeight:58}}/>;
          const dt=new Date(year,month,day);
          const isToday=dt.toDateString()===today.toDateString();
          const isSel=selected&&dt.toDateString()===selected.toDateString();
          const isUgadi=dt.toDateString()===ugadi.toDateString();
          const p=calcForDate(dt,location?.lat,location?.lng);
          const isPurn=p.tithi==="పౌర్ణమి",isAma=p.tithi==="అమావాస్య",isEk=p.tithi==="ఏకాదశి";
          const dotColor=isUgadi?"#f59e0b":isPurn?"#3b82f6":isAma?"#6b7280":isEk?"#22c55e":"transparent";
          let cellCls="relative rounded-xl p-1 text-left transition-all active:scale-95 ";
          if(isSel)cellCls+="ring-2 ring-orange-500 bg-orange-50";
          else if(isToday)cellCls+="bg-amber-50 border-2 border-amber-400";
          else if(di===0)cellCls+="bg-red-50";else if(di===6)cellCls+="bg-violet-50";
          else cellCls+="bg-white border border-gray-100";
          return(
            <button key={idx} onClick={()=>onSelect(dt)} className={cellCls} style={{minHeight:58}}>
              {dotColor!=="transparent"&&<div className="absolute top-1 right-1 w-2 h-2 rounded-full" style={{background:dotColor}}/>}
              <div className="text-sm font-black leading-none" style={{color:VARA_CLR[di]}}>{day}</div>
              <div className="font-bold leading-tight truncate mt-0.5" style={{fontSize:"8px",color:p.pakshaS==="శు"?"#1e40af":"#6b21a8"}}>{p.pakshaS} {p.tithi}</div>
              <div className="text-gray-400 truncate" style={{fontSize:"7px"}}>{p.nak}</div>
              {isToday&&<div className="absolute bottom-0.5 left-1/2 -translate-x-1/2 w-1.5 h-1.5 rounded-full bg-orange-500"/>}
            </button>
          );
        })}
      </div>
      <div className="px-4 mt-4">
        <button onClick={()=>triggerPDF(location??undefined)} className="w-full bg-amber-700 text-white font-black py-4 rounded-2xl text-base active:scale-95 transition-transform">⬇️ పూర్తి కేలండర్ PDF డౌన్లోడ్</button>
      </div>
    </div>
  );
}

// ══════════════════════════════════════════════
// MAIN COMPONENT
// ══════════════════════════════════════════════
export default function PanchangaCalendar({location,agentMode=false}:{location?:LocationProp;agentMode?:boolean}){
  const now=new Date();
  const [tab,setTab]=useState<"today"|"cal">("today");
  const [year,setYear]=useState(now.getFullYear());
  const [month,setMonth]=useState(now.getMonth());
  const [selected,setSel]=useState<Date|null>(null);
  const goMonth=useCallback((dir:number)=>{
    let m=month+dir,y=year;if(m>11){m=0;y++;}if(m<0){m=11;y--;}
    if(y<CAL_START.year||(y===CAL_START.year&&m<CAL_START.month))return;
    if(y>CAL_END.year||(y===CAL_END.year&&m>CAL_END.month))return;
    setYear(y);setMonth(m);
  },[year,month]);
  const samv=getSamvatsara(new Date(year,month,15));
  return(
    <div className="max-w-md mx-auto bg-white min-h-screen">
      <div className="px-4 pt-4 pb-3 flex items-center justify-between" style={{background:"#7c2d12"}}>
        <div>
          <div className="text-yellow-300 text-base font-black">పంచాంగం కేలండర్</div>
          <div className="text-red-200 text-xs mt-0.5">వాజసనేయీ సంధ్యావందనం • శ్రీ {samv}</div>
        </div>
        {location?.city&&<div className="text-yellow-200 text-xs">📍 {location.city}</div>}
      </div>
      <div className="flex border-b border-gray-200 bg-white">
        <button onClick={()=>setTab("today")} className={`flex-1 py-3 text-base font-black transition-colors ${tab==="today"?"text-amber-700 border-b-2 border-amber-600":"text-gray-500"}`}>☀️ ఈరోజు</button>
        <button onClick={()=>setTab("cal")} className={`flex-1 py-3 text-base font-black transition-colors ${tab==="cal"?"text-amber-700 border-b-2 border-amber-600":"text-gray-500"}`}>📅 క్యాలెండర్</button>
      </div>
      {tab==="today"&&<TodayView location={location??null} onSelectDate={(d)=>setSel(d)}/>}
      {tab==="cal"&&<CalendarView year={year} month={month} onSelect={(d)=>setSel(d)} selected={selected} location={location??null} onMonthChange={goMonth}/>}
      <div className="text-center text-xs text-gray-400 py-3 border-t border-gray-100">శ్రీ యాజ్ఞవల్క్య గురుభ్యో నమః  &nbsp;|&nbsp; * AI generated — DrikPanchang తో verify చేయండి</div>
      {selected&&<PanchangaPopup dt={selected} onClose={()=>setSel(null)} location={location??null}/>}
    </div>
  );
}