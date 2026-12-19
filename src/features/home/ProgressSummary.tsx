"use client";

import React from "react";
import Link from "next/link";
import { useProgress } from "@/context/AppProviders";
import { StatChip } from "@/components/ui/StatChip";

export function ProgressSummary() {
  const { totalStars, bestQuiz, bestSound, hydrated } = useProgress();

  const renderPlaceholder = (
    <span className="inline-block w-16 h-6 rounded-lg bg-line/70 animate-pulse motion-reduce:animate-none" />
  );

  return (
    <section aria-label="Progres belajarmu" className="my-7 md:my-9">
      <div className="grid gap-3 md:grid-cols-3 md:gap-4">
        <Link href="/game" className="block rounded-2xl focus-visible:outline-offset-2">
          <StatChip
            icon="⭐"
            label="Bintang Game 3D"
            tone="sun"
            value={hydrated ? `${totalStars} / 9` : renderPlaceholder}
          />
        </Link>

        <Link href="/kuis" className="block rounded-2xl focus-visible:outline-offset-2">
          <StatChip
            icon="🏆"
            label="Skor Tertinggi Kuis"
            tone="sky"
            value={
              !hydrated
                ? renderPlaceholder
                : bestQuiz > 0
                  ? `${bestQuiz} / 100`
                  : "Belum main"
            }
          />
        </Link>

        <Link href="/tebak-suara" className="block rounded-2xl focus-visible:outline-offset-2">
          <StatChip
            icon="🔊"
            label="Rekor Tebak Suara"
            tone="success"
            value={
              !hydrated
                ? renderPlaceholder
                : bestSound > 0
                  ? `${bestSound} / 80`
                  : "Belum main"
            }
          />
        </Link>
      </div>
    </section>
  );
}
