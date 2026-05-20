"use client";

import { useMemo } from "react";
import katex from "katex";

export function Latex({ tex, displayMode = false, className }: { tex: string; displayMode?: boolean; className?: string }) {
  const html = useMemo(() => {
    try {
      return katex.renderToString(tex, {
        displayMode,
        throwOnError: false,
        strict: "ignore",
      });
    } catch {
      return tex;
    }
  }, [tex, displayMode]);
  return <span className={className} dangerouslySetInnerHTML={{ __html: html }} />;
}
