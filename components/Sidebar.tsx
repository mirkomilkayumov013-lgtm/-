"use client";

import { Flag } from "lucide-react";
import { useExamStore } from "@/lib/store";
import { cn } from "@/lib/utils";

export function Sidebar({ collapsed = false }: { collapsed?: boolean }) {
  const session = useExamStore((s) => s.session);
  const setCurrent = useExamStore((s) => s.setCurrent);
  if (!session) return null;
  const flat = session.variants.flatMap((v) => v.questions.map((q) => ({ q, variant: v })));

  let cursor = 0;
  return (
    <nav className="space-y-5">
      {session.variants.map((variant) => {
        return (
          <div key={variant.id}>
            <div className="flex items-center gap-2 mb-2 px-1">
              <span
                className={cn(
                  "inline-flex h-6 min-w-6 items-center justify-center rounded-full px-2 text-[10px] font-semibold",
                  variant.kind === "keynesian" ? "bg-accent-500/20 text-accent-300" : "bg-purple-500/20 text-purple-300",
                )}
              >
                {variant.kind === "keynesian" ? "I" : "II"}
              </span>
              {!collapsed && (
                <div className="text-xs uppercase tracking-wider text-ink-400 truncate">
                  {variant.kind === "keynesian" ? "Кейнсианская" : "Денежный рынок"}
                </div>
              )}
            </div>
            <ol className={cn("grid gap-1.5", collapsed ? "grid-cols-1" : "grid-cols-5")}>
              {variant.questions.map((q) => {
                const idx = cursor++;
                const ans = session.answers[q.id];
                const filled = !!ans?.value;
                const flagged = !!ans?.flagged;
                const active = session.currentQuestion === idx;
                return (
                  <li key={q.id}>
                    <button
                      onClick={() => setCurrent(idx)}
                      className={cn(
                        "relative h-9 w-full rounded-lg text-xs font-medium transition focus-ring",
                        active
                          ? "bg-accent-500 text-white shadow-glow"
                          : filled
                            ? "bg-emerald-400/15 text-emerald-300 hover:bg-emerald-400/25"
                            : "bg-white/5 text-ink-300 hover:bg-white/10",
                      )}
                    >
                      {q.index}
                      {flagged && <Flag className="absolute -top-1 -right-1 h-3 w-3 text-amber-400" fill="currentColor" />}
                    </button>
                  </li>
                );
              })}
            </ol>
          </div>
        );
      })}

      <div className="line-divider" />

      <div className="text-[11px] text-ink-400 px-1 leading-relaxed">
        <div className="flex items-center gap-2 mb-1.5">
          <span className="h-2 w-2 rounded-sm bg-accent-500" />
          текущий
        </div>
        <div className="flex items-center gap-2 mb-1.5">
          <span className="h-2 w-2 rounded-sm bg-emerald-400/60" />
          отвечен
        </div>
        <div className="flex items-center gap-2">
          <span className="h-2 w-2 rounded-sm bg-white/15" />
          без ответа
        </div>
      </div>

      <div className="text-[10px] text-ink-500">{flat.length} заданий всего</div>
    </nav>
  );
}
