import React from "react";
import type { ThemeId } from "@/lib/data";

export interface CardProps extends React.HTMLAttributes<HTMLDivElement> {
  theme?: ThemeId;
  interactive?: boolean;
  strip?: boolean;
}

export function Card({
  theme,
  interactive = false,
  strip = false,
  className = "",
  children,
  ...props
}: CardProps) {
  return (
    <div
      data-theme={theme}
      className={`rounded-[var(--radius-card)] bg-surface border-2 border-line shadow-[var(--shadow-card)] ${
        strip ? "overflow-hidden before:block before:h-2 before:w-full before:bg-[var(--t)]" : ""
      } ${
        interactive
          ? "transition-[transform,box-shadow,border-color] duration-200 ease-[var(--ease-out-soft)] hover:-translate-y-1 hover:shadow-[var(--shadow-lift)] hover:border-ink-400 active:translate-y-0 motion-reduce:hover:translate-y-0"
          : ""
      } ${className}`.trim()}
      {...props}
    >
      {children}
    </div>
  );
}
