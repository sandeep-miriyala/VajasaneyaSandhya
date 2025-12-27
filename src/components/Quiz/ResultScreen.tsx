"use client";

import { useRef, useState } from "react";
import html2canvas from "html2canvas";

import CheckCircleIcon from "@mui/icons-material/CheckCircle";
import LockOpenIcon from "@mui/icons-material/LockOpen";
import ReplayIcon from "@mui/icons-material/Replay";
import EmojiEventsIcon from "@mui/icons-material/EmojiEvents";
import VisibilityIcon from "@mui/icons-material/Visibility";

import CertificateCard from "./CertificateCard";
import { Question } from "@/types/quiz";

interface Props {
  name: string;
  score: number;
  total: number;
  level: number;
  passed: boolean;
  isFinalLevel: boolean;
  questions: Question[];
  onNextLevel: () => void;
  onRetryLevel: () => void;
  onRestart: () => void;
}

export default function ResultScreen({
  name,
  score,
  total,
  level,
  passed,
  isFinalLevel,
  questions,
  onNextLevel,
  onRetryLevel,
  onRestart,
}: Props) {
  const certRef = useRef<HTMLDivElement>(null);
  const [showAnswers, setShowAnswers] = useState(false);
  const [downloading, setDownloading] = useState(false);

  /* ---------------- DOWNLOAD FINAL CERTIFICATE ---------------- */
  const downloadCertificate = async () => {
    if (!certRef.current || downloading) return;
    setDownloading(true);

    const canvas = await html2canvas(certRef.current, {
      scale: 2,
      backgroundColor: "#fffbf5",
      useCORS: true,
    });

    const link = document.createElement("a");
    link.href = canvas.toDataURL("image/png");
    link.download = `${name}-Yajnavalkya-Jnana-Certificate.png`;
    link.click();

    setDownloading(false);
  };

  return (
    <div className="space-y-6 text-center max-w-2xl mx-auto px-3">
      {/* ---------------- RESULT HEADER ---------------- */}
      <div
        className={`p-4 rounded-lg font-bold text-base md:text-lg ${
          passed
            ? "bg-green-100 text-green-700"
            : "bg-red-100 text-red-700"
        }`}
      >
        {passed ? (
          <span className="flex justify-center items-center gap-2">
            <CheckCircleIcon /> Level {level} Completed!
          </span>
        ) : (
          <span>❌ Level {level} Failed – Try Again</span>
        )}
      </div>

      {/* ---------------- SCORE ---------------- */}
      <p className="text-lg md:text-xl font-semibold">
        స్కోర్: {score} / {total}
      </p>

      {/* ---------------- NEXT LEVEL UNLOCK ---------------- */}
      {passed && !isFinalLevel && (
        <div className="bg-blue-50 p-4 rounded-lg space-y-3">
          <p className="font-semibold text-blue-700 flex justify-center gap-2">
            <LockOpenIcon />
            Level {level + 1} Unlocked 🎉
          </p>

          <button
            onClick={onNextLevel}
            className="px-6 py-2 bg-blue-600 text-white rounded hover:bg-blue-700 w-full md:w-auto"
          >
            Start Level {level + 1}
          </button>
        </div>
      )}

      {/* ---------------- FINAL LEVEL COMPLETED ---------------- */}
      {passed && isFinalLevel && (
        <div className="bg-yellow-100 p-5 rounded-lg space-y-4">
          <p className="text-lg md:text-xl font-bold text-yellow-700 flex justify-center gap-2">
            <EmojiEventsIcon />
            All Levels Completed 🏆
          </p>

          <p className="text-gray-700 text-sm md:text-base">
            శ్రీ యాజ్ఞవల్క్య మహర్షి జ్ఞానంలో మీరు ప్రావీణ్యం సాధించారు 🙏
          </p>

          {/* FINAL CERTIFICATE */}
          <CertificateCard
            ref={certRef}
            name={name}
            score={score}
            total={total}
            passed={true}
            level={level}
            maxLevel={5}
          />

          <button
            onClick={downloadCertificate}
            disabled={downloading}
            className="px-6 py-2 bg-purple-700 text-white rounded hover:bg-purple-800 disabled:opacity-60 w-full md:w-auto"
          >
            {downloading ? "Preparing..." : "Download Certificate 🧾"}
          </button>
        </div>
      )}

      {/* ---------------- FAILED → RETRY ---------------- */}
      {!passed && (
        <button
          onClick={onRetryLevel}
          className="px-6 py-2 bg-red-600 text-white rounded flex gap-2 justify-center mx-auto w-full md:w-auto"
        >
          <ReplayIcon /> Retry Level {level}
        </button>
      )}

      {/* ---------------- VIEW ANSWERS ---------------- */}
      <div>
        <button
          onClick={() => setShowAnswers((v) => !v)}
          className="text-blue-600 underline flex gap-1 justify-center mx-auto text-sm md:text-base"
        >
          <VisibilityIcon />
          {showAnswers ? "సమాధానాలు దాచు" : "సరైన సమాధానాలు చూడండి"}
        </button>

        {showAnswers && (
          <div className="mt-4 space-y-3 text-left">
            {questions.map((q, i) => (
              <div
                key={i}
                className="p-3 border rounded bg-gray-50"
              >
                <p className="font-semibold">{q.q}</p>
                <p className="text-green-700">
                  ✔ Correct: {q.options[q.answer]}
                </p>
                {q.selected !== null && q.selected !== q.answer && (
                  <p className="text-red-600">
                    ❌ Your Answer: {q.options[q.selected]}
                  </p>
                )}
              </div>
            ))}
          </div>
        )}
      </div>

      {/* ---------------- RESTART ---------------- */}
      <button
        onClick={onRestart}
        className="text-sm text-gray-500 underline"
      >
        లెవల్ 1 నుండి మళ్లీ ప్రారంభించండి
      </button>
    </div>
  );
}
