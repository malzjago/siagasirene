import React from "react";

export interface ProgressBarProps {
  value: number;
  max: number;
  label: string;
  variant?: "bar" | "meter";
  className?: string;
}

export function ProgressBar({
  value,
  max,
  label,
  variant = "bar",
  className = "",
}: ProgressBarProps) {
  const pct = Math.max(0, Math.min(100, max > 0 ? Math.round((value / max) * 100) : 0));

  if (variant === "meter") {
    const colorClass = pct >= 70 ? "bg-damkar" : pct >= 38 ? "bg-sun" : "bg-success";
    return (
      <div
        role="progressbar"
        aria-valuemin={0}
        aria-valuemax={max}
        aria-valuenow={value}
        aria-label={label}
        className={`h-3.5 w-full rounded-full bg-white/15 overflow-hidden ${className}`}
      >
        <div
          className={`h-full rounded-full transition-[width,background-color] duration-150 ${colorClass}`}
          style={{ width: `${pct}%` }}
        />
      </div>
    );
  }

  return (
    <div
      role="progressbar"
      aria-valuemin={0}
      aria-valuemax={max}
      aria-valuenow={value}
      aria-label={label}
      className={`h-4 w-full rounded-full bg-line overflow-hidden ${className}`}
    >
      <div
        className="h-full rounded-full bg-success progress-stripes transition-[width] duration-500 ease-[var(--ease-out-soft)] motion-reduce:transition-none"
        style={{ width: `${pct}%` }}
      />
    </div>
  );
}
