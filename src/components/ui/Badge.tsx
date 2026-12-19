import React from "react";
import type { ThemeId } from "@/lib/data";

export interface BadgeProps {
  children: React.ReactNode;
  variant?: "sun" | "theme" | "success" | "retry" | "navy" | "neutral";
  theme?: ThemeId;
  className?: string;
}

const VARIANT_CLASSES: Record<NonNullable<BadgeProps["variant"]>, string> = {
  sun: "bg-sun-soft text-sun-ink border border-sun/60",
  theme: "bg-[var(--t-soft)] text-[var(--t-ink)] border border-[var(--t)]/25",
  success: "bg-success-soft text-success-ink border border-success/30",
  retry: "bg-retry-soft text-retry border border-retry/30",
  navy: "bg-navy text-white",
  neutral: "bg-sky-soft text-ink-900 border border-line",
};

export function Badge({
  children,
  variant = "sun",
  theme,
  className = "",
}: BadgeProps) {
  return (
    <span
      data-theme={theme}
      className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-sm font-bold leading-none ${VARIANT_CLASSES[variant]} ${className}`.trim()}
    >
      {children}
    </span>
  );
}
