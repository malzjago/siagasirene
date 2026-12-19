import React from "react";

export interface FeedbackPanelProps {
  status: "idle" | "success" | "retry";
  title?: string;
  children?: React.ReactNode;
  action?: React.ReactNode;
  className?: string;
}

/**
 * Panel umpan balik untuk Kuis & Tebak Suara.
 * Ruang min-h-[7.5rem] dipesan sejak awal agar CLS = 0.
 */
export function FeedbackPanel({
  status,
  title,
  children,
  action,
  className = "",
}: FeedbackPanelProps) {
  if (status === "idle") {
    return (
      <div
        role="status"
        aria-live="polite"
        className={`min-h-[7.5rem] rounded-2xl border-2 border-dashed border-line bg-sky-soft/50 p-5 flex items-center justify-center text-center text-ink-700 font-bold ${className}`}
      >
        {children ?? "Pilih satu jawaban, ya!"}
      </div>
    );
  }

  const isSuccess = status === "success";
  return (
    <div
      role="status"
      aria-live="polite"
      className={`min-h-[7.5rem] rounded-2xl border-2 p-5 flex flex-col gap-2 ${
        isSuccess
          ? "bg-success-soft border-success text-success-ink animate-pop-correct"
          : "bg-retry-soft border-retry text-retry animate-shake-wrong"
      } ${className}`}
    >
      <div className="flex items-start gap-2.5">
        <span className="text-xl shrink-0 leading-snug" aria-hidden="true">
          {isSuccess ? "✅" : "🔁"}
        </span>
        <div className="min-w-0 flex-1 space-y-1">
          {title && <p className="font-display text-lg font-semibold leading-snug">{title}</p>}
          <div className="text-base font-semibold leading-relaxed text-ink-900">{children}</div>
        </div>
      </div>
      {action && <div className="pt-1">{action}</div>}
    </div>
  );
}
