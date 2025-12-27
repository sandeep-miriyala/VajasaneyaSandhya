import { Question } from "@/types/quiz";

/**
 * Array shuffle (Fisher–Yates)
 */
export function shuffle<T>(array: T[]): T[] {
  const arr = [...array];
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

/**
 * Pick random questions for one attempt
 */
export function pickRandomQuestions(
  questions: Question[],
  count: number
): Question[] {
  return shuffle(questions)
    .slice(0, count)
    .map((q) => ({
      ...q,
      selected: null,
    }));
}
