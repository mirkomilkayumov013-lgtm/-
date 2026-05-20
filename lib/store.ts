import { create } from "zustand";
import { persist } from "zustand/middleware";
import type { ExamSession, UserAnswer, Variant } from "./types";
import { buildExamVariants } from "./generators";
import { uid } from "./utils";

const DEFAULT_DURATION_SEC = 90 * 60; // 90 minute exam

function emptyAnswer(): UserAnswer {
  return { value: "", solution: "", notes: "", msSpent: 0, flagged: false };
}

function buildSession(opts?: { keynesianCount?: number; monetaryCount?: number; durationSec?: number }): ExamSession {
  const variants = buildExamVariants(opts);
  const answers: Record<string, UserAnswer> = {};
  for (const v of variants) for (const q of v.questions) answers[q.id] = emptyAnswer();
  return {
    id: uid("ex"),
    startedAt: Date.now(),
    durationSec: opts?.durationSec ?? DEFAULT_DURATION_SEC,
    variants,
    answers,
    currentQuestion: 0,
  };
}

interface ExamStore {
  session: ExamSession | null;
  hydrated: boolean;
  setHydrated: (v: boolean) => void;
  startNew: (opts?: { keynesianCount?: number; monetaryCount?: number; durationSec?: number }) => void;
  setCurrent: (idx: number) => void;
  updateAnswer: (qid: string, patch: Partial<UserAnswer>) => void;
  toggleFlag: (qid: string) => void;
  regenerateVariant: (variantId: string) => void;
  finish: () => void;
  reset: () => void;
}

export const useExamStore = create<ExamStore>()(
  persist(
    (set, get) => ({
      session: null,
      hydrated: false,
      setHydrated: (v) => set({ hydrated: v }),
      startNew: (opts) => set({ session: buildSession(opts) }),
      setCurrent: (idx) => {
        const s = get().session;
        if (!s) return;
        const flat = s.variants.flatMap((v) => v.questions);
        const clamped = Math.max(0, Math.min(idx, flat.length - 1));
        set({ session: { ...s, currentQuestion: clamped } });
      },
      updateAnswer: (qid, patch) => {
        const s = get().session;
        if (!s) return;
        const prev = s.answers[qid] ?? emptyAnswer();
        set({
          session: {
            ...s,
            answers: { ...s.answers, [qid]: { ...prev, ...patch } },
          },
        });
      },
      toggleFlag: (qid) => {
        const s = get().session;
        if (!s) return;
        const prev = s.answers[qid] ?? emptyAnswer();
        set({
          session: {
            ...s,
            answers: { ...s.answers, [qid]: { ...prev, flagged: !prev.flagged } },
          },
        });
      },
      regenerateVariant: (variantId) => {
        const s = get().session;
        if (!s) return;
        const idx = s.variants.findIndex((v) => v.id === variantId);
        if (idx < 0) return;
        const old = s.variants[idx];
        const fresh: Variant =
          old.kind === "keynesian"
            ? buildExamVariants({ keynesianCount: 1, monetaryCount: 0 })[0]
            : buildExamVariants({ keynesianCount: 0, monetaryCount: 1 })[0];
        const newAnswers = { ...s.answers };
        for (const q of old.questions) delete newAnswers[q.id];
        for (const q of fresh.questions) newAnswers[q.id] = emptyAnswer();
        const newVariants = [...s.variants];
        newVariants[idx] = fresh;
        set({ session: { ...s, variants: newVariants, answers: newAnswers } });
      },
      finish: () => {
        const s = get().session;
        if (!s) return;
        set({ session: { ...s, finishedAt: Date.now() } });
      },
      reset: () => set({ session: null }),
    }),
    {
      name: "macro-exam-session",
      partialize: (s) => ({ session: s.session }),
      onRehydrateStorage: () => (state) => state?.setHydrated(true),
    },
  ),
);

interface ThemeStore {
  theme: "light" | "dark";
  toggle: () => void;
  set: (t: "light" | "dark") => void;
}

export const useThemeStore = create<ThemeStore>()(
  persist(
    (set) => ({
      theme: "dark",
      toggle: () => set((s) => ({ theme: s.theme === "dark" ? "light" : "dark" })),
      set: (t) => set({ theme: t }),
    }),
    { name: "macro-exam-theme" },
  ),
);
