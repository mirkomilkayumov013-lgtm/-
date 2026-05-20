"use client";

import { Moon, Sun } from "lucide-react";
import { useThemeStore } from "@/lib/store";
import { motion, AnimatePresence } from "framer-motion";

export function ThemeToggle({ className }: { className?: string }) {
  const theme = useThemeStore((s) => s.theme);
  const toggle = useThemeStore((s) => s.toggle);
  return (
    <button
      onClick={toggle}
      aria-label="Переключить тему"
      className={`focus-ring relative h-10 w-10 rounded-full glass flex items-center justify-center transition hover:scale-105 ${className ?? ""}`}
    >
      <AnimatePresence mode="wait" initial={false}>
        {theme === "dark" ? (
          <motion.span
            key="moon"
            initial={{ rotate: -90, opacity: 0 }}
            animate={{ rotate: 0, opacity: 1 }}
            exit={{ rotate: 90, opacity: 0 }}
            transition={{ duration: 0.18 }}
          >
            <Moon className="h-4 w-4 text-accent-300" />
          </motion.span>
        ) : (
          <motion.span
            key="sun"
            initial={{ rotate: 90, opacity: 0 }}
            animate={{ rotate: 0, opacity: 1 }}
            exit={{ rotate: -90, opacity: 0 }}
            transition={{ duration: 0.18 }}
          >
            <Sun className="h-4 w-4 text-gold-500" />
          </motion.span>
        )}
      </AnimatePresence>
    </button>
  );
}
