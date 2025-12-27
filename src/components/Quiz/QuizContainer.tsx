"use client";

import { useState } from "react";
import { QuizState } from "@/types/quiz";
import { QUIZ_QUESTIONS } from "./quizData";
import { pickRandomQuestions } from "@/lib/quizUtils";

import NameScreen from "./NameScreen";
import QuestionCard from "./QuestionCard";
import ResultScreen from "./ResultScreen";
import CancelQuizButton from "./CancelQuizButton";

const QUESTIONS_PER_LEVEL = 5;
const PASS_SCORE = 3;
const MAX_LEVEL = 5;

export default function QuizContainer() {
  const [state, setState] = useState<QuizState>({
    step: "name",
    currentIndex: 0,
    score: 0,
    userName: "",
    questions: [],
    level: 1,
  });

  /* ---------------- RESET (Cancel / Restart) ---------------- */
  const resetQuiz = () => {
    setState({
      step: "name",
      currentIndex: 0,
      score: 0,
      userName: "",
      questions: [],
      level: 1,
    });
  };

  /* ---------------- NAME SCREEN ---------------- */
  if (state.step === "name") {
    return (
      <NameScreen
        onStart={(name) =>
          setState({
            step: "quiz",
            currentIndex: 0,
            score: 0,
            userName: name,
            level: 1,
            questions: pickRandomQuestions(
              QUIZ_QUESTIONS,
              QUESTIONS_PER_LEVEL
            ),
          })
        }
      />
    );
  }

  /* ---------------- QUIZ SCREEN ---------------- */
  if (state.step === "quiz") {
    const q = state.questions[state.currentIndex];

    return (
      <div className="space-y-4">
        {/* Cancel button – always visible */}
        <div className="flex justify-end">
          <CancelQuizButton onCancel={resetQuiz} />
        </div>

        <QuestionCard
          question={q}
          index={state.currentIndex}
          total={state.questions.length}
          onSelect={(index) => {
            const updated = [...state.questions];
            updated[state.currentIndex].selected = index;
            setState({ ...state, questions: updated });
          }}
          onNext={() => {
            const nextIndex = state.currentIndex + 1;
            const isDone = nextIndex === state.questions.length;

            const finalScore = isDone
              ? state.questions.filter(
                  (q) => q.selected === q.answer
                ).length
              : state.score;

            setState({
              ...state,
              currentIndex: nextIndex,
              step: isDone ? "result" : "quiz",
              score: finalScore,
            });
          }}
          onPrev={() =>
            setState({
              ...state,
              currentIndex: state.currentIndex - 1,
            })
          }
        />
      </div>
    );
  }

  /* ---------------- RESULT SCREEN ---------------- */
  const passed = state.score >= PASS_SCORE;
  const isFinalLevel = state.level === MAX_LEVEL;

  return (
    <ResultScreen
      name={state.userName}
      score={state.score}
      total={state.questions.length}
      level={state.level}
      passed={passed}
      isFinalLevel={isFinalLevel}
      questions={state.questions}
      onNextLevel={() =>
        setState({
          ...state,
          step: "quiz",
          currentIndex: 0,
          score: 0,
          level: state.level + 1,
          questions: pickRandomQuestions(
            QUIZ_QUESTIONS,
            QUESTIONS_PER_LEVEL
          ),
        })
      }
      onRetryLevel={() =>
        setState({
          ...state,
          step: "quiz",
          currentIndex: 0,
          score: 0,
          questions: pickRandomQuestions(
            QUIZ_QUESTIONS,
            QUESTIONS_PER_LEVEL
          ),
        })
      }
      onRestart={resetQuiz}
    />
  );
}
