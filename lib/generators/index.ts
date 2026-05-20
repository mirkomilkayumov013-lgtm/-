import type { Variant } from "../types";
import { generateKeynesianVariant } from "./keynesian";
import { generateMonetaryVariant } from "./monetary";

export interface BaseLibrary {
  keynesian: Variant[];
  monetary: Variant[];
}

/** Builds a 5+5 base library every time it is called (used at every refresh / new test). */
export function buildBaseLibrary(): BaseLibrary {
  return {
    keynesian: Array.from({ length: 5 }, () => generateKeynesianVariant()),
    monetary: Array.from({ length: 5 }, () => generateMonetaryVariant()),
  };
}

/** Build the variants for a single exam session (1 of each by default). */
export function buildExamVariants(opts?: { keynesianCount?: number; monetaryCount?: number }): Variant[] {
  const k = opts?.keynesianCount ?? 1;
  const m = opts?.monetaryCount ?? 1;
  const variants: Variant[] = [];
  for (let i = 0; i < k; i++) variants.push(generateKeynesianVariant());
  for (let i = 0; i < m; i++) variants.push(generateMonetaryVariant());
  return variants;
}

export { generateKeynesianVariant, generateMonetaryVariant };
