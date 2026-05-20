import type { Variant, Question } from "../types";
import { fmt, pick, round, uid } from "../utils";

/**
 * Money market / IS-LM / banking system variant generator.
 *
 * Builds an internally consistent demand schedule and money-supply target.
 */
export function generateMonetaryVariant(): Variant {
  // ---- Inputs ----
  const NGDP = pick([2000, 2200, 2400, 2500, 2800, 3000] as const);
  const k = pick([0.10, 0.15, 0.20] as const); // transactions ratio
  const Md_t = NGDP * k;

  // Money demand for assets schedule: 6 rates × 6 demand levels
  // Choose demand step
  const dStep = pick([40, 50, 60] as const);
  const dStart = pick([40, 50, 60] as const);
  const baseTable = Array.from({ length: 6 }, (_, i) => ({
    rate: 16 - i, // 16, 15, ... 11
    demand: dStart + i * dStep,
  }));

  // Pick equilibrium row from interior rows
  const eqIdx = pick([1, 2, 3, 4] as const);
  const eq = baseTable[eqIdx];
  const Md_a_2023 = eq.demand;
  const eqRate_2023 = eq.rate; // %
  const moneySupply_2023 = Md_t + Md_a_2023;

  // Bond
  const bondIncome = pick([3000, 4000, 5000, 6000, 8000] as const);
  const bondPrice_2023 = bondIncome / (eqRate_2023 / 100);

  // 2024 macro shock
  const realGrowth = pick([0.03, 0.04, 0.05] as const);
  const deflator = pick([1.08, 1.10, 1.15, 1.20] as const);
  const realGDP_2023 = NGDP; // assume base year = 2023
  const realGDP_2024 = realGDP_2023 * (1 + realGrowth);
  const NGDP_2024 = realGDP_2024 * deflator;
  const Md_t_2024 = NGDP_2024 * k;

  // New equilibrium rate in 2024 with same money supply (find best row)
  const Md_a_needed = moneySupply_2023 - Md_t_2024;
  // Find closest row, allow extrapolation but cap at 16% / 11%
  let bestRow = baseTable[0];
  let bestDiff = Number.POSITIVE_INFINITY;
  for (const row of baseTable) {
    const d = Math.abs(row.demand - Md_a_needed);
    if (d < bestDiff) {
      bestDiff = d;
      bestRow = row;
    }
  }
  const eqRate_2024 = bestRow.rate; // %
  const bondPrice_2024 = bondIncome / (eqRate_2024 / 100);

  // CB OMO target
  const omoTargetPct = pick([1.05, 1.10, 1.15, 1.20] as const);
  const targetMoneySupply = Math.round(moneySupply_2023 * omoTargetPct);

  // Banking system
  const rr = pick([0.10, 0.15, 0.20, 0.25] as const);
  const cr = pick([0.30, 0.40, 0.50] as const);
  const er = 0;
  const realReserves = pick([20, 25, 30, 35, 40] as const);

  const moneyMultiplier = (1 + cr) / (rr + cr + er);
  const deposits = realReserves / (rr + er);
  const cashHoldings = cr * deposits;
  const monetaryBase = realReserves + cashHoldings;
  const moneySupply_bank = moneyMultiplier * monetaryBase; // == deposits + cash

  // Securities to buy/sell to reach target money supply
  const dMs_target = targetMoneySupply - moneySupply_bank;
  const dMB_target = dMs_target / moneyMultiplier;

  const Q = (i: number, q: Omit<Question, "id" | "index">): Question => ({
    id: uid("q"),
    index: i,
    ...q,
  });

  const questions: Question[] = [
    Q(1, {
      prompt: `Определите равновесную процентную ставку в 2023 году (в процентах).`,
      responseType: "number",
      topic: "money-equilibrium",
      expected: eqRate_2023,
      tolerance: 0.5,
      formulaTeX: `M_s = M_d^{t} + M_d^{a}(i^{*})`,
      steps: [
        `Транзакционный спрос: M_d^t = k·NGDP = ${k}·${NGDP} = ${fmt(Md_t)}.`,
        `Спрос на активы при равновесии: M_d^a = M_s − M_d^t = ${moneySupply_2023} − ${fmt(Md_t)} = ${fmt(Md_a_2023)}.`,
        `По таблице это соответствует ставке i* = ${eqRate_2023}%.`,
      ],
    }),
    Q(2, {
      prompt: `Государство выпускает облигацию с ежегодным доходом ${bondIncome} ден. ед. По текущей рыночной ставке определите её цену (P_B = доход / i).`,
      responseType: "number",
      topic: "bond-price",
      expected: round(bondPrice_2023, 2),
      tolerance: Math.max(10, bondPrice_2023 * 0.01),
      formulaTeX: `P_B = \\dfrac{C}{i}`,
      steps: [
        `i = ${eqRate_2023}% = ${eqRate_2023 / 100}.`,
        `P_B = ${bondIncome} / ${eqRate_2023 / 100} = ${fmt(bondPrice_2023, 2)}.`,
      ],
    }),
    Q(3, {
      prompt: `В 2024 году реальный ВВП вырос на ${round(realGrowth * 100, 0)}%, дефлятор ВВП = ${round(deflator * 100, 0)}%. Рассчитайте номинальный ВВП на 2024 год.`,
      responseType: "number",
      topic: "real-nominal",
      expected: round(NGDP_2024, 2),
      tolerance: 5,
      formulaTeX: `\\text{NGDP} = \\text{RGDP}\\cdot\\text{Deflator}`,
      steps: [
        `Реальный ВВП₂₀₂₄ = ${NGDP} · (1 + ${realGrowth}) = ${fmt(realGDP_2024, 2)}.`,
        `Номинальный ВВП₂₀₂₄ = ${fmt(realGDP_2024, 2)} · ${deflator} = ${fmt(NGDP_2024, 2)}.`,
      ],
    }),
    Q(4, {
      prompt: `Определите спрос на деньги для сделок (транзакционный) в 2024 году.`,
      responseType: "number",
      topic: "money-demand",
      expected: round(Md_t_2024, 2),
      tolerance: 2,
      formulaTeX: `M_d^{t} = k\\cdot\\text{NGDP}`,
      steps: [
        `M_d^t = ${k} · ${fmt(NGDP_2024, 2)} = ${fmt(Md_t_2024, 2)}.`,
      ],
    }),
    Q(5, {
      prompt: `Если предложение денег осталось ${moneySupply_2023}, какой будет новая равновесная ставка в 2024 (по таблице, ближайшее значение)?`,
      responseType: "number",
      topic: "money-equilibrium",
      expected: eqRate_2024,
      tolerance: 0.6,
      formulaTeX: `M_d^{a} = M_s - M_d^{t}`,
      steps: [
        `Требуемый спрос на активы: ${moneySupply_2023} − ${fmt(Md_t_2024, 2)} = ${fmt(Md_a_needed, 2)}.`,
        `По таблице ближайшее значение спроса даёт ставку ${eqRate_2024}%.`,
      ],
    }),
    Q(6, {
      prompt: `За сколько вы можете теперь продать облигацию (с тем же ежегодным доходом ${bondIncome})?`,
      responseType: "number",
      topic: "bond-price",
      expected: round(bondPrice_2024, 2),
      tolerance: Math.max(10, bondPrice_2024 * 0.015),
      formulaTeX: `P_B = \\dfrac{C}{i}`,
      steps: [
        `i = ${eqRate_2024}% = ${eqRate_2024 / 100}.`,
        `P_B = ${bondIncome} / ${eqRate_2024 / 100} = ${fmt(bondPrice_2024, 2)}.`,
      ],
    }),
    Q(7, {
      prompt: `ЦБ хочет довести предложение денег до ${targetMoneySupply} млн через операции на открытом рынке. Покупка или продажа? На какую сумму (в денежной базе)?`,
      responseType: "analysis",
      topic: "omo",
      formulaTeX: `\\Delta MB = \\dfrac{\\Delta M_s}{m}`,
      steps: [
        `Текущее Ms (банковская часть) = ${fmt(moneySupply_bank, 2)}, цель ${targetMoneySupply}.`,
        `ΔMs = ${targetMoneySupply} − ${fmt(moneySupply_bank, 2)} = ${fmt(dMs_target, 2)}.`,
        `Денежный мультипликатор m = (1+cr)/(rr+cr+er) = ${round(moneyMultiplier, 3)}.`,
        `ΔMB = ΔMs / m = ${fmt(dMB_target, 2)} → ${dMB_target > 0 ? "ЦБ покупает облигации" : "ЦБ продаёт облигации"} на ${fmt(Math.abs(dMB_target), 2)} млн.`,
      ],
    }),
    Q(8, {
      prompt: `Норма обязательных резервов rr = ${rr}, коэффициент депонирования cr = ${cr}, избыточные резервы er = 0. Рассчитайте денежный мультипликатор.`,
      responseType: "number",
      topic: "money-multiplier",
      expected: round(moneyMultiplier, 4),
      tolerance: 0.05,
      formulaTeX: `m = \\dfrac{1 + cr}{rr + cr + er}`,
      steps: [
        `m = (1 + ${cr}) / (${rr} + ${cr} + 0) = ${1 + cr} / ${rr + cr} = ${round(moneyMultiplier, 3)}.`,
      ],
    }),
    Q(9, {
      prompt: `Реальные резервы коммерческих банков = ${realReserves} млн. Определите объём депозитов в банковской системе.`,
      responseType: "number",
      topic: "deposits",
      expected: round(deposits, 2),
      tolerance: 0.5,
      formulaTeX: `D = \\dfrac{R}{rr + er}`,
      steps: [
        `D = R / rr = ${realReserves} / ${rr} = ${fmt(deposits, 2)}.`,
      ],
    }),
    Q(10, {
      prompt: `Определите объём наличных денег в обращении.`,
      responseType: "number",
      topic: "cash",
      expected: round(cashHoldings, 2),
      tolerance: 0.5,
      formulaTeX: `C = cr \\cdot D`,
      steps: [
        `C = cr · D = ${cr} · ${fmt(deposits, 2)} = ${fmt(cashHoldings, 2)}.`,
      ],
    }),
    Q(11, {
      prompt: `Каков объём денежной базы MB и предложения денег M_s? Запишите как «MB;Ms».`,
      responseType: "function",
      topic: "money-supply",
      expectedShape: { intercept: round(monetaryBase, 2), slope: round(moneySupply_bank, 2) },
      formulaTeX: `MB = R + C, \\quad M_s = m\\cdot MB`,
      steps: [
        `MB = R + C = ${realReserves} + ${fmt(cashHoldings, 2)} = ${fmt(monetaryBase, 2)}.`,
        `M_s = m · MB = ${round(moneyMultiplier, 3)} · ${fmt(monetaryBase, 2)} = ${fmt(moneySupply_bank, 2)}.`,
      ],
    }),
    Q(12, {
      prompt: `Сколько ценных бумаг должен купить или продать ЦБ для достижения цели предложения денег ${targetMoneySupply} млн? (величина изменения базы)`,
      responseType: "number",
      topic: "omo",
      expected: round(Math.abs(dMB_target), 2),
      tolerance: Math.max(0.5, Math.abs(dMB_target) * 0.05),
      formulaTeX: `|\\Delta MB| = \\dfrac{|\\Delta M_s|}{m}`,
      steps: [
        `ΔMs = ${targetMoneySupply} − ${fmt(moneySupply_bank, 2)} = ${fmt(dMs_target, 2)}.`,
        `|ΔMB| = |ΔMs| / m = ${fmt(Math.abs(dMB_target), 2)} млн (ЦБ ${dMB_target > 0 ? "покупает" : "продаёт"}).`,
      ],
    }),
  ];

  const preface =
    `В 2023 году номинальный ВВП = ${NGDP} млн ден. ед. Спрос на деньги для сделок составляет ${round(k * 100, 0)}% от номинального ВВП. ` +
    `Предложение денег = ${moneySupply_2023} млн ден. ед. ` +
    `Спрос на активы (млн ден. ед.) задан таблицей ниже.`;

  return {
    id: uid("mv"),
    kind: "monetary",
    title: "Тип II. Денежный рынок и банковская система",
    preface,
    table: {
      headers: ["Ставка %", "Спрос на активы", "Ставка %", "Спрос на активы"],
      rows: [
        [`${baseTable[0].rate}%`, baseTable[0].demand, `${baseTable[3].rate}%`, baseTable[3].demand],
        [`${baseTable[1].rate}%`, baseTable[1].demand, `${baseTable[4].rate}%`, baseTable[4].demand],
        [`${baseTable[2].rate}%`, baseTable[2].demand, `${baseTable[5].rate}%`, baseTable[5].demand],
      ],
    },
    questions,
    meta: {
      NGDP,
      k,
      moneySupply_2023,
      eqRate_2023,
      bondIncome,
      realGrowth,
      deflator,
      NGDP_2024: round(NGDP_2024, 2),
      eqRate_2024,
      targetMoneySupply,
      rr,
      cr,
      er,
      realReserves,
    },
  };
}
