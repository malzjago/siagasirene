import React from "react";
import type { ThemeId } from "@/lib/data";

export type ButtonVariant = "primary" | "secondary" | "theme" | "outline" | "outlineDark" | "ghost";
export type ButtonSize = "sm" | "md" | "lg" | "xl";

const BASE =
  "relative inline-flex items-center justify-center gap-2 select-none whitespace-nowrap " +
  "font-display font-semibold rounded-[var(--radius-btn)] cursor-pointer " +
  "transition-[transform,box-shadow,background-color,border-color] duration-100 ease-out " +
  "active:translate-y-[4px] disabled:opacity-50 disabled:pointer-events-none " +
  "motion-reduce:transition-none motion-reduce:active:translate-y-0";

const VARIANTS: Record<ButtonVariant, string> = {
  primary:
    "bg-sun text-ink-900 shadow-[0_5px_0_var(--color-sun-edge)] hover:brightness-105 active:shadow-[0_1px_0_var(--color-sun-edge)]",
  secondary:
    "bg-navy text-white shadow-[0_5px_0_var(--color-navy-edge)] hover:bg-[#143A72] active:shadow-[0_1px_0_var(--color-navy-edge)]",
  theme:
    "bg-[var(--t)] text-white shadow-[0_5px_0_var(--t-edge)] hover:brightness-105 active:shadow-[0_1px_0_var(--t-edge)]",
  outline:
    "bg-surface text-ink-900 border-2 border-line shadow-[0_4px_0_var(--color-line)] hover:border-ink-400 active:shadow-[0_0_0_var(--color-line)]",
  outlineDark:
    "bg-white/10 text-white border-2 border-white/30 shadow-[0_4px_0_rgba(10,31,63,0.65)] hover:bg-white/20 active:shadow-[0_0_0_rgba(10,31,63,0.65)]",
  ghost: "bg-transparent text-link hover:bg-sky-soft active:translate-y-0",
};

const SIZES: Record<ButtonSize, string> = {
  sm: "min-h-10 px-3.5 text-sm",
  md: "min-h-12 px-5 text-base",
  lg: "min-h-14 px-7 text-lg",
  xl: "min-h-16 px-6 text-xl",
};

export function buttonClasses(
  variant: ButtonVariant = "primary",
  size: ButtonSize = "md",
  className = ""
): string {
  return `${BASE} ${VARIANTS[variant]} ${SIZES[size]} ${className}`.trim();
}

export interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: ButtonVariant;
  size?: ButtonSize;
  theme?: ThemeId;
}

export function Button({
  variant = "primary",
  size = "md",
  theme,
  className = "",
  type = "button",
  ...props
}: ButtonProps) {
  return (
    <button
      type={type}
      data-theme={theme}
      className={buttonClasses(variant, size, className)}
      {...props}
    />
  );
}
