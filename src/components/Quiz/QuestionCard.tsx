"use client";

import { ArrowBack as ArrowBackIcon } from "../../lib/yuktai-icons";
import { ArrowForward as ArrowForwardIcon } from "../../lib/yuktai-icons";
import { CheckCircle as CheckCircleIcon } from "../../lib/yuktai-icons";
import { RadioButtonChecked as RadioButtonCheckedIcon } from "../../lib/yuktai-icons";
import { RadioButtonUnchecked as RadioButtonUncheckedIcon } from "../../lib/yuktai-icons";

import { Question } from "@/types/quiz";

interface Props {
  question: Question;
  index: number;
  total: number;
  onSelect: (index: number) => void;
  onNext: () => void;
  onPrev: () => void;
}

export default function QuestionCard({
  question,
  index,
  total,
  onSelect,
  onNext,
  onPrev,
}: Props) {
  const isAnswered = question.selected !== null;
  const isLast = index === total - 1;

  return (
    <div className="max-w-xl mx-auto space-y-6 bg-white p-6 rounded-xl shadow-md">
      {/* ---------- QUESTION HEADER ---------- */}
      <div className="text-center">
        <p className="text-sm text-gray-500">
          ప్రశ్న {index + 1} / {total}
        </p>
        <h2 className="text-lg md:text-xl font-bold mt-2">
          {question.q}
        </h2>
      </div>

      {/* ---------- OPTIONS ---------- */}
      <div className="space-y-3">
        {question.options.map((opt, i) => {
          const selected = question.selected === i;

          return (
            <button
              key={i}
              onClick={() => onSelect(i)}
              className={`w-full flex items-center gap-3 p-3 rounded-lg border transition
                ${
                  selected
                    ? "bg-purple-100 border-purple-500"
                    : "hover:bg-gray-50"
                }`}
            >
              {selected ? (
                <RadioButtonCheckedIcon className="text-purple-600" />
              ) : (
                <RadioButtonUncheckedIcon className="text-gray-400" />
              )}
              <span className="text-left">{opt}</span>
            </button>
          );
        })}
      </div>

      {/* ---------- NAVIGATION ---------- */}
      <div className="flex justify-between items-center pt-4 border-t">
        <button
          onClick={onPrev}
          disabled={index === 0}
          className="flex items-center gap-1 px-4 py-2 rounded
                     bg-gray-100 text-gray-700 disabled:opacity-50"
        >
          <ArrowBackIcon fontSize="small" />
          Previous
        </button>

        <button
          onClick={onNext}
          disabled={!isAnswered}
          className={`flex items-center gap-1 px-6 py-2 rounded text-white
            ${
              isAnswered
                ? "bg-purple-700 hover:bg-purple-800"
                : "bg-gray-400 cursor-not-allowed"
            }`}
        >
          {isLast ? (
            <>
              Finish <CheckCircleIcon fontSize="small" />
            </>
          ) : (
            <>
              Next <ArrowForwardIcon fontSize="small" />
            </>
          )}
        </button>
      </div>
    </div>
  );
}
