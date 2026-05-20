import type { Variant, Question } from "../types";
import { fmt, pick, randInt, round, uid } from "../utils";

/**
 * Keynesian / aggregate equilibrium variant generator.
 *
 * Mirrors the structure of the original Uzbek task (10 sub-questions),
 * only the numeric inputs change. All answers are derived analytically so
 * the variant remains internally consistent.
 */
export function generateKeynesianVariant(): Variant {
  // pick economically reasonable parameters
  const MPC = pick([0.6, 0.7, 0.75, 0.8] as const);
  const Y1 = pick([2500, 2800, 3000, 3200, 3500, 4000] as const);
  const dY = pick([200, 250, 300, 400, 500] as const);
  const Y2 = Y1 + dY;

  // To keep the original logic (no taxes, fixed G in year-1), Y is determined by:
  // Y = (a + I + G) / (1 - MPC)
  // We derive I1 and let dI = (1-MPC) * dY (since a, G fixed between years).
  const dI = Math.round(dY * (1 - MPC));
  const I1 = pick([150, 180, 190, 200, 220, 250] as const);
  const I2 = I1 + dI;

  const G = pick([200, 250, 300] as const);
  const aRaw = Y1 * (1 - MPC) - I1 - G;

  // If autonomous consumption is non-positive, regenerate.
  if (aRaw < 50) return generateKeynesianVariant();
  const a = Math.round(aRaw);

  // Year-2 lump-sum tax is added in question 4
  const T = pick([150, 200, 250, 300] as const);

  // Cyclical unemployment shock (question 6)
  const uShock = pick([2, 3, 4] as const); // p.p. above natural rate
  const okunK = pick([2, 2.5] as const);

  // ---- Derived answers ----
  const multiplier = 1 / (1 - MPC);
  const taxMultiplier = -MPC / (1 - MPC);

  // Year-2 consumption (no tax) used for MPC verification
  const C2 = a + MPC * Y2;

  // Year-2 equilibrium WITH autonomous tax (question 4)
  const Y_eq_tax = (a + I2 + G - MPC * T) / (1 - MPC);
  const dY_tax = Y_eq_tax - Y2;

  // Apply Okun's law on top of the with-tax equilibrium
  const gapPct = (okunK * uShock) / 100; // fractional drop below potential
  const Y_actual = Y_eq_tax * (1 - gapPct);
  const Y_potential = Y_eq_tax;

  const gap = Y_potential - Y_actual; // recessionary if positive
  const dG_close_gap = gap / multiplier;

  // ---- Question list ----
  const Q = (i: number, q: Omit<Question, "id" | "index">): Question => ({
    id: uid("q"),
    index: i,
    ...q,
  });

  const questions: Question[] = [
    Q(1, {
      prompt: `Допустим, налоги отсутствуют, государственные расходы не меняются и равны ${G}. Определите функцию потребления вида C = a + b·Y. Запишите ответ как «a;b».`,
      responseType: "function",
      topic: "consumption",
      expectedShape: { intercept: a, slope: MPC },
      formulaTeX: `C = ${a} + ${MPC}\\,Y`,
      steps: [
        `Совокупные расходы AE = C + I + G. В равновесии Y = AE.`,
        `Из исходных данных: C₁ = Y₁ − I₁ − G = ${Y1} − ${I1} − ${G} = ${Y1 - I1 - G}.`,
        `C₂ = Y₂ − I₂ − G = ${Y2} − ${I2} − ${G} = ${Y2 - I2 - G}.`,
        `MPC = ΔC / ΔY = ${(Y2 - I2 - G) - (Y1 - I1 - G)} / ${dY} = ${MPC}.`,
        `a = C₁ − MPC·Y₁ = ${Y1 - I1 - G} − ${MPC}·${Y1} = ${a}.`,
        `Итог: C = ${a} + ${MPC}·Y.`,
      ],
    }),
    Q(2, {
      prompt: `Запишите функцию сбережений в виде S = −a + (1−b)·Y. Ответ — в формате «−a;(1−b)».`,
      responseType: "function",
      topic: "savings",
      expectedShape: { intercept: -a, slope: round(1 - MPC, 4) },
      formulaTeX: `S = ${-a} + ${round(1 - MPC, 4)}\\,Y`,
      steps: [
        `S = Y − C = Y − (a + b·Y) = −a + (1−b)·Y.`,
        `Подставляем: S = −${a} + ${round(1 - MPC, 4)}·Y.`,
      ],
    }),
    Q(3, {
      prompt: `Определите предельную склонность к потреблению (MPC).`,
      responseType: "number",
      topic: "mpc",
      expected: MPC,
      tolerance: 0.005,
      formulaTeX: `MPC = \\dfrac{\\Delta C}{\\Delta Y}`,
      steps: [
        `ΔC = C₂ − C₁ = ${(Y2 - I2 - G)} − ${(Y1 - I1 - G)} = ${(Y2 - I2 - G) - (Y1 - I1 - G)}.`,
        `ΔY = Y₂ − Y₁ = ${dY}.`,
        `MPC = ΔC/ΔY = ${MPC}.`,
      ],
    }),
    Q(4, {
      prompt: `В 2024 году вводится автономный налог T = ${T}. Каким станет равновесный ВВП?`,
      responseType: "number",
      topic: "tax-equilibrium",
      expected: round(Y_eq_tax, 2),
      tolerance: 1,
      formulaTeX: `Y^{*} = \\dfrac{a + I + G - bT}{1 - b}`,
      steps: [
        `Y* = (a + I + G − b·T) / (1 − b).`,
        `Y* = (${a} + ${I2} + ${G} − ${MPC}·${T}) / (1 − ${MPC}) = ${fmt(Y_eq_tax)}.`,
        `Изменение ΔY = Y* − Y₂ = ${fmt(Y_eq_tax)} − ${Y2} = ${fmt(dY_tax)}.`,
      ],
    }),
    Q(5, {
      prompt: `Определите мультипликатор автономных налогов k_T.`,
      responseType: "number",
      topic: "tax-multiplier",
      expected: round(taxMultiplier, 4),
      tolerance: 0.05,
      formulaTeX: `k_T = -\\dfrac{b}{1 - b}`,
      steps: [
        `k_T = −b / (1 − b) = −${MPC} / ${round(1 - MPC, 2)} = ${round(taxMultiplier, 3)}.`,
        `Проверка: ΔY = k_T·ΔT = ${round(taxMultiplier, 3)}·${T} = ${fmt(taxMultiplier * T)}.`,
      ],
    }),
    Q(6, {
      prompt: `Безработица выросла на ${uShock} п.п. выше естественного уровня; коэффициент Оукена k = ${okunK}. Каков фактический равновесный ВВП?`,
      responseType: "number",
      topic: "okun",
      expected: round(Y_actual, 2),
      tolerance: 5,
      formulaTeX: `\\dfrac{Y^{*} - Y}{Y^{*}} = k\\,(u - u^{*})`,
      steps: [
        `Относительный разрыв = k · Δu = ${okunK} · ${uShock}% = ${round(gapPct * 100, 2)}%.`,
        `Y_факт = Y* · (1 − ${round(gapPct, 4)}) = ${fmt(Y_eq_tax)} · ${round(1 - gapPct, 4)} = ${fmt(Y_actual)}.`,
      ],
    }),
    Q(7, {
      prompt: `Каков потенциальный ВВП?`,
      responseType: "number",
      topic: "potential",
      expected: round(Y_potential, 2),
      tolerance: 1,
      formulaTeX: `Y^{*} = \\dfrac{a + I + G - bT}{1 - b}`,
      steps: [
        `Потенциальный ВВП — равновесный уровень при естественной безработице.`,
        `Y* = ${fmt(Y_potential)} (равновесие до шока безработицы).`,
      ],
    }),
    Q(8, {
      prompt: `Чему равен разрыв ВВП и какого он типа?`,
      responseType: "number",
      topic: "gap",
      expected: round(gap, 2),
      tolerance: 5,
      formulaTeX: `gap = Y^{*} - Y`,
      steps: [
        `gap = Y* − Y_факт = ${fmt(Y_potential)} − ${fmt(Y_actual)} = ${fmt(gap)}.`,
        `Разрыв положительный — это рецессионный разрыв (фактический ВВП ниже потенциального).`,
      ],
    }),
    Q(9, {
      prompt: `На сколько должны измениться государственные расходы для устранения разрыва ВВП?`,
      responseType: "number",
      topic: "fiscal-policy",
      expected: round(dG_close_gap, 2),
      tolerance: 1,
      formulaTeX: `\\Delta G = \\dfrac{gap}{k_G}`,
      steps: [
        `k_G = 1/(1−b) = ${round(multiplier, 3)}.`,
        `ΔG = gap / k_G = ${fmt(gap)} / ${round(multiplier, 3)} = ${fmt(dG_close_gap)}.`,
      ],
    }),
    Q(10, {
      prompt: `Если правительство увеличит свои расходы на величину разрыва (ΔG = ${fmt(gap)}), как изменится экономика? Опишите краткосрочный и долгосрочный эффект в модели AD-AS.`,
      responseType: "analysis",
      topic: "ad-as",
      formulaTeX: `\\Delta Y = k_G \\cdot \\Delta G`,
      steps: [
        `Эффективный сдвиг: ΔY = k_G · ΔG = ${round(multiplier, 3)} · ${fmt(gap)} = ${fmt(multiplier * gap)}.`,
        `Это превышает разрыв в k_G раз → возникает инфляционный разрыв (Y > Y*).`,
        `В краткосрочном периоде кривая AD сдвигается вправо, цены и Y растут.`,
        `В долгосрочном периоде издержки производителей растут, SRAS сдвигается влево, экономика возвращается к Y*, но при более высоком уровне цен.`,
      ],
    }),
  ];

  const preface =
    `В 2023 году ВВП составил ${Y1}, а частные инвестиции — ${I1}. ` +
    `В 2024 году эти показатели соответственно равны ${Y2} и ${I2}. ` +
    `Государственные расходы постоянны и равны ${G} (млн ден. ед.). ` +
    `Если не указано иное, экономика закрытая.`;

  return {
    id: uid("kv"),
    kind: "keynesian",
    title: "Тип I. Кейнсианская модель и AD-AS",
    preface,
    questions,
    meta: {
      Y1,
      Y2,
      I1,
      I2,
      G,
      T,
      MPC,
      a,
      uShock,
      okunK,
    },
  };
}
