import React from "react";

export interface StageSkeletonProps {
  label?: string;
  iconSrc?: string;
  aspectClass?: string;
}

export function StageSkeleton({
  label = "Menyiapkan panggung 3D…",
  iconSrc = "/assets/img/icon-ambulans.svg",
  aspectClass = "aspect-[4/3] lg:aspect-[16/11]",
}: StageSkeletonProps) {
  return (
    <div
      className={`relative w-full ${aspectClass} rounded-3xl bg-sky-soft road-pattern border-2 border-line overflow-hidden flex flex-col items-center justify-center gap-4 p-6`}
      role="status"
      aria-live="polite"
    >
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src={iconSrc}
        alt=""
        width={120}
        height={80}
        className="w-28 h-auto opacity-35 animate-pulse motion-reduce:animate-none"
      />
      <p className="font-display font-semibold text-ink-700 text-base text-center">{label}</p>
      <div className="w-44 h-2.5 rounded-full bg-line overflow-hidden">
        <div className="h-full w-1/2 rounded-full bg-navy/60 animate-pulse motion-reduce:animate-none" />
      </div>
    </div>
  );
}
