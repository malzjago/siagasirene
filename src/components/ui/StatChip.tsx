import React from "react";

export interface StatChipProps {
  icon: string;
  label: string;
  value: React.ReactNode;
  tone?: "sun" | "sky" | "success";
  compact?: boolean;
  className?: string;
}

const TONE_BG = {
  sun: "bg-sun-soft",
  sky: "bg-sky-soft",
  success: "bg-success-soft",
};

export function StatChip({
  icon,
  label,
  value,
  tone = "sun",
  compact = false,
  className = "",
}: StatChipProps) {
  if (compact) {
    return (
      <div
        className={`flex items-center gap-2 rounded-2xl bg-sky-soft border-2 border-line px-3 py-2 ${className}`}
      >
        <span className="text-lg shrink-0" aria-hidden="true">
          {icon}
        </span>
        <div className="min-w-0 leading-tight">
          <div className="text-xs font-bold text-ink-700 truncate">{label}</div>
          <div className="font-sans font-extrabold tabular-nums text-base md:text-lg text-ink-900">
            {value}
          </div>
        </div>
      </div>
    );
  }

  return (
    <div
      className={`flex items-center gap-3 rounded-2xl bg-surface border-2 border-line px-4 py-3 shadow-[var(--shadow-card)] ${className}`}
    >
      <div
        className={`size-11 shrink-0 rounded-full ${TONE_BG[tone]} grid place-items-center text-xl`}
        aria-hidden="true"
      >
        {icon}
      </div>
      <div className="min-w-0 leading-tight">
        <div className="text-sm font-bold text-ink-700">{label}</div>
        <div className="font-sans font-extrabold tabular-nums text-xl md:text-2xl text-ink-900 min-h-7 flex items-center">
          {value}
        </div>
      </div>
    </div>
  );
}
