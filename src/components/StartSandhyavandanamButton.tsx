"use client";

import React, { useMemo, useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import Image from "next/image";
import {
  User, Sun, Sparkles, ArrowRight, Brain, ScrollText, BookOpen, Lock,
  MapPin, ListChecks, Search, MessageCircle,
} from "lucide-react";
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
      text: "సాధారణ మంత్రాలు",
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
      {/* ── About the project — plain text, no controls ── */}
      <div className="text-center max-w-md mt-1">
        <p className="text-xs leading-relaxed" style={{ color: "rgba(36,28,21,0.6)" }}>
          శుక్ల యజుర్వేద సంధ్యావందనాన్ని ఆధునిక సాంకేతికతతో అందించే ఉచిత, ఓపెన్ సోర్స్,
          ఆఫ్‌లైన్-ఫస్ట్ డిజిటల్ వేదిక. ఇది వాణిజ్య ప్రయోజనాల కోసం రూపొందించబడలేదు —
          వేద సంప్రదాయాన్ని అందించే ఒక హాబీ ప్రాజెక్ట్, మహర్షి శ్రీ యాజ్ఞవల్క్యులకు అంకితం.
        </p>
      </div>

      {/* ── Why this effort was needed ── */}
      <div className="text-center max-w-md">
        <p className="text-xs leading-relaxed" style={{ color: "rgba(36,28,21,0.6)" }}>
          నేటి తరంలో చాలామందికి సంధ్యావందనం చేయాలనే కోరిక ఉన్నా, సరైన గురు మార్గదర్శకత్వం
          అందుబాటులో లేకపోవడం, ముద్రిత పుస్తకాలు అరుదవడం వంటి కారణాలవల్ల ఈ నిత్యకర్మ నుండి
          దూరమవుతున్నారు. తల్లిదండ్రుల నుండి పిల్లలకు నోటిమాటగా అందవలసిన ఈ సంప్రదాయం,
          ఆధునిక జీవనశైలిలో అంతరించిపోకూడదనే ఆలోచనతో ఈ వేదిక రూపుదిద్దుకుంది.
        </p>
      </div>

      {/* ── How the Vedic text was digitized ── */}
      <div className="text-center max-w-md">
        <p className="text-xs leading-relaxed" style={{ color: "rgba(36,28,21,0.6)" }}>
          సాధారణ తెలుగు పాఠ్యాన్ని డిజిటల్ రూపంలోకి మార్చడం పెద్ద సమస్య కాదు — కానీ వేద
          పాఠ్యంలోని ఉదాత్త, అనుదాత్త, స్వరిత వంటి స్వర చిహ్నాలను గుర్తించడం ప్రధాన సవాలుగా
          నిలిచింది, ఎందుకంటే సాధారణ OCR వాటిని సరిగ్గా చదవలేదు. వేద మంత్రాలలో స్వరం తప్పితే
          అర్థమే మారిపోతుందని శాస్త్రవచనం — కేవలం అక్షరాలను స్కాన్ చేయడం సరిపోదు.
        </p>
      </div>

      {/* ── The technical approach taken ── */}
      <div className="text-center max-w-md">
        <p className="text-xs leading-relaxed" style={{ color: "rgba(36,28,21,0.6)" }}>
          అనేక విధానాలు పరీక్షించిన తర్వాత, అక్షర-స్థాయిలో స్వరాలను గుర్తించే డేటా
          నిర్మాణాన్ని రూపొందించి, ప్రతి చిహ్నాన్ని సరైన స్థానంలో పునర్నిర్మించారు —
          వేద సంప్రదాయాన్ని యథాతథంగా, ఆధునిక సాంకేతికతతో భవిష్యత్ తరాలకు అందించాలన్న
          లక్ష్యంతో.
        </p>
      </div>

      {/* ── Closing note ── */}
      <div className="text-center max-w-md">
        <p className="text-xs leading-relaxed" style={{ color: "rgba(36,28,21,0.6)" }}>
          వాణిజ్యపరమైన ఆలోచన లేకుండా, కేవలం భక్తి భావంతో సాగుతున్న ఈ ప్రయత్నం —
          ఆఫ్‌లైన్‌లో కూడా పనిచేసేలా రూపొందించబడింది, ఎందుకంటే నిత్యకర్మ చేయడానికి
          ఇంటర్నెట్ అవసరం అడ్డంకిగా ఉండకూడదు. ఓం పూర్ణమదః పూర్ణమిదం ।పూర్ణాత్ పూర్ణముదచ్యతే । పూర్ణస్య పూర్ణమాదాయ ।పూర్ణమే వావశిష్యతే ॥
        </p>
      </div>
    </div>
  );
}