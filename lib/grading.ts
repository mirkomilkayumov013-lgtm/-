import type { ExamGrade, ExamSession, Question, QuestionGrade, Variant } from "./types";
import { approxEqual, parseLinearFunction, parseNumeric } from "./utils";

const TOPIC_LABELS: Record<string, string> = {
  consumption: "Функция потребления",
  savings: "Функция сбережений",
  mpc: "Предельная склонность",
  "tax-equilibrium": "Равновесие с налогом",
  "tax-multiplier": "Налоговый мультипликатор",
  okun: "Закон Оукена",
  potential: "Потенциальный ВВП",
  gap: "Разрыв ВВП",
  "fiscal-policy": "Фискальная политика",
  "ad-as": "AD-AS анализ",
  "money-equilibrium": "Равновесие денежного рынка",
  "bond-price": "Цена облигации",
  "real-nominal": "Реальный/номинальный ВВП",
  "money-demand": "Спрос на деньги",
  "money-multiplier": "Денежный мультипликатор",
  deposits: "Депозиты",
  cash: "Наличность",
  "money-supply": "Денежная база и Ms",
  omo: "Операции открытого рынка",
};

export function topicLabel(topicId: string) {
  return TOPIC_LABELS[topicId] ?? topicId;
}

function gradeQuestion(q: Question, raw: string | undefined): QuestionGrade {
  const given = (raw ?? "").trim();
  const base: QuestionGrade = {
    questionId: q.id,
    topic: q.topic,
    correct: false,
    partial: false,
    score: 0,
    expected: "",
    given,
    feedback: "",
  };

  if (q.responseType === "analysis") {
    // Award credit if the user wrote a non-trivial answer (>= 30 chars)
    base.expected = "Развёрнутое описание (см. подробное решение).";
    if (given.length >= 30) {
      base.correct = true;
      base.score = 1;
      base.feedback = "Принят развёрнутый текстовый ответ. Сравните формулировку с эталонным разбором.";
    } else {
      base.feedback = "Ответ слишком короткий. Опишите краткосрочный и долгосрочный эффекты в AD-AS.";
    }
    return base;
  }

  if (q.responseType === "function" && q.expectedShape) {
    base.expected = `${q.expectedShape.intercept};${q.expectedShape.slope}`;
    const parsed = parseLinearFunction(given);
    if (!parsed) {
      base.feedback = "Не удалось распознать функцию. Используйте формат «a;b» или «a + bY».";
      return base;
    }
    const okIntercept = approxEqual(parsed.intercept, q.expectedShape.intercept, Math.max(0.5, Math.abs(q.expectedShape.intercept) * 0.02));
    const okSlope = approxEqual(parsed.slope, q.expectedShape.slope, 0.02);
    if (okIntercept && okSlope) {
      base.correct = true;
      base.score = 1;
      base.feedback = "Идеально.";
    } else if (okSlope || okIntercept) {
      base.partial = true;
      base.score = 0.5;
      base.feedback = okSlope
        ? "Наклон верный, проверьте автономную часть (свободный член)."
        : "Свободный член верный, но наклон (MPC / 1−b) — нет.";
    } else {
      base.feedback = "Оба коэффициента отличаются от ожидаемых. Проверьте подстановку C₁ и C₂.";
    }
    return base;
  }

  // numeric
  const expected = q.expected as number | undefined;
  if (expected === undefined) {
    base.feedback = "Эталонный ответ не задан.";
    return base;
  }
  base.expected = `${expected}`;
  const num = parseNumeric(given);
  if (num === null) {
    base.feedback = "Введите числовое значение.";
    return base;
  }
  const tol = q.tolerance ?? Math.max(0.5, Math.abs(expected) * 0.01);
  if (Math.abs(num - expected) <= tol) {
    base.correct = true;
    base.score = 1;
    base.feedback = "Верно.";
  } else if (Math.abs(num - expected) <= tol * 5) {
    base.partial = true;
    base.score = 0.4;
    base.feedback = `Близко, но не в допустимом интервале (ожидается ≈ ${expected}). Проверьте округления.`;
  } else if (q.topic === "fiscal-policy" && Math.abs(num + expected) <= tol) {
    base.partial = true;
    base.score = 0.6;
    base.feedback = "Знак, скорее всего, перепутан. ΔG для устранения рецессионного разрыва положительно.";
  } else if (q.topic === "tax-multiplier" && Math.abs(num - Math.abs(expected)) <= 0.05) {
    base.partial = true;
    base.score = 0.5;
    base.feedback = "Налоговый мультипликатор всегда отрицателен — вы потеряли знак.";
  } else if (q.topic === "money-demand" || q.topic === "real-nominal") {
    base.feedback = `Ожидается ≈ ${expected}. Возможно, вы забыли применить дефлятор или ставку k.`;
  } else if (q.topic === "money-multiplier") {
    base.feedback = `Ожидается ≈ ${expected}. Проверьте формулу m = (1+cr)/(rr+cr+er).`;
  } else if (q.topic === "fiscal-policy") {
    base.feedback = `Ожидается ≈ ${expected}. Возможно, вы забыли применить мультипликатор.`;
  } else {
    base.feedback = `Ожидается ≈ ${expected}.`;
  }
  return base;
}

export function gradeSession(session: ExamSession): ExamGrade {
  const grades: QuestionGrade[] = [];
  const byTopic: Record<string, { score: number; max: number }> = {};

  const addTopic = (topic: string, score: number) => {
    if (!byTopic[topic]) byTopic[topic] = { score: 0, max: 0 };
    byTopic[topic].max += 1;
    byTopic[topic].score += score;
  };

  let total = 0;
  let max = 0;
  for (const v of session.variants) {
    for (const q of v.questions) {
      const ans = session.answers[q.id]?.value ?? "";
      const g = gradeQuestion(q, ans);
      grades.push(g);
      total += g.score;
      max += 1;
      addTopic(q.topic, g.score);
    }
  }

  const topicArr = Object.entries(byTopic).map(([t, s]) => ({ topic: t, ratio: s.score / s.max }));
  topicArr.sort((a, b) => a.ratio - b.ratio);
  const weakTopics = topicArr.slice(0, 3).filter((t) => t.ratio < 0.7).map((t) => t.topic);
  const strongTopics = [...topicArr].reverse().slice(0, 3).filter((t) => t.ratio >= 0.7).map((t) => t.topic);

  return {
    total,
    max,
    percent: max === 0 ? 0 : (total / max) * 100,
    byTopic,
    questions: grades,
    weakTopics,
    strongTopics,
  };
}

export function flatQuestions(variants: Variant[]) {
  return variants.flatMap((v) => v.questions.map((q) => ({ q, variant: v })));
}
