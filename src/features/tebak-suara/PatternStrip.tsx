import React from "react";
import type { VehicleData } from "@/lib/data";

/**
 * Representasi visual pola bunyi sirene dalam warna netral (sun di navy)
 * agar ramah anak tuli / HP mute tanpa membocorkan warna tema jawaban.
 */
export function PatternStrip({ pattern }: { pattern: VehicleData["patternType"] }) {
  if (pattern === "wail") {
    return (
      <svg
        viewBox="0 0 280 42"
        className="w-full max-w-[260px] h-10 mx-auto text-sun"
        role="img"
        aria-label="Pola gelombang naik perlahan lalu turun panjang"
      >
        <path
          d="M6 34 C48 34, 52 8, 92 8 C132 8, 136 34, 178 34 C205 34, 210 10, 224 10 C236 10, 240 34, 274 34"
          fill="none"
          stroke="currentColor"
          strokeWidth="5"
          strokeLinecap="round"
        />
      </svg>
    );
  }
  if (pattern === "hilo") {
    return (
      <svg
        viewBox="0 0 280 42"
        className="w-full max-w-[260px] h-10 mx-auto text-sun"
        role="img"
        aria-label="Pola dua nada bergantian tinggi dan rendah"
      >
        <path
          d="M8 12 H52 V32 H96 V12 H140 V32 H184 V12 H228 V32 H272"
          fill="none"
          stroke="currentColor"
          strokeWidth="5"
          strokeLinejoin="round"
          strokeLinecap="round"
        />
      </svg>
    );
  }
  if (pattern === "yelp") {
    return (
      <svg
        viewBox="0 0 280 42"
        className="w-full max-w-[260px] h-10 mx-auto text-sun"
        role="img"
        aria-label="Pola cepat naik turun rapat"
      >
        <polyline
          points="6,34 22,8 38,34 54,8 70,34 86,8 102,34 118,8 134,34 150,8 166,34 182,8 198,34 214,8 230,34 246,8 262,34 274,16"
          fill="none"
          stroke="currentColor"
          strokeWidth="4.5"
          strokeLinejoin="round"
          strokeLinecap="round"
        />
      </svg>
    );
  }
  return (
    <svg
      viewBox="0 0 280 42"
      className="w-full max-w-[260px] h-10 mx-auto text-sun"
      role="img"
      aria-label="Pola gelombang landai pelan dan lembut"
    >
      <path
        d="M6 24 Q70 8, 140 24 T274 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="5"
        strokeLinecap="round"
      />
    </svg>
  );
}
