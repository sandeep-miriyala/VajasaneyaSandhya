"use client";

import { forwardRef } from "react";
import { EmojiEvents as EmojiEventsIcon } from "../../lib/yuktai-icons";
import { CalendarToday as CalendarTodayIcon } from "../../lib/yuktai-icons";
import { AccessTime as AccessTimeIcon } from "../../lib/yuktai-icons";
import { Person as PersonIcon } from "../../lib/yuktai-icons";
import { CheckCircle as CheckCircleIcon } from "../../lib/yuktai-icons";

interface Props {
  name: string;
  score: number;
  total: number;
  passed: boolean;
  level?: number;     // ✅ optional
  maxLevel?: number;  // ✅ optional
}

const CertificateCard = forwardRef<HTMLDivElement, Props>(
  ({ name, score, total, passed }, ref) => {
    const now = new Date();

    return (
      <div
        ref={ref}
        className="bg-[#fffbf5] border-4 border-purple-700 p-6 rounded-lg text-center space-y-3 max-w-xl mx-auto"
      >
        {/* Title */}
        <div className="flex justify-center items-center gap-2 text-purple-800">
          <EmojiEventsIcon fontSize="large" />
          <h2 className="text-xl md:text-2xl font-bold">
            శ్రీ యాజ్ఞవల్క్య జ్ఞానధృవపత్రం
          </h2>
        </div>

        {/* Date & Time */}
        <div className="flex flex-col sm:flex-row justify-center gap-2 text-xs sm:text-sm text-gray-600">
          <span className="flex items-center gap-1">
            <CalendarTodayIcon fontSize="inherit" />
            {now.toLocaleDateString("te-IN")}
          </span>
          <span className="flex items-center gap-1">
            <AccessTimeIcon fontSize="inherit" />
            {now.toLocaleTimeString("te-IN")}
          </span>
        </div>

        {/* Name */}
        <div className="flex justify-center items-center gap-2 bg-purple-100 px-4 py-2 rounded mx-auto w-fit">
          <PersonIcon fontSize="small" />
          <span className="text-lg md:text-2xl font-extrabold">
            {name}
          </span>
        </div>

        {/* Score */}
        <p className="text-base md:text-lg font-semibold">
          స్కోర్: {score} / {total}
        </p>

        {/* Status */}
        {passed && (
          <div className="flex justify-center items-center gap-1 text-green-600 font-bold">
            <CheckCircleIcon fontSize="small" />
            అన్ని స్థాయిలు విజయవంతంగా పూర్తయ్యాయి
          </div>
        )}

        <footer className="text-xs text-gray-500 pt-3 border-t">
          ఓం పూర్ణమదః పూర్ణమిదం ।
        </footer>
      </div>
    );
  }
);

CertificateCard.displayName = "CertificateCard";
export default CertificateCard;
