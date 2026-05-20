"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { motion } from "framer-motion";
import { ArrowLeft, ArrowRight, Eye, EyeOff, Flag, NotepadText, RefreshCcw, Save, Sigma } from "lucide-react";
import type { Question, Variant } from "@/lib/types";
import { Button } from "./ui/Button";
import { useExamStore } from "@/lib/store";
import { Latex } from "./Latex";
import { cn } from "@/lib/utils";

interface Props {
  variant: Variant;
  question: Question;
  index: number;
  total: number;
  onPrev: () => void;
  onNext: () => void;
  onOpenFormulas: () => void;
}

export function QuestionPanel({ variant, question, index, total, onPrev, onNext, onOpenFormulas }: Props) {
  const ans = useExamStore((s) => s.session?.answers[question.id]);
  const updateAnswer = useExamStore((s) => s.updateAnswer);
  const toggleFlag = useExamStore((s) => s.toggleFlag);
  const regenerate = useExamStore((s) => s.regenerateVariant);
  const finished = useExamStore((s) => s.session?.finishedAt);

  const [showFormula, setShowFormula] = useState(false);
  const startTsRef = useRef<number | null>(null);

  // accumulate ms spent on this question
  useEffect(() => {
    startTsRef.current = Date.now();
    return () => {
      const start = startTsRef.current;
      if (start && !finished) {
        const dt = Date.now() - start;
        const prev = ans?.msSpent ?? 0;
        updateAnswer(question.id, { msSpent: prev + dt });
      }
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [question.id]);

  const responsePlaceholder = useMemo(() => {
    if (question.responseType === "function")
      return "Например: 180;0.8  или  C = 180 + 0,8 Y";
    if (question.responseType === "analysis")
      return "Опишите механизм в модели AD-AS: краткосрочный сдвиг AD, рост цен и Y; долгосрочно SRAS сдвигается влево, возврат к Y* на новом ценовом уровне.";
    return "Введите число (можно дроби: 0.8 или 0,8)";
  }, [question.responseType]);

  return (
    <motion.div
      key={question.id}
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.25 }}
      className="grid lg:grid-cols-[1.4fr_1fr] gap-5"
    >
      {/* LEFT — question + answer */}
      <section className="glass rounded-2xl p-6 sm:p-7">
        <header className="flex items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <span
              className={cn(
                "inline-flex h-7 items-center rounded-full px-3 text-xs font-medium",
                variant.kind === "keynesian"
                  ? "bg-accent-500/20 text-accent-300"
                  : "bg-purple-500/20 text-purple-300",
              )}
            >
              {variant.kind === "keynesian" ? "Тип I · Кейнс" : "Тип II · Деньги"}
            </span>
            <span className="text-xs text-ink-400">
              Задание {index + 1} из {total} · вопрос {question.index}
            </span>
          </div>
          <div className="flex items-center gap-2">
            <Button
              size="sm"
              variant="subtle"
              onClick={() => toggleFlag(question.id)}
              className={cn(ans?.flagged && "ring-1 ring-amber-400/60 text-amber-300")}
            >
              <Flag className="h-3.5 w-3.5" /> {ans?.flagged ? "Снять метку" : "Пометить"}
            </Button>
            <Button size="sm" variant="ghost" onClick={() => regenerate(variant.id)} title="Сгенерировать другой вариант с новыми числами">
              <RefreshCcw className="h-3.5 w-3.5" /> Новый вариант
            </Button>
          </div>
        </header>

        <div className="mt-5 space-y-4">
          <div>
            <div className="text-[11px] uppercase tracking-wider text-ink-400 mb-2">Условие</div>
            <p className="text-sm text-ink-200 leading-relaxed">{variant.preface}</p>
            {variant.table && (
              <div className="mt-3 overflow-x-auto rounded-xl border border-white/10">
                <table className="w-full text-xs">
                  <thead>
                    <tr className="bg-white/5">
                      {variant.table.headers.map((h, i) => (
                        <th key={i} className="px-3 py-2 text-left font-medium text-ink-300">{h}</th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {variant.table.rows.map((row, i) => (
                      <tr key={i} className="border-t border-white/5">
                        {row.map((c, j) => (
                          <td key={j} className="px-3 py-2 text-ink-200">{c}</td>
                        ))}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>

          <div className="line-divider" />

          <div>
            <div className="text-[11px] uppercase tracking-wider text-ink-400 mb-2">Вопрос {question.index}</div>
            <p className="text-base sm:text-lg leading-relaxed text-ink-100">{question.prompt}</p>

            {showFormula && question.formulaTeX && (
              <motion.div
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: "auto" }}
                className="mt-4 rounded-xl border border-white/10 bg-white/[0.04] p-4"
              >
                <div className="text-[11px] uppercase tracking-wider text-ink-400 mb-2">Подсказка — формула</div>
                <Latex tex={question.formulaTeX} displayMode className="text-base" />
              </motion.div>
            )}

            <div className="mt-3">
              <Button size="sm" variant="ghost" onClick={() => setShowFormula((v) => !v)}>
                {showFormula ? <EyeOff className="h-3.5 w-3.5" /> : <Eye className="h-3.5 w-3.5" />}
                {showFormula ? "Скрыть формулу" : "Показать формулу"}
              </Button>
              <Button size="sm" variant="ghost" onClick={onOpenFormulas}>
                <Sigma className="h-3.5 w-3.5" /> Открыть справочник
              </Button>
            </div>
          </div>

          <div className="line-divider" />

          <div>
            <div className="flex items-center justify-between mb-2">
              <div className="text-[11px] uppercase tracking-wider text-ink-400">Ваш ответ</div>
              <div className="text-[11px] text-ink-500">
                {question.responseType === "function" ? "формат «a;b»" : question.responseType === "analysis" ? "развёрнутый ответ" : "число"}
              </div>
            </div>
            {question.responseType === "analysis" ? (
              <textarea
                disabled={!!finished}
                value={ans?.value ?? ""}
                onChange={(e) => updateAnswer(question.id, { value: e.target.value })}
                placeholder={responsePlaceholder}
                rows={5}
                className="w-full rounded-xl border border-white/10 bg-white/5 px-4 py-3 text-sm focus-ring resize-y"
              />
            ) : (
              <input
                disabled={!!finished}
                value={ans?.value ?? ""}
                onChange={(e) => updateAnswer(question.id, { value: e.target.value })}
                placeholder={responsePlaceholder}
                inputMode={question.responseType === "number" ? "decimal" : undefined}
                className="w-full rounded-xl border border-white/10 bg-white/5 px-4 py-3 text-base focus-ring font-mono"
              />
            )}
          </div>
        </div>

        <footer className="mt-6 flex items-center justify-between gap-3">
          <Button variant="subtle" onClick={onPrev}>
            <ArrowLeft className="h-3.5 w-3.5" /> Назад
          </Button>
          <div className="text-[11px] text-ink-500 inline-flex items-center gap-1">
            <Save className="h-3 w-3 text-emerald-400" /> Автосохранение включено
          </div>
          <Button onClick={onNext}>
            Далее <ArrowRight className="h-3.5 w-3.5" />
          </Button>
        </footer>
      </section>

      {/* RIGHT — solution + notes */}
      <section className="space-y-5">
        <div className="glass rounded-2xl p-6">
          <div className="flex items-center justify-between mb-2">
            <div className="text-[11px] uppercase tracking-wider text-ink-400">Решение</div>
            <NotepadText className="h-3.5 w-3.5 text-ink-500" />
          </div>
          <p className="text-[11px] text-ink-500 mb-3">
            Запишите вычисления, формулы и промежуточные шаги. Они сохраняются автоматически и видны в отчёте после теста.
          </p>
          <textarea
            disabled={!!finished}
            value={ans?.solution ?? ""}
            onChange={(e) => updateAnswer(question.id, { solution: e.target.value })}
            placeholder={`Шаг 1. Запишите формулу…\nШаг 2. Подставьте значения…\nШаг 3. Получите результат…`}
            rows={10}
            className="w-full rounded-xl border border-white/10 bg-white/5 px-4 py-3 text-sm font-mono focus-ring resize-y"
          />
        </div>

        <div className="glass rounded-2xl p-6">
          <div className="flex items-center justify-between mb-2">
            <div className="text-[11px] uppercase tracking-wider text-ink-400">Заметки</div>
            <span className="text-[10px] text-ink-500">не оцениваются</span>
          </div>
          <textarea
            disabled={!!finished}
            value={ans?.notes ?? ""}
            onChange={(e) => updateAnswer(question.id, { notes: e.target.value })}
            placeholder="Идеи, гипотезы, напоминания…"
            rows={5}
            className="w-full rounded-xl border border-white/10 bg-white/5 px-4 py-3 text-sm focus-ring resize-y"
          />
        </div>
      </section>
    </motion.div>
  );
}
