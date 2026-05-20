"use client";

import { motion } from "framer-motion";

export function ProgressBar({ value, max, label }: { value: number; max: number; label?: string }) {
  const pct = max === 0 ? 0 : (value / max) * 100;
  return (
    <div className="w-full">
      <div className="flex items-center justify-between text-[11px] text-ink-400 mb-1.5">
        <span>{label ?? "Прогресс"}</span>
        <span>
          {value}/{max}
        </span>
      </div>
      <div className="h-1.5 rounded-full bg-white/5 overflow-hidden">
        <motion.div
          initial={false}
          animate={{ width: `${pct}%` }}
          transition={{ type: "spring", stiffness: 80, damping: 18 }}
          className="h-full rounded-full bg-gradient-to-r from-accent-400 via-accent-500 to-accent-700"
        />
      </div>
    </div>
  );
}
