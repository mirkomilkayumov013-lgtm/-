// Domain types for the macroeconomics exam

export type TaskKind = "keynesian" | "monetary";

export interface Question {
  id: string;
  index: number;
  prompt: string;
  hint?: string;
  /** Canonical numeric answer when applicable. For text-style answers (analysis), can be undefined */
  expected?: number | string;
  /** Acceptable absolute tolerance for numeric answers */
  tolerance?: number;
  /** A short LaTeX expression that should be displayed as the canonical solution */
  formulaTeX?: string;
  /** Step-by-step solution explained in plain Russian */
  steps: string[];
  /** Topic tag for analytics (multiplier, AD-AS, IS-LM, ...) */
  topic: string;
  /** Type of expected response */
  responseType: "number" | "function" | "analysis";
  /** Some questions need both a slope and intercept (consumption / saving function) */
  expectedShape?: { intercept: number; slope: number };
}

export interface Variant {
  id: string;
  kind: TaskKind;
  title: string;
  preface: string;
  table?: { headers: string[]; rows: (string | number)[][] };
  questions: Question[];
  meta: Record<string, number | string>;
}

export interface UserAnswer {
  /** Free-form answer. For function questions stored as "intercept;slope". */
  value: string;
  /** Optional separate solution scratchpad */
  solution: string;
  /** Optional notes scratchpad */
  notes: string;
  /** Total time spent on this question in milliseconds */
  msSpent: number;
  /** Whether the user marked the question */
  flagged: boolean;
}

export interface ExamSession {
  id: string;
  startedAt: number;
  finishedAt?: number;
  durationSec: number;
  variants: Variant[];
  /** keyed by question id */
  answers: Record<string, UserAnswer>;
  /** which variant index user is on for sidebar display */
  currentQuestion: number;
}

export interface QuestionGrade {
  questionId: string;
  topic: string;
  correct: boolean;
  partial: boolean;
  score: number; // 0..1
  expected: string;
  given: string;
  feedback: string;
}

export interface ExamGrade {
  total: number;
  max: number;
  percent: number;
  byTopic: Record<string, { score: number; max: number }>;
  questions: QuestionGrade[];
  weakTopics: string[];
  strongTopics: string[];
}
