"use client";

import React, { useMemo, useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import Image from "next/image";
import { PersonIcon as User, SunIcon as Sun, SparkIcon as Sparkles, ArrowRightIcon as ArrowRight, BookIcon as BookOpen, PinIcon as MapPin, SearchIcon as Search, ChatIcon as MessageCircle, SortDownIcon as ChevronDown, MicIcon as Mic, DownloadIcon as Download, CalendarIcon as Calendar, FileIcon as FileText, ImageIcon as ImageIcon } from "@yuktishaalaa/yuktai/icons";
import { FileIcon as ScrollText } from "@yuktishaalaa/yuktai/icons";
import { BrainIcon as Brain, LockIcon as Lock, HeartIcon as Heart, WifiOffIcon as WifiOff } from "@yuktishaalaa/yuktai/icons";
import { FactCheckIcon as ListChecks, ShieldCheckIcon as ShieldCheck } from "@yuktishaalaa/yuktai/icons";
import { ritualsMantras } from "@/data/ritualsMantras";
import { shuklaYajurveda } from "@/data/veda/shuklayajurveda";
import type { AgentResult } from "@/lib/agents/usePanchangaAgent";

type Props = {
  className?: string;
  compact?: boolean;
  label?: string;
  showLogo?: boolean;
  agent?: AgentResult;
};

const TEAL_800 = "#0F4C43";
const TEAL_900 = "#0B3A33";
const BRONZE_800 = "#6B4520";
const CREAM = "#F0F7F5";
const CREAM_BORDER = "#C7DAD5";

function getSandhyaLabel(date: Date) {
  const hour = date.getHours();
  if (hour >= 4 && hour < 11) return "🌅 ప్రాతః";
  if (hour >= 11 && hour < 16) return "☀️ మాధ్యాహ్నిక";
  if (hour >= 16 && hour < 20) return "🌇 సాయంత్ర";
  return null;
}

// Compact "what you can do here" feature list — icon + short label,
// rendered as chips instead of prose so it can be scanned in seconds.
const FEATURE_HIGHLIGHTS = [
  { icon: BookOpen, text: "30+ మంత్రాలు స్వరసహితంగా" },
  { icon: ScrollText, text: "భగవద్గీత శ్లోకం వారీగా" },
  { icon: Mic, text: "తెలుగు వాయిస్ — అన్ని బ్రౌజర్లలో" },
  { icon: Calendar, text: "ప్రతిరోజు పంచాంగం" },
  { icon: MessageCircle, text: "AI సహాయకుడు" },
  { icon: User, text: "ప్రవర వివరాలు" },
  { icon: ListChecks, text: "జప లెక్క ట్రాకర్" },
  { icon: Download, text: "పోస్టర్లు & PDF డౌన్‌లోడ్" },
  { icon: WifiOff, text: "ఆఫ్‌లైన్‌లో వాడుక (PWA)" },
  { icon: ShieldCheck, text: "100% ప్రైవసీ — డేటా ఫోన్‌లోనే" },
];

export default function StartSandhyavandanamButton({
  className = "",
  compact = false,
  label,
  showLogo = true,
  agent,
}: Props) {
  const router = useRouter();

  const ritualKeys = Object.keys(ritualsMantras ?? {});
  const firstRitualKey = ritualKeys.length > 0 ? ritualKeys[0] : null;

  const generalKeys = Object.keys(shuklaYajurveda ?? {});
  const firstGeneralKey = generalKeys.length > 0 ? generalKeys[0] : null;

  const [currentTime, setCurrentTime] = useState<Date | null>(null);
  const [aboutOpen, setAboutOpen] = useState(false);

  useEffect(() => {
    if (agent) return;
    const update = () => setCurrentTime(new Date());
    update();
    const interval = setInterval(update, 60_000);
    return () => clearInterval(interval);
  }, [agent]);

  const primaryLabel = useMemo(() => {
    if (label) return label;
    if (agent?.status === "success" && agent.sandhyaType) {
      return `${agent.label} సంధ్యావందనం`;
    }
    const fallback = currentTime ? getSandhyaLabel(currentTime) : null;
    return fallback ? `${fallback} సంధ్యావందనం` : "సంధ్యావందనం ప్రారంభించండి";
  }, [label, agent, currentTime]);

  const isRahuKaal = agent?.isRahuKaal ?? false;
  const sandhyaActive = agent?.displayMode === "sandhya_active";
  const primaryDisabled = !firstRitualKey || isRahuKaal;

  // Grouped: personal practice tools, then reference/community tools —
  // matches how the PDF itself groups these (అనుష్ఠానం/ప్రవర as private
  // personal-data features vs. గ్రంథాలయం/చాట్ as shared/reference features).
  const actionGrid = [
    {
      key: "general",
      icon: BookOpen,
      text: "శ్లోకాలు",
      onClick: () => firstGeneralKey && router.push(`/generalmantras/${firstGeneralKey}`),
      disabled: !firstGeneralKey,
    },
    {
      key: "anushtanam",
      icon: ListChecks,
      text: "అనుష్ఠానం లెక్క",
      onClick: () => router.push("/practicetracker"),
    },
    {
      key: "kshetra",
      icon: MapPin,
      text: "క్షేత్ర సంకల్పం",
      onClick: () => router.push("/kshetrasankalpa"),
    },
    {
      key: "pravar",
      icon: User,
      text: "మీ ప్రవర తెలుసుకోండి",
      onClick: () => router.push("/pravarform"),
    },
    {
      key: "quiz",
      icon: Brain,
      text: "మహర్షి పై క్విజ్",
      onClick: () => router.push("/quiz"),
    },
    {
      key: "satakam",
      icon: ScrollText,
      text: "శతక పద్యాలు",
      onClick: () => router.push("/satakam"),
    },
    {
      key: "daily-poster",
      icon: ImageIcon,
      text: "నేటి పోస్టర్",
      onClick: () => router.push("/dailyposter"),
    },
  ];

  return (
    <div
      className={`flex flex-col items-center gap-5 rounded-2xl border p-6 sm:p-8 ${className}`}
      style={{ background: CREAM, borderColor: CREAM_BORDER }}
    >
      {showLogo && (
        <Image
          src="/icons/LogoStand.png"
          alt=""
          aria-hidden="true"
          width={160}
          height={160}
          priority
          className="opacity-90 w-24 sm:w-32"
        />
      )}

      {/* PRIMARY CTA */}
      <div className="relative">
        <button
          type="button"
          onClick={() => {
            if (!firstRitualKey || isRahuKaal) return;
            router.push(`/ritualsMantras/${firstRitualKey}`);
          }}
          disabled={primaryDisabled}
          aria-label={primaryLabel}
          aria-disabled={primaryDisabled}
          className={`
            group flex items-center justify-center gap-2 min-h-[44px]
            ${compact ? "px-7 py-3 text-base" : "px-9 sm:px-12 py-4 sm:py-5 text-lg sm:text-xl"}
            rounded-full text-white font-bold
            transition-all duration-200
            focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2
            ${isRahuKaal ? "cursor-not-allowed opacity-60" : "hover:scale-[1.02] active:scale-[0.98]"}
          `}
          style={{
            background: isRahuKaal
              ? TEAL_900
              : `linear-gradient(135deg, ${TEAL_800}, ${TEAL_900})`,
            boxShadow: isRahuKaal ? "none" : `0 8px 24px ${TEAL_800}55`,
            // @ts-ignore
            "--tw-ring-color": TEAL_800,
          }}
        >
          {isRahuKaal ? (
            <Lock className="w-5 h-5 text-white/80" aria-hidden="true" />
          ) : (
            <Sun className="w-6 h-6 text-amber-300" aria-hidden="true" />
          )}
          {!compact && !isRahuKaal && (
            <Sparkles className="w-5 h-5 text-amber-200 hidden sm:block" aria-hidden="true" />
          )}
          <span>{primaryLabel}</span>
          {!isRahuKaal && (
            <ArrowRight className="w-6 h-6 group-hover:translate-x-1 transition-transform" aria-hidden="true" />
          )}
        </button>

        {sandhyaActive && agent && agent.minutesLeft > 0 && (
          <div
            className="absolute -top-2 -right-2 text-xs font-black rounded-full px-2 py-0.5 text-white"
            style={{ background: agent.minutesLeft <= 10 ? "#c0392b" : TEAL_900 }}
          >
            {agent.minutesLeft}మి
          </div>
        )}
      </div>

      {isRahuKaal && (
        <p className="text-xs font-semibold text-center px-4" style={{ color: "#a3241a" }}>
          రాహుకాలం ({agent?.rahuKaal})
        </p>
      )}

      {/* ACTION GRID — icon tiles instead of a pill row, so 8 links don't
          repeat the "too many equal-weight controls" problem. */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 w-full max-w-lg">
        {actionGrid.map(({ key, icon: Icon, text, onClick, disabled }) => (
          <button
            key={key}
            type="button"
            onClick={onClick}
            disabled={disabled}
            aria-label={text}
            className="flex flex-col items-center justify-center gap-1.5 rounded-xl border-2 px-3 py-3 text-center transition-colors duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 disabled:opacity-40 disabled:cursor-not-allowed"
            style={{
              borderColor: `${TEAL_800}33`,
              color: TEAL_800,
              background: "#ffffff",
              // @ts-ignore
              "--tw-ring-color": TEAL_800,
            }}
            onMouseEnter={(e) => { e.currentTarget.style.background = `${TEAL_800}10`; e.currentTarget.style.borderColor = TEAL_800; }}
            onMouseLeave={(e) => { e.currentTarget.style.background = "#ffffff"; e.currentTarget.style.borderColor = `${TEAL_800}33`; }}
            onFocus={(e) => { e.currentTarget.style.background = `${TEAL_800}10`; e.currentTarget.style.borderColor = TEAL_800; }}
            onBlur={(e) => { e.currentTarget.style.background = "#ffffff"; e.currentTarget.style.borderColor = `${TEAL_800}33`; }}
          >
            <Icon className="w-5 h-5" aria-hidden="true" />
            <span className="text-xs font-semibold leading-tight">{text}</span>
          </button>
        ))}
      </div>

      <span className="text-sm italic text-center" style={{ color: BRONZE_800 }}>
        సంధ్యావందనం చేయండి — చేయించండి — ఉపదేశించండి.
      </span>

      {/* ── WHAT YOU CAN DO — compact icon-chip summary, always visible
          but far lighter than a paragraph. ── */}
      <div className="flex flex-wrap justify-center gap-1.5 max-w-lg">
        {FEATURE_HIGHLIGHTS.map(({ icon: Icon, text }, i) => (
          <span
            key={i}
            className="inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-[11px] font-medium"
            style={{ background: `${TEAL_800}0D`, color: TEAL_800 }}
          >
            <Icon className="w-3 h-3" aria-hidden="true" />
            {text}
          </span>
        ))}
      </div>

      {/* ── ABOUT THE PROJECT — collapsed by default so the hero stays
          clean; expands into the full mission/story on request. ── */}
      <div className="w-full max-w-md">
        <button
          type="button"
          onClick={() => setAboutOpen((v) => !v)}
          aria-expanded={aboutOpen}
          aria-controls="about-project-panel"
          className="mx-auto flex items-center gap-1.5 rounded-full px-4 py-1.5 text-xs font-semibold transition-colors duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2"
          style={{
            color: BRONZE_800,
            background: `${BRONZE_800}0D`,
            // @ts-ignore
            "--tw-ring-color": BRONZE_800,
          }}
        >
          <Heart className="w-3.5 h-3.5" aria-hidden="true" />
          మా గురించి
          <ChevronDown
            className={`w-3.5 h-3.5 transition-transform duration-200 ${aboutOpen ? "rotate-180" : ""}`}
            aria-hidden="true"
          />
        </button>

        {aboutOpen && (
          <div
            id="about-project-panel"
            className="mt-3 flex flex-col gap-3 rounded-xl border p-4"
            style={{ borderColor: CREAM_BORDER, background: "#ffffff" }}
          >
            <p className="text-xs leading-relaxed" style={{ color: "rgba(36,28,21,0.75)" }}>
              శుక్ల యజుర్వేద సంధ్యావందనాన్ని ఆధునిక సాంకేతికతతో అందించే ఉచిత,
              ఓపెన్ సోర్స్, ఆఫ్‌లైన్-ఫస్ట్ డిజిటల్ వేదిక. ఇది వాణిజ్య ప్రయోజనాల
              కోసం రూపొందించబడలేదు — వేద సంప్రదాయాన్ని అందించే ఒక హాబీ ప్రాజెక్ట్,
              మహర్షి శ్రీ యాజ్ఞవల్క్యులకు అంకితం.
            </p>

            <p className="text-xs leading-relaxed" style={{ color: "rgba(36,28,21,0.75)" }}>
              నేటి తరంలో చాలామందికి సంధ్యావందనం చేయాలనే కోరిక ఉన్నా, సరైన గురు
              మార్గదర్శకత్వం అందుబాటులో లేకపోవడం, ముద్రిత పుస్తకాలు అరుదవడం వంటి
              కారణాలవల్ల ఈ నిత్యకర్మ నుండి దూరమవుతున్నారు. ఈ సంప్రదాయం ఆధునిక
              జీవనశైలిలో అంతరించిపోకూడదనే ఆలోచనతో ఈ వేదిక రూపుదిద్దుకుంది.
            </p>

            <p className="text-xs leading-relaxed" style={{ color: "rgba(36,28,21,0.75)" }}>
              సాధారణ తెలుగు పాఠ్యాన్ని డిజిటల్ రూపంలోకి మార్చడం పెద్ద సమస్య కాదు
              — కానీ వేద పాఠ్యంలోని ఉదాత్త, అనుదాత్త, స్వరిత వంటి స్వర చిహ్నాలను
              గుర్తించడం ప్రధాన సవాలుగా నిలిచింది, ఎందుకంటే సాధారణ OCR వాటిని
              సరిగ్గా చదవలేదు. వేద మంత్రాలలో స్వరం తప్పితే అర్థమే మారిపోతుందని
              శాస్త్రవచనం. అనేక విధానాలు పరీక్షించిన తర్వాత, అక్షర-స్థాయిలో
              స్వరాలను గుర్తించే డేటా నిర్మాణాన్ని రూపొందించి, ప్రతి చిహ్నాన్ని
              సరైన స్థానంలో పునర్నిర్మించారు.
            </p>

            <p className="text-xs leading-relaxed" style={{ color: "rgba(36,28,21,0.75)" }}>
              వాణిజ్యపరమైన ఆలోచన లేకుండా, కేవలం భక్తి భావంతో సాగుతున్న ఈ
              ప్రయత్నం — ఆఫ్‌లైన్‌లో కూడా పనిచేసేలా రూపొందించబడింది, ఎందుకంటే
              నిత్యకర్మ చేయడానికి ఇంటర్నెట్ అవసరం అడ్డంకిగా ఉండకూడదు.
            </p>

            <p
              className="text-xs leading-relaxed text-center italic pt-1 border-t"
              style={{ color: BRONZE_800, borderColor: CREAM_BORDER }}
            >
              ఓం పూర్ణమదః పూర్ణమిదం । పూర్ణాత్ పూర్ణముదచ్యతే ।<br />
              పూర్ణస్య పూర్ణమాదాయ । పూర్ణమేవావశిష్యతే ॥
            </p>
          </div>
        )}
      </div>
    </div>
  );
}