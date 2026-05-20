"use client";

import { AnimatePresence, motion } from "framer-motion";
import { X } from "lucide-react";
import { FORMULA_GROUPS } from "@/lib/formulas";
import { Latex } from "./Latex";

export function FormulaSheet({ open, onClose }: { open: boolean; onClose: () => void }) {
  return (
    <AnimatePresence>
      {open ? (
        <>
          <motion.div
            key="bg"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.18 }}
            className="fixed inset-0 z-40 bg-black/40 backdrop-blur-sm"
            onClick={onClose}
          />
          <motion.aside
            key="panel"
            initial={{ x: "100%" }}
            animate={{ x: 0 }}
            exit={{ x: "100%" }}
            transition={{ type: "spring", stiffness: 90, damping: 18 }}
            className="fixed top-0 right-0 bottom-0 z-50 w-full max-w-md glass-strong overflow-y-auto"
          >
            <div className="sticky top-0 flex items-center justify-between p-5 border-b border-white/5 bg-inherit backdrop-blur">
              <div>
                <div className="font-display text-xl">Справочник формул</div>
                <div className="text-xs text-ink-400">Кейнсианская модель · Денежный рынок</div>
              </div>
              <button
                onClick={onClose}
                aria-label="Закрыть"
                className="h-8 w-8 rounded-full glass grid place-items-center hover:scale-105 transition focus-ring"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="p-5 space-y-8">
              {FORMULA_GROUPS.map((g) => (
                <section key={g.id}>
                  <h4 className="font-display text-base mb-3 text-accent-300">{g.title}</h4>
                  <ul className="space-y-3">
                    {g.items.map((f) => (
                      <li
                        key={f.id}
                        className="rounded-xl border border-white/10 bg-white/[0.04] p-4"
                      >
                        <div className="text-xs uppercase tracking-wider text-ink-400 mb-2">{f.title}</div>
                        <div className="overflow-x-auto">
                          <Latex tex={f.tex} displayMode className="text-base" />
                        </div>
                        <p className="mt-2 text-xs text-ink-400 leading-relaxed">{f.description}</p>
                      </li>
                    ))}
                  </ul>
                </section>
              ))}
            </div>
          </motion.aside>
        </>
      ) : null}
    </AnimatePresence>
  );
}
