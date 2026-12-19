import React from "react";
import type { Metadata } from "next";
import { SectionHeader } from "@/components/ui/SectionHeader";
import { SoundQuiz } from "@/features/tebak-suara/SoundQuiz";

export const metadata: Metadata = {
  title: "Tebak Suara Sirene",
  description:
    "Latih pendengaranmu membedakan bunyi sirene pemadam kebakaran, ambulans, polisi, dan iring-iringan jenazah dengan petunjuk pola visual aksesibel.",
};

export default function TebakSuaraPage() {
  return (
    <div>
      <SectionHeader
        badge="🔊 Latihan Pendengaran & Pola Bunyi"
        title="Tebak Suara Sirene!"
        subtitle="Dengarkan baik-baik bunyi sirenenya lalu pilih kendaraan prioritas yang tepat. Ada juga petunjuk pola bunyi visual untuk membantu semua anak bermain!"
      />
      <SoundQuiz />
    </div>
  );
}
