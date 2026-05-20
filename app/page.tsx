"use client";

import Link from "next/link";
import { motion } from "framer-motion";
import { ArrowRight, BookOpen, Brain, Calculator, ChartLine, Clock, Sparkles } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { Card, CardBody, CardSubtle, CardTitle } from "@/components/ui/Card";
import { ThemeToggle } from "@/components/ThemeToggle";
import { useExamStore } from "@/lib/store";
import { useEffect, useState } from "react";

const features = [
  {
    icon: Brain,
    title: "Кейнсианская модель",
    body:
      "Функции потребления и сбережений, мультипликаторы расходов и налогов, разрыв ВВП, фискальная политика и AD-AS.",
  },
  {
    icon: Calculator,
    title: "Денежный рынок и IS-LM",
    body:
      "Равновесная ставка, стоимость облигаций, дефлятор, операции открытого рынка и денежный мультипликатор.",
  },
  {
    icon: ChartLine,
    title: "Аналитика после теста",
    body:
      "Оценка по темам, сильные и слабые стороны, разбор каждой ошибки и подробное пошаговое решение.",
  },
  {
    icon: Sparkles,
    title: "Бесконечные варианты",
    body:
      "Каждое обновление страницы или нажатие «Новый вариант» генерирует новые числа в исходной структуре задачи.",
  },
];

export default function LandingPage() {
  const session = useExamStore((s) => s.session);
  const startNew = useExamStore((s) => s.startNew);
  const [mounted, setMounted] = useState(false);
  useEffect(() => setMounted(true), []);

  return (
    <main className="min-h-screen relative overflow-hidden">
      <div className="pointer-events-none absolute inset-0 subtle-grid opacity-30" />

      <header className="relative z-10 mx-auto max-w-7xl px-6 py-6 flex items-center justify-between">
        <Link href="/" className="flex items-center gap-3">
          <div className="h-9 w-9 rounded-xl bg-gradient-to-br from-accent-400 to-accent-700 grid place-items-center shadow-glow">
            <BookOpen className="h-4 w-4 text-white" />
          </div>
          <div>
            <div className="font-display text-lg tracking-tight leading-none">Macro CDI</div>
            <div className="text-[10px] uppercase tracking-[0.18em] text-ink-400">computer delivered interface</div>
          </div>
        </Link>
        <div className="flex items-center gap-3">
          <Link href="/exam" className="hidden sm:inline-flex">
            <Button variant="ghost" size="sm">Перейти к экзамену <ArrowRight className="h-3.5 w-3.5" /></Button>
          </Link>
          <ThemeToggle />
        </div>
      </header>

      <section className="relative z-10 mx-auto max-w-7xl px-6 pt-12 sm:pt-20 pb-16">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
          className="max-w-3xl"
        >
          <div className="inline-flex items-center gap-2 rounded-full glass px-3 py-1.5 text-xs">
            <span className="h-1.5 w-1.5 rounded-full bg-emerald-400 animate-pulse" />
            Премиум-практика для университетских письменных работ
          </div>
          <h1 className="mt-6 font-display text-5xl sm:text-7xl leading-[1.02] tracking-tight">
            Экзамен по{" "}
            <span className="gradient-text">макроэкономике</span>{" "}
            нового поколения
          </h1>
          <p className="mt-6 text-lg sm:text-xl text-ink-300 max-w-2xl">
            Кейнсианское равновесие, модель AD-AS и денежный рынок — в формате международной компьютерной экзаменационной системы. С таймером, формулами в LaTeX, автосохранением и подробным разбором ошибок.
          </p>

          <div className="mt-10 flex flex-wrap items-center gap-4">
            <Link href="/exam" onClick={() => mounted && startNew()}>
              <Button size="lg" className="px-8">
                Начать новый тест <ArrowRight className="h-4 w-4" />
              </Button>
            </Link>
            {mounted && session && !session.finishedAt ? (
              <Link href="/exam">
                <Button variant="subtle" size="lg">Продолжить сессию</Button>
              </Link>
            ) : null}
            <Link href="/exam">
              <Button variant="ghost" size="lg">Просмотреть формулы</Button>
            </Link>
          </div>

          <div className="mt-10 flex flex-wrap items-center gap-6 text-xs text-ink-400">
            <div className="flex items-center gap-2"><Clock className="h-3.5 w-3.5" /> Таймер 90 минут</div>
            <div className="flex items-center gap-2"><BookOpen className="h-3.5 w-3.5" /> 22 задания на сессию</div>
            <div className="flex items-center gap-2"><Sparkles className="h-3.5 w-3.5" /> Бесконечные варианты</div>
          </div>
        </motion.div>
      </section>

      <section className="relative z-10 mx-auto max-w-7xl px-6 pb-24">
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {features.map((f, i) => (
            <motion.div
              key={f.title}
              initial={{ opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.1 + i * 0.07, duration: 0.5 }}
            >
              <Card className="h-full">
                <CardBody>
                  <div className="h-9 w-9 rounded-xl bg-white/5 grid place-items-center mb-4">
                    <f.icon className="h-4 w-4 text-accent-300" />
                  </div>
                  <CardTitle className="text-lg">{f.title}</CardTitle>
                  <CardSubtle className="mt-2 leading-relaxed">{f.body}</CardSubtle>
                </CardBody>
              </Card>
            </motion.div>
          ))}
        </div>
      </section>

      <section className="relative z-10 mx-auto max-w-7xl px-6 pb-28">
        <div className="grid lg:grid-cols-3 gap-6">
          <Card className="lg:col-span-2">
            <CardBody>
              <div className="flex items-start justify-between gap-4">
                <div>
                  <CardTitle>Письменная работа №1 — Кейнсианская модель</CardTitle>
                  <CardSubtle className="mt-2">
                    10 заданий в духе университетской ведомости: функции потребления и сбережений, MPC, налоги, мультипликаторы, закон Оукена, разрыв ВВП и AD-AS.
                  </CardSubtle>
                </div>
                <div className="hidden sm:block text-xs glass px-3 py-1.5 rounded-full">10 вопросов</div>
              </div>
              <div className="line-divider my-5" />
              <ul className="text-sm grid sm:grid-cols-2 gap-y-1.5 gap-x-4 text-ink-300">
                <li>• Функция потребления и сбережений</li>
                <li>• Предельная склонность (MPC)</li>
                <li>• Налоговый и расходный мультипликаторы</li>
                <li>• Закон Оукена и разрыв ВВП</li>
                <li>• Потенциальный ВВП</li>
                <li>• Фискальная политика, AD-AS</li>
              </ul>
            </CardBody>
          </Card>
          <Card>
            <CardBody>
              <CardTitle>Письменная работа №2 — Денежный рынок</CardTitle>
              <CardSubtle className="mt-2">12 заданий: равновесная ставка, облигации, дефлятор, IS-LM, банковская система.</CardSubtle>
              <div className="line-divider my-5" />
              <ul className="text-sm grid gap-1.5 text-ink-300">
                <li>• Спрос и предложение денег</li>
                <li>• Цена бессрочных облигаций</li>
                <li>• Денежный мультипликатор</li>
                <li>• Операции на открытом рынке</li>
                <li>• Реальный/номинальный ВВП</li>
              </ul>
            </CardBody>
          </Card>
        </div>
      </section>

      <footer className="relative z-10 border-t border-white/5">
        <div className="mx-auto max-w-7xl px-6 py-8 flex flex-col sm:flex-row gap-3 items-center justify-between text-xs text-ink-400">
          <div>© Macro CDI · Premium written exam practice</div>
          <div>Next.js 14 · TypeScript · Framer Motion · KaTeX</div>
        </div>
      </footer>
    </main>
  );
}
