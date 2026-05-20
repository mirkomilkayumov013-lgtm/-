// Formula reference catalog rendered with KaTeX

export interface FormulaItem {
  id: string;
  title: string;
  tex: string;
  description: string;
}

export interface FormulaGroup {
  id: string;
  title: string;
  items: FormulaItem[];
}

export const FORMULA_GROUPS: FormulaGroup[] = [
  {
    id: "keynesian",
    title: "Кейнсианская модель",
    items: [
      {
        id: "consumption",
        title: "Функция потребления",
        tex: "C = a + b\\,Y_d, \\quad b = MPC, \\quad Y_d = Y - T",
        description:
          "Автономное потребление a и предельная склонность к потреблению b определяют расходы домохозяйств.",
      },
      {
        id: "savings",
        title: "Функция сбережений",
        tex: "S = -a + (1-b)\\,Y_d",
        description: "Зеркально потреблению; (1 - b) — предельная склонность к сбережению (MPS).",
      },
      {
        id: "ae",
        title: "Совокупные расходы (AE)",
        tex: "AE = C + I + G + NX",
        description: "Сумма потребления, инвестиций, госрасходов и чистого экспорта.",
      },
      {
        id: "equilibrium",
        title: "Равновесный ВВП",
        tex: "Y^{*} = \\frac{a + I + G - bT}{1 - b}",
        description: "Условие равновесия Y = AE при автономных налогах T.",
      },
      {
        id: "multiplier",
        title: "Мультипликатор расходов",
        tex: "k_G = \\frac{1}{1 - b}",
        description: "Эффект автономных расходов на равновесный ВВП.",
      },
      {
        id: "tax-multiplier",
        title: "Налоговый мультипликатор",
        tex: "k_T = -\\frac{b}{1 - b}",
        description: "Эффект автономных налогов: всегда отрицательный, по модулю меньше k_G.",
      },
      {
        id: "okun",
        title: "Закон Оукена",
        tex: "\\frac{Y^{*} - Y}{Y^{*}} = k\\,(u - u^{*})",
        description: "Связь циклической безработицы с разрывом ВВП.",
      },
      {
        id: "gap",
        title: "Разрыв ВВП",
        tex: "\\text{gap} = Y^{*} - Y",
        description: "Положительный разрыв — рецессионный, отрицательный — инфляционный.",
      },
      {
        id: "gap-policy",
        title: "Изменение госрасходов для устранения разрыва",
        tex: "\\Delta G = \\frac{\\text{gap}}{k_G} = (Y^{*} - Y)\\,(1-b)",
        description: "Через мультипликатор расходов.",
      },
    ],
  },
  {
    id: "monetary",
    title: "Денежный рынок и банковская система",
    items: [
      {
        id: "money-demand",
        title: "Спрос на деньги",
        tex: "M_d = M_d^{t}(Y) + M_d^{a}(i)",
        description: "Транзакционный спрос (от Y) + спекулятивный/активный (от ставки i).",
      },
      {
        id: "transactions",
        title: "Транзакционный спрос",
        tex: "M_d^{t} = k\\cdot \\text{NGDP}",
        description: "Доля номинального ВВП, требуемая для сделок.",
      },
      {
        id: "money-equilibrium",
        title: "Равновесие денежного рынка",
        tex: "M_s = M_d^{t} + M_d^{a}(i^{*})",
        description: "Равновесная ставка i^* уравнивает Ms и Md.",
      },
      {
        id: "bond-price",
        title: "Цена бессрочной облигации",
        tex: "P_{B} = \\frac{C}{i}",
        description: "Купонный доход C делённый на ставку.",
      },
      {
        id: "real-nominal",
        title: "Номинальный и реальный ВВП",
        tex: "\\text{NGDP} = \\text{RGDP}\\,\\cdot\\,\\text{Deflator}",
        description: "Перевод реального в номинальный через дефлятор.",
      },
      {
        id: "money-multiplier",
        title: "Денежный мультипликатор",
        tex: "m = \\frac{1 + cr}{rr + cr + er}",
        description: "cr — норма депонирования, rr — норма обязательных резервов, er — избыточные.",
      },
      {
        id: "money-supply",
        title: "Предложение денег",
        tex: "M_s = m \\cdot MB, \\quad MB = R + C_{cash}",
        description: "Денежная масса = мультипликатор × денежная база.",
      },
      {
        id: "deposits",
        title: "Депозиты в системе",
        tex: "D = \\frac{R}{rr + er}",
        description: "Из суммарных резервов и норм.",
      },
      {
        id: "omo",
        title: "Операции на открытом рынке",
        tex: "\\Delta M_s = m\\cdot \\Delta MB",
        description: "Покупка ЦБ облигаций увеличивает MB и через мультипликатор Ms.",
      },
    ],
  },
];
