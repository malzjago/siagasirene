import React from "react";
import { Badge } from "./Badge";

export interface SectionHeaderProps {
  badge?: string;
  title: string;
  subtitle?: string;
  action?: React.ReactNode;
  align?: "center" | "left";
}

export function SectionHeader({
  badge,
  title,
  subtitle,
  action,
  align = "center",
}: SectionHeaderProps) {
  const isCenter = align === "center";
  return (
    <div
      className={`mb-6 md:mb-8 flex flex-col gap-3 ${
        isCenter ? "items-center text-center max-w-3xl mx-auto" : "items-start text-left"
      }`}
    >
      {badge && <Badge variant="sun">{badge}</Badge>}
      <h1
        tabIndex={-1}
        className="font-display text-[1.75rem] md:text-4xl lg:text-[2.75rem] font-bold leading-tight text-ink-900 focus:outline-none"
      >
        {title}
      </h1>
      {subtitle && (
        <p className="text-base md:text-lg font-medium text-ink-700 max-w-[65ch] leading-relaxed">
          {subtitle}
        </p>
      )}
      {action && <div className="pt-1">{action}</div>}
    </div>
  );
}
