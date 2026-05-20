import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

let _seed = Date.now() ^ 0x9e3779b9;

/** Deterministic-ish RNG so a single render produces stable variants until refresh */
export function seedRandom(seed?: number) {
  _seed = (seed ?? Date.now()) | 0;
}

export function rand() {
  // xorshift32
  let x = _seed | 0;
  x ^= x << 13;
  x ^= x >>> 17;
  x ^= x << 5;
  _seed = x | 0;
  return ((x >>> 0) % 1_000_000) / 1_000_000;
}

export function randInt(min: number, max: number) {
  return Math.floor(rand() * (max - min + 1)) + min;
}

export function pick<T>(arr: readonly T[]): T {
  return arr[Math.floor(rand() * arr.length)];
}

export function uid(prefix = "id") {
  return `${prefix}_${Math.random().toString(36).slice(2, 9)}_${Date.now().toString(36)}`;
}

export function round(n: number, digits = 2) {
  const f = Math.pow(10, digits);
  return Math.round(n * f) / f;
}

export function fmt(n: number, digits = 2) {
  if (!Number.isFinite(n)) return "—";
  return new Intl.NumberFormat("ru-RU", {
    minimumFractionDigits: 0,
    maximumFractionDigits: digits,
  }).format(round(n, digits));
}

export function pct(n: number, digits = 1) {
  return `${fmt(n * 100, digits)}%`;
}

/** Parse a free-form numeric answer that may include comma decimal, spaces, % */
export function parseNumeric(s: string): number | null {
  if (!s) return null;
  const cleaned = s
    .toString()
    .trim()
    .replace(/\s+/g, "")
    .replace("%", "")
    .replace(/[^\d.,\-]/g, "")
    .replace(",", ".");
  if (!cleaned) return null;
  const n = Number(cleaned);
  return Number.isFinite(n) ? n : null;
}

/** Parse "intercept;slope" or "180+0.8Y" style expressions */
export function parseLinearFunction(s: string): { intercept: number; slope: number } | null {
  if (!s) return null;
  const trimmed = s.trim().replace(/\s+/g, "");
  // Try semicolon form: "180;0.8"
  const semi = trimmed.split(";");
  if (semi.length === 2) {
    const a = parseNumeric(semi[0]);
    const b = parseNumeric(semi[1]);
    if (a !== null && b !== null) return { intercept: a, slope: b };
  }
  // Try patterns like "180+0,8Y", "-200+0.2Y", "0.8Y+180"
  // Strip equals prefix
  const noPrefix = trimmed.replace(/^[a-zа-я]+=/i, "").replace(/,/g, ".");
  const m1 = noPrefix.match(/^(-?\d+(?:\.\d+)?)\s*[+]\s*(-?\d+(?:\.\d+)?)\s*[yYуУ]/);
  if (m1) return { intercept: Number(m1[1]), slope: Number(m1[2]) };
  const m2 = noPrefix.match(/^(-?\d+(?:\.\d+)?)\s*[yYуУ]\s*([+\-]\s*\d+(?:\.\d+)?)/);
  if (m2) return { intercept: Number(m2[2].replace(/\s+/g, "")), slope: Number(m2[1]) };
  // Try negative intercept saving function "-180+0,2Y"
  const m3 = noPrefix.match(/^(-?\d+(?:\.\d+)?)\s*[+]\s*\(?\s*(-?\d+(?:\.\d+)?)\s*\)?\s*[yYуУ]/);
  if (m3) return { intercept: Number(m3[1]), slope: Number(m3[2]) };
  return null;
}

export function approxEqual(a: number, b: number, tolerance = 0.05) {
  if (!Number.isFinite(a) || !Number.isFinite(b)) return false;
  const ref = Math.max(1, Math.abs(b));
  return Math.abs(a - b) <= Math.max(tolerance, ref * 0.01);
}
