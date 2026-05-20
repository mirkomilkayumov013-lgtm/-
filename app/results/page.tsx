"use client";

import { useEffect, useMemo } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowLeft, BookOpen, FileText, RefreshCcw } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { ThemeToggle } from "@/components/ThemeToggle";
import { ResultsPanel } from "@/components/ResultsPanel";
import { useExamStore } from "@/lib/store";
import { gradeSession, topicLabel } from "@/lib/grading";

export default function ResultsPage() {
  const router = useRouter();
  const session = useExamStore((s) => s.session);
  const startNew = useExamStore((s) => s.startNew);
  const finish = useExamStore((s) => s.finish);
  const hydrated = useExamStore((s) => s.hydrated);

  useEffect(() => {
    if (hydrated && !session) router.replace("/");
  }, [hydrated, session, router]);

  // Auto-mark finished if not already (e.g. coming directly via URL)
  useEffect(() => {
    if (session && !session.finishedAt) finish();
  }, [session, finish]);

  const grade = useMemo(() => (session ? gradeSession(session) : null), [session]);

  if (!session || !grade) {
    return (
      <div className="min-h-screen grid place-items-center text-ink-400">
        Нет завершённой сессии…
      </div>
    );
  }

  const handleExportPDF = async () => {
    const { default: jsPDF } = await import("jspdf");
    const doc = new jsPDF({ unit: "pt", format: "a4" });
    const m = 40;
    let y = m;
    doc.setFontSize(20);
    doc.text("Macro CDI - Exam report", m, y);
    y += 24;
    doc.setFontSize(11);
    doc.text(`Score: ${grade.percent.toFixed(1)}%  (${grade.total.toFixed(1)} / ${grade.max})`, m, y);
    y += 18;
    doc.text(`Started: ${new Date(session.startedAt).toLocaleString()}`, m, y);
    y += 14;
    doc.text(`Finished: ${session.finishedAt ? new Date(session.finishedAt).toLocaleString() : "—"}`, m, y);
    y += 22;

    doc.setFontSize(13);
    doc.text("Topics:", m, y);
    y += 16;
    doc.setFontSize(10);
    Object.entries(grade.byTopic).forEach(([t, s]) => {
      const line = `${topicLabel(t)}: ${(s.score / s.max * 100).toFixed(0)}%`;
      doc.text(line, m, y);
      y += 12;
      if (y > 780) { doc.addPage(); y = m; }
    });

    y += 10;
    doc.setFontSize(13);
    doc.text("Questions:", m, y);
    y += 16;
    doc.setFontSize(10);
    grade.questions.forEach((q, i) => {
      const lines = [
        `${i + 1}. [${q.correct ? "OK" : q.partial ? "PARTIAL" : "WRONG"}] (${topicLabel(q.topic)})`,
        `   given: ${q.given || "-"}    expected: ${q.expected}`,
      ];
      lines.forEach((l) => {
        const split = doc.splitTextToSize(l, 520);
        split.forEach((s: string) => {
          doc.text(s, m, y);
          y += 12;
          if (y > 780) { doc.addPage(); y = m; }
        });
      });
      y += 4;
    });
    doc.save(`macro-cdi-report-${session.id.slice(-5)}.pdf`);
  };

  return (
    <main className="min-h-screen relative">
      <header className="sticky top-0 z-30 glass-strong border-b border-white/5">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 h-16 flex items-center gap-4">
          <Link href="/" className="flex items-center gap-2 shrink-0">
            <div className="h-8 w-8 rounded-lg bg-gradient-to-br from-accent-400 to-accent-700 grid place-items-center">
              <BookOpen className="h-3.5 w-3.5 text-white" />
            </div>
            <div className="hidden sm:block">
              <div className="font-display text-sm leading-none">Macro CDI</div>
              <div className="text-[10px] uppercase tracking-[0.18em] text-ink-400">Результаты сессии</div>
            </div>
          </Link>

          <div className="ml-auto flex items-center gap-2">
            <Button size="sm" variant="ghost" onClick={handleExportPDF}>
              <FileText className="h-3.5 w-3.5" /> Скачать PDF
            </Button>
            <Link href="/exam" onClick={() => startNew()}>
              <Button size="sm" variant="subtle">
                <RefreshCcw className="h-3.5 w-3.5" /> Новый тест
              </Button>
            </Link>
            <Link href="/">
              <Button size="sm" variant="ghost">
                <ArrowLeft className="h-3.5 w-3.5" /> На главную
              </Button>
            </Link>
            <ThemeToggle />
          </div>
        </div>
      </header>

      <div className="mx-auto max-w-7xl px-4 sm:px-6 py-8">
        <div className="mb-6">
          <h1 className="font-display text-3xl sm:text-4xl">Отчёт по экзамену</h1>
          <p className="text-sm text-ink-400 mt-2">
            Все ответы проверены автоматически. Каждое задание сопровождается пошаговым решением и комментарием.
          </p>
        </div>
        <ResultsPanel />
      </div>
    </main>
  );
}
