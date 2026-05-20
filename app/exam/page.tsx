"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { AnimatePresence, motion } from "framer-motion";
import {
  ArrowLeft,
  BookOpen,
  CheckCircle2,
  ChevronRight,
  RefreshCcw,
  Sigma,
} from "lucide-react";
import { Button } from "@/components/ui/Button";
import { ThemeToggle } from "@/components/ThemeToggle";
import { Timer } from "@/components/Timer";
import { ProgressBar } from "@/components/ProgressBar";
import { Sidebar } from "@/components/Sidebar";
import { FormulaSheet } from "@/components/FormulaSheet";
import { QuestionPanel } from "@/components/QuestionPanel";
import { useExamStore } from "@/lib/store";

export default function ExamPage() {
  const router = useRouter();
  const session = useExamStore((s) => s.session);
  const startNew = useExamStore((s) => s.startNew);
  const setCurrent = useExamStore((s) => s.setCurrent);
  const finish = useExamStore((s) => s.finish);
  const hydrated = useExamStore((s) => s.hydrated);
  const [formulasOpen, setFormulasOpen] = useState(false);
  const [confirmFinish, setConfirmFinish] = useState(false);

  // Boot a session if none exists
  useEffect(() => {
    if (hydrated && !session) startNew();
  }, [hydrated, session, startNew]);

  const flat = useMemo(() => {
    if (!session) return [];
    return session.variants.flatMap((v) => v.questions.map((q) => ({ q, variant: v })));
  }, [session]);

  if (!session) {
    return (
      <div className="min-h-screen grid place-items-center text-ink-400">
        <div className="flex items-center gap-3">
          <span className="h-2 w-2 rounded-full bg-accent-400 animate-pulse" />
          Подготовка экзаменационной сессии…
        </div>
      </div>
    );
  }

  const currentIdx = Math.min(session.currentQuestion, flat.length - 1);
  const current = flat[currentIdx];

  const answeredCount = Object.values(session.answers).filter((a) => a.value.trim().length > 0).length;

  const handleFinish = () => {
    finish();
    router.push("/results");
  };

  return (
    <main className="min-h-screen relative">
      <FormulaSheet open={formulasOpen} onClose={() => setFormulasOpen(false)} />

      <header className="sticky top-0 z-30 glass-strong border-b border-white/5">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 h-16 flex items-center gap-4">
          <Link href="/" className="flex items-center gap-2 shrink-0">
            <div className="h-8 w-8 rounded-lg bg-gradient-to-br from-accent-400 to-accent-700 grid place-items-center">
              <BookOpen className="h-3.5 w-3.5 text-white" />
            </div>
            <div className="hidden sm:block">
              <div className="font-display text-sm leading-none">Macro CDI</div>
              <div className="text-[10px] uppercase tracking-[0.18em] text-ink-400">Сессия #{session.id.slice(-5)}</div>
            </div>
          </Link>

          <div className="hidden md:flex flex-1 mx-4">
            <ProgressBar value={answeredCount} max={flat.length} label="Заполнено" />
          </div>

          <div className="flex items-center gap-2">
            <Timer
              startedAt={session.startedAt}
              durationSec={session.durationSec}
              finishedAt={session.finishedAt}
              onTimeout={handleFinish}
            />
            <Button size="sm" variant="ghost" onClick={() => setFormulasOpen(true)}>
              <Sigma className="h-3.5 w-3.5" /> Формулы
            </Button>
            <Button size="sm" variant="subtle" onClick={() => startNew()} title="Начать заново с новыми числами">
              <RefreshCcw className="h-3.5 w-3.5" /> Новая сессия
            </Button>
            <Button size="sm" onClick={() => setConfirmFinish(true)}>
              <CheckCircle2 className="h-3.5 w-3.5" /> Завершить
            </Button>
            <ThemeToggle />
          </div>
        </div>
        <div className="md:hidden mx-auto max-w-7xl px-4 pb-3">
          <ProgressBar value={answeredCount} max={flat.length} label="Заполнено" />
        </div>
      </header>

      <div className="mx-auto max-w-7xl px-4 sm:px-6 py-6 grid lg:grid-cols-[260px_1fr] gap-6">
        <aside className="hidden lg:block sticky top-24 self-start glass rounded-2xl p-4 max-h-[calc(100vh-7rem)] overflow-y-auto">
          <Sidebar />
        </aside>

        <section>
          <div className="flex items-center text-xs text-ink-400 mb-4 gap-1.5">
            <Link href="/" className="hover:text-ink-200">Главная</Link>
            <ChevronRight className="h-3 w-3" />
            <span>Экзамен</span>
            <ChevronRight className="h-3 w-3" />
            <span className="text-ink-200">{current.variant.title}</span>
          </div>

          <AnimatePresence mode="wait">
            {current && (
              <QuestionPanel
                key={current.q.id}
                variant={current.variant}
                question={current.q}
                index={currentIdx}
                total={flat.length}
                onPrev={() => setCurrent(currentIdx - 1)}
                onNext={() => {
                  if (currentIdx >= flat.length - 1) setConfirmFinish(true);
                  else setCurrent(currentIdx + 1);
                }}
                onOpenFormulas={() => setFormulasOpen(true)}
              />
            )}
          </AnimatePresence>

          {/* mobile sidebar */}
          <div className="lg:hidden mt-6 glass rounded-2xl p-4">
            <Sidebar />
          </div>
        </section>
      </div>

      <AnimatePresence>
        {confirmFinish && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-40 bg-black/50 backdrop-blur-sm grid place-items-center p-4"
            onClick={() => setConfirmFinish(false)}
          >
            <motion.div
              onClick={(e) => e.stopPropagation()}
              initial={{ scale: 0.96, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.96, opacity: 0 }}
              className="glass-strong rounded-2xl p-6 max-w-md w-full"
            >
              <div className="font-display text-xl">Завершить тест?</div>
              <p className="mt-2 text-sm text-ink-400">
                Заполнено {answeredCount} из {flat.length}. После завершения система автоматически проверит ответы и покажет подробный разбор.
              </p>
              <div className="mt-5 flex justify-end gap-3">
                <Button variant="ghost" onClick={() => setConfirmFinish(false)}>
                  <ArrowLeft className="h-3.5 w-3.5" /> Продолжить
                </Button>
                <Button onClick={handleFinish}>
                  Завершить и проверить <ChevronRight className="h-3.5 w-3.5" />
                </Button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </main>
  );
}
