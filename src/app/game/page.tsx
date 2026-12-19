import React from "react";
import type { Metadata } from "next";
import { SectionHeader } from "@/components/ui/SectionHeader";
import { SirenGameArena } from "@/features/game/SirenGameArena";

export const metadata: Metadata = {
  title: 'Game 3D "Minggir, Ada Sirene!"',
  description:
    "Mainkan simulasi jalan raya 3D lajur kiri Indonesia dengan 3 peran mandiri (Mobil, Motor, Pejalan Kaki), audio spasial PannerNode, radar arah sirene, dan efek mantul anti-tembus.",
};

export default function GamePage() {
  return (
    <div>
      <SectionHeader
        badge="🎮 Mini-Game 3D + Audio Spasial PannerNode"
        title='Game 3D: "Minggir, Ada Sirene!"'
        subtitle="Pilih level dan peranmu sebagai pengguna jalan di Indonesia. Dengarkan arah sirene, lihat radar visual, lalu menepi atau tunggu dengan aman!"
      />
      <SirenGameArena />
    </div>
  );
}
