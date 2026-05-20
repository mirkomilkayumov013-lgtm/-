"use client";

import { useMemo } from "react";
import { motion } from "framer-motion";
import { CheckCircle2, XCircle, AlertCircle, Clock3 } from "lucide-react";
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { useExamStore } from "@/lib/store";
import { gradeSession, topicLabel } from "@/lib/grading";
import { fmt } from "@/lib/utils";
import { Latex } from "./Latex";
import { cn } from "@/lib/utils";

export function ResultsPanel() {
  const session = useExamStore((s) => s.session);
  const grade = useMemo(() => (session ? gradeSession(session) : null), [session]);
  if (!session || !grade) return null;

  const flat = session.variants.flatMap((v) => v.questions.map((q) => ({ q, v })));

  const topicData = Object.entries(grade.byTopic).map(([t, s]) => ({
    topic: topicLabel(t),
    pct: Math.round((s.score / s.max) * 100),
  }));
  topicData.sort((a, b) => a.pct - b.pct);

  const totalMs = Object.values(session.answers).reduce((a, b) => a + (b.msSpent ?? 0), 0);

  return (
    <div className="space-y-6">
      <div className="grid md:grid-cols-3 gap-5">
        <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="glass rounded-2xl p-6">
          <div className="text-xs uppercase tracking-wider text-ink-400">Итоговый балл</div>
          <div className="mt-2 flex items-baseline gap-2">
            <div className="font-display text-5xl">{grade.percent.toFixed(1)}%</div>
            <div className="text-sm text-ink-400">{fmt(grade.total, 1)} / {grade.max}</div>
          </div>
          <div className="mt-3 h-2 rounded-full bg-white/5 overflow-hidden">
            <div
              className="h-full rounded-full bg-gradient-to-r from-accent-400 to-emerald-400"
              style={{ width: `${Math.min(100, grade.percent)}%` }}
            />
          </div>
          <div className="mt-3 text-xs text-ink-400">
            {grade.percent >= 80 ? "Отличный уровень — экзамен на 5." : grade.percent >= 60 ? "Хороший уровень. Доработать слабые темы." : "Нужно повторить темы и пройти ещё одну сессию."}
          </div>
        </motion.div>

        <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.05 }} className="glass rounded-2xl p-6">
          <div className="text-xs uppercase tracking-wider text-ink-400">Сильные темы</div>
          <ul className="mt-3 space-y-2 text-sm">
            {grade.strongTopics.length === 0 && <li className="text-ink-500 text-xs">Пока недостаточно правильных ответов — разберите слабые темы.</li>}
            {grade.strongTopics.map((t) => (
              <li key={t} className="flex items-center gap-2">
                <CheckCircle2 className="h-3.5 w-3.5 text-emerald-400" /> {topicLabel(t)}
              </li>
            ))}
          </ul>
        </motion.div>

        <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }} className="glass rounded-2xl p-6">
          <div className="text-xs uppercase tracking-wider text-ink-400">Слабые темы</div>
          <ul className="mt-3 space-y-2 text-sm">
            {grade.weakTopics.length === 0 && <li className="text-ink-500 text-xs">Слабых тем не обнаружено — отличная работа.</li>}
            {grade.weakTopics.map((t) => (
              <li key={t} className="flex items-center gap-2">
                <AlertCircle className="h-3.5 w-3.5 text-amber-400" /> {topicLabel(t)}
              </li>
            ))}
          </ul>
        </motion.div>
      </div>

      <div className="glass rounded-2xl p-6">
        <div className="flex items-center justify-between mb-4">
          <div>
            <div className="font-display text-lg">Результат по темам</div>
            <div className="text-xs text-ink-400">% правильных ответов в каждой теме</div>
          </div>
          <div className="text-xs text-ink-400 inline-flex items-center gap-1.5">
            <Clock3 className="h-3.5 w-3.5" /> Общее время: {(totalMs / 60000).toFixed(1)} мин
          </div>
        </div>
        <div className="h-72">
          <ResponsiveContainer>
            <BarChart data={topicData} layout="vertical" margin={{ left: 8, right: 16 }}>
              <CartesianGrid stroke="rgba(255,255,255,0.06)" horizontal={false} />
              <XAxis type="number" domain={[0, 100]} tick={{ fontSize: 10, fill: "#9ca3af" }} />
              <YAxis type="category" dataKey="topic" width={170} tick={{ fontSize: 11, fill: "#cbd5e1" }} />
              <Tooltip
                contentStyle={{ background: "rgba(10,12,20,0.92)", border: "1px solid rgba(255,255,255,0.08)", borderRadius: 12 }}
                labelStyle={{ color: "#cbd5e1" }}
                formatter={(v) => `${v}%`}
              />
              <Bar dataKey="pct" radius={[8, 8, 8, 8]}>
                {topicData.map((d, i) => (
                  <Cell key={i} fill={d.pct >= 80 ? "#34d399" : d.pct >= 50 ? "#38bdf8" : "#f59e0b"} />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      <div className="space-y-5">
        <div className="font-display text-lg">Подробный разбор</div>
        {flat.map(({ q, v }, idx) => {
          const g = grade.questions.find((x) => x.questionId === q.id);
          if (!g) return null;
          const ans = session.answers[q.id];
          const ms = ans?.msSpent ?? 0;
          return (
            <div key={q.id} className="glass rounded-2xl p-5 sm:p-6">
              <div className="flex items-start gap-3 flex-wrap">
                <div className={cn("inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-[11px]",
                  g.correct ? "bg-emerald-400/15 text-emerald-300" :
                  g.partial ? "bg-amber-400/15 text-amber-300" :
                  "bg-rose-400/15 text-rose-300")}
                >
                  {g.correct ? <CheckCircle2 className="h-3 w-3" /> : g.partial ? <AlertCircle className="h-3 w-3" /> : <XCircle className="h-3 w-3" />}
                  {g.correct ? "верно" : g.partial ? "частично" : "ошибка"}
                </div>
                <div className="text-xs text-ink-400">
                  {v.kind === "keynesian" ? "Кейнс" : "Деньги"} · вопрос {q.index} · {topicLabel(q.topic)}
                </div>
                <div className="ml-auto text-[11px] text-ink-500 inline-flex items-center gap-1">
                  <Clock3 className="h-3 w-3" /> {(ms / 1000).toFixed(0)} сек
                </div>
              </div>

              <p className="mt-3 text-sm leading-relaxed">{q.prompt}</p>

              {q.formulaTeX && (
                <div className="mt-3 rounded-xl border border-white/10 bg-white/[0.04] p-3 overflow-x-auto">
                  <Latex tex={q.formulaTeX} displayMode />
                </div>
              )}

              <div className="mt-3 grid sm:grid-cols-2 gap-3 text-sm">
                <div className="rounded-xl bg-white/[0.04] border border-white/10 p-3">
                  <div className="text-[10px] uppercase tracking-wider text-ink-500 mb-1">Ваш ответ</div>
                  <div className="font-mono">{g.given || <span className="text-ink-500">— нет ответа —</span>}</div>
                </div>
                <div className="rounded-xl bg-white/[0.04] border border-white/10 p-3">
                  <div className="text-[10px] uppercase tracking-wider text-ink-500 mb-1">Ожидается</div>
                  <div className="font-mono">{g.expected}</div>
                </div>
              </div>

              {g.feedback && (
                <div className="mt-3 text-sm text-ink-300">
                  <span className="text-ink-500">Комментарий:</span> {g.feedback}
                </div>
              )}

              <details className="mt-3 group">
                <summary className="cursor-pointer text-xs text-accent-300 hover:text-accent-200">Показать пошаговое решение</summary>
                <ol className="mt-3 space-y-1.5 text-sm list-decimal pl-5 text-ink-200">
                  {q.steps.map((s, i) => (
                    <li key={i}>{s}</li>
                  ))}
                </ol>
              </details>
            </div>
          );
        })}
      </div>
    </div>
  );
}
