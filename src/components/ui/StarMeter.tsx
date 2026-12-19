import React from "react";

export interface StarMeterProps {
  value: number;
  max?: number;
  size?: "sm" | "md" | "lg";
  animated?: boolean;
  className?: string;
}

const SIZE_CLS = {
  sm: "size-5",
  md: "size-6",
  lg: "size-11",
};

export function StarMeter({
  value,
  max = 3,
  size = "md",
  animated = false,
  className = "",
}: StarMeterProps) {
  return (
    <div
      className={`inline-flex items-center gap-1 ${className}`}
      role="img"
      aria-label={`${value} dari ${max} bintang`}
    >
      {Array.from({ length: max }).map((_, i) => {
        const filled = i < value;
        return (
          <svg
            key={i}
            viewBox="0 0 24 24"
            className={`${SIZE_CLS[size]} ${
              animated && filled ? "animate-star-pop" : ""
            }`}
            style={animated && filled ? { animationDelay: `${i * 120}ms` } : undefined}
            aria-hidden="true"
          >
            <path
              d="M12 2.5l2.92 5.91 6.53.95-4.73 4.6 1.12 6.5L12 17.4l-5.84 3.06 1.12-6.5-4.73-4.6 6.53-.95L12 2.5z"
              fill={filled ? "#FFC21A" : "none"}
              stroke={filled ? "#8A6100" : "#9FB3C8"}
              strokeWidth="2"
              strokeLinejoin="round"
            />
          </svg>
        );
      })}
    </div>
  );
}
