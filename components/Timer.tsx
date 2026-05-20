"use client";

import { useEffect, useState } from "react";
import { Clock } from "lucide-react";
import { cn } from "@/lib/utils";

interface Props {
  startedAt: number;
  durationSec: number;
  finishedAt?: number;
  onTimeout?: () => void;
}

function format(s: number) {
  const sign = s < 0 ? "-" : "";
  s = Math.abs(s);
  const h = Math.floor(s / 3600);
  const m = Math.floor((s % 3600) / 60);
  const sec = Math.floor(s % 60);
  return `${sign}${h.toString().padStart(2, "0")}:${m.toString().padStart(2, "0")}:${sec.toString().padStart(2, "0")}`;
}

export function Timer({ startedAt, durationSec, finishedAt, onTimeout }: Props) {
  const [now, setNow] = useState(Date.now());

  useEffect(() => {
    if (finishedAt) return;
    const id = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(id);
  }, [finishedAt]);

  const elapsed = Math.floor(((finishedAt ?? now) - startedAt) / 1000);
  const remaining = durationSec - elapsed;

  useEffect(() => {
    if (!finishedAt && remaining <= 0 && onTimeout) onTimeout();
  }, [remaining, finishedAt, onTimeout]);

  const danger = remaining <= 60;
  const warn = remaining <= 5 * 60 && !danger;

  return (
    <div
      className={cn(
        "inline-flex items-center gap-2 rounded-xl glass px-3.5 py-2 font-mono tabular-nums",
        danger && "ring-1 ring-rose-400/60 text-rose-400",
        warn && "text-amber-300",
      )}
      aria-live="polite"
    >
      <Clock className="h-3.5 w-3.5" />
      <span className="text-sm">{format(remaining)}</span>
    </div>
  );
}
