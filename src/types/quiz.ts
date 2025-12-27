export interface Question {
  q: string;
  options: string[];
  answer: number;
  selected: number | null;
}
export interface QuizState {
  step: "name" | "quiz" | "result";
  currentIndex: number;
  score: number;
  userName: string;
  questions: Question[];
  level: number; 
}
