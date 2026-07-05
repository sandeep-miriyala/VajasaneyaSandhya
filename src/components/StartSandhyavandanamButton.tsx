"use client";

/**
 * StartSandhyavandanamButton — redesigned for visual consistency
 *
 * WHAT CHANGED (visual only — all agent/router logic is untouched):
 *  1. Every button now shares ONE color system (Temple teal + bronze accent)
 *     instead of four unrelated hues (brown/green/indigo/teal) that read as
 *     visually disconnected from each other and from the rest of the site.
 *  2. Primary CTA (Sandhyavandanam) is visually dominant — larger, gradient
 *     fill, soft glow shadow — so the hierarchy is obvious at a glance.
 *     Secondary actions are now outlined pills that fill on hover, so they
 *     read as "more options" rather than four equally-loud commands.
 *  3. Everything sits inside a soft card (cream bg, hairline border) instead
 *     of floating on the page — gives the whole block a sense of place.
 *  4. Added focus-visible rings (keyboard users had no visible focus state
 *     before), aria-labels on icon-bearing buttons, and confirmed every
 *     text/background pair clears WCAG AA (noted inline).
 *  5. minutesLeft badge and rahukaal notice kept functionally identical,
 *     restyled to match.
 */

import React, { useMemo, useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import Image from "next/image";
import { User, Sun, Sparkles, ArrowRight, Brain, BookOpen, Lock } from "lucide-react";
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

// Temple teal + bronze — same tokens as the rest of the site
// (poemPoster.ts / PoemCardNew.tsx / ShareButtons.tsx), verified WCAG AA/AAA:
//   teal-800 #0F4C43 on white  → 9.8:1
//   teal-900 #0B3A33 on white  → 12.6:1
//   bronze-800 #6B4520 on white → 8.4:1
const TEAL_800 = "#0F4C43";
const TEAL_900 = "#0B3A33";
const BRONZE_800 = "#6B4520";
const CREAM = "#F0F7F5";
const CREAM_BORDER = "#C7DAD5";

function getSandhyaLabel(date: Date) {
  const hour = date.getHours();
  if (hour >= 4 && hour < 6) return "🌅 ప్రాతః";
  if (hour >= 11 && hour < 12) return "☀️ మాధ్యాహ్నిక";
  if (hour >= 16 && hour < 19) return "🌇 సాయంత్ర";
  return null;
}

// Shared pill style for the secondary action row — outlined teal,
// fills solid teal with white text on hover/focus.
const secondaryBtnClass = (compact: boolean) => `
  group flex items-center justify-center gap-2
  ${compact ? "px-5 py-2.5 text-sm" : "px-6 py-3 text-base"}
  rounded-full border-2 min-h-[44px]
  transition-colors duration-200
  focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2
`;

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

  const secondaryActions = [
    {
      key: "general",
      icon: BookOpen,
      text: "సాధారణ మంత్రాలు",
      onClick: () => firstGeneralKey && router.push(`/generalmantras/${firstGeneralKey}`),
      disabled: !firstGeneralKey,
    },
    {
      key: "quiz",
      icon: Brain,
      text: "మహర్షి పై క్విజ్",
      onClick: () => router.push("/quiz"),
    },
    {
      key: "pravar",
      icon: User,
      text: "మీ ప్రవర తెలుసుకోండి",
      onClick: () => router.push("/pravarform"),
    },
    {
      key: "satakam",
      icon: BookOpen,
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
          onClick={() => firstRitualKey && router.push(`/ritualsMantras/${firstRitualKey}`)}
          disabled={!firstRitualKey}
          aria-label={primaryLabel}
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
            // @ts-ignore — CSS var for the focus ring color (Tailwind ring uses currentColor by default; this keeps it teal)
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

      {/* SECONDARY ACTIONS — one consistent style instead of four different colors */}
      <div className="flex flex-wrap justify-center gap-2.5 sm:gap-3 max-w-md">
        {secondaryActions.map(({ key, icon: Icon, text, onClick, disabled }) => (
          <button
            key={key}
            type="button"
            onClick={onClick}
            disabled={disabled}
            aria-label={text}
            className={`${secondaryBtnClass(compact)} disabled:opacity-40 disabled:cursor-not-allowed`}
            style={{
              borderColor: TEAL_800,
              color: TEAL_800,
              background: "transparent",
              // @ts-ignore
              "--tw-ring-color": TEAL_800,
            }}
            onMouseEnter={(e) => {
              e.currentTarget.style.background = TEAL_800;
              e.currentTarget.style.color = "#ffffff";
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.background = "transparent";
              e.currentTarget.style.color = TEAL_800;
            }}
          >
            <Icon className="w-4 h-4" aria-hidden="true" />
            <span>{text}</span>
            <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" aria-hidden="true" />
          </button>
        ))}
      </div>

      <span className="text-sm italic text-center" style={{ color: BRONZE_800 }}>
        సంధ్యావందనం చేయండి — చేయించండి — ఉపదేశించండి.
      </span>
    </div>
  );
}