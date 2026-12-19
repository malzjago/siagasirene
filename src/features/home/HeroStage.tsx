"use client";

import React, { useState } from "react";
import { VEHICLE_ORDER, VEHICLES, type VehicleId } from "@/lib/data";
import { audioEngine } from "@/lib/audio-engine";

export function HeroStage() {
  const [selected, setSelected] = useState<VehicleId | null>(null);
  const [caption, setCaption] = useState("Ketuk salah satu kendaraan untuk dengar bunyi sirenenya!");

  const handleTap = (id: VehicleId) => {
    const v = VEHICLES[id];
    setSelected(id);
    setCaption(`${v.emoji} ${v.shortName}: ${v.soundShort}`);
    audioEngine.playSiren(v.sirenKey, { maxDurationMs: 1200 });
  };

  return (
    <div className="relative rounded-3xl bg-white/10 border-2 border-white/20 p-4 sm:p-5 overflow-hidden road-pattern-dark">
      {/* Halo sirene merah & biru (berhenti otomatis saat reduced motion) */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-10 -left-8 size-36 rounded-full bg-damkar/60 blur-2xl animate-pulse-halo"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-10 -right-8 size-36 rounded-full bg-polisi/60 blur-2xl animate-pulse-halo"
        style={{ animationDelay: "1.2s" }}
      />

      <div className="relative z-10 grid grid-cols-2 gap-3">
        {VEHICLE_ORDER.map((id) => {
          const v = VEHICLES[id];
          const isPicked = selected === id;
          return (
            <button
              key={id}
              type="button"
              onClick={() => handleTap(id)}
              aria-label={`Dengar sirene ${v.shortName}`}
              className={`min-h-[6.75rem] sm:min-h-[7.5rem] rounded-2xl border-2 px-3 py-3 flex flex-col items-center justify-center gap-1.5 cursor-pointer transition-[transform,background-color,border-color] duration-150 ease-[var(--ease-bounce)] ${
                isPicked
                  ? "bg-white text-ink-900 border-sun scale-[1.04] shadow-[0_4px_0_var(--color-sun-edge)]"
                  : "bg-white/95 text-ink-900 border-white/40 hover:scale-[1.02] hover:border-sun shadow-[0_4px_0_rgba(10,31,63,0.45)]"
              }`}
            >
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={v.icon}
                alt=""
                width={96}
                height={64}
                className="w-20 sm:w-24 h-auto"
              />
              <span className="font-display font-bold text-sm sm:text-base leading-tight text-center">
                {v.id === "jenazah" ? "Jenazah" : v.id === "damkar" ? "Pemadam" : v.shortName}
              </span>
            </button>
          );
        })}
      </div>

      {/* Caption interaktif */}
      <p
        aria-live="polite"
        className="relative z-10 mt-3 text-center text-sm font-bold text-[#FFD54F] min-h-6"
      >
        {caption}
      </p>

      {/* Strip jalan lajur kiri Indonesia */}
      <div className="relative z-10 mt-2.5 h-10 rounded-full bg-[#1F2937] border-t-2 border-dashed border-sun flex items-center justify-center px-3">
        <span className="text-xs sm:text-sm font-extrabold text-[#FFF4CC] whitespace-nowrap truncate">
          🇮🇩 Lajur kiri · Beri jalan dengan tenang
        </span>
      </div>
    </div>
  );
}
