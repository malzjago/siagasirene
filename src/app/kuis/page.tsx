import React from "react";
import type { Metadata } from "next";
import { SectionHeader } from "@/components/ui/SectionHeader";
import { FinalQuiz } from "@/features/kuis/FinalQuiz";

export const metadata: Metadata = {
  title: "Kuis Akhir (10 Soal)",
  description:
    "Uji pemahamanmu tentang kendaraan prioritas dan etika berlalu lintas di Indonesia lewat 10 soal pilihan ganda dengan penjelasan jawaban dan skor tertinggi lokal.",
};

export default function KuisPage() {
  return (
    <div>
      <SectionHeader
        badge="📝 10 Soal Pilihan Ganda + Penjelasan"
        title="Kuis Akhir: Siap Jadi Pelopor Keselamatan?"
        subtitle="Jawab 10 pertanyaan dengan tenang. Setiap jawaban ada penjelasannya! Skor tertinggimu disimpan hanya di perangkat ini."
      />
      <FinalQuiz />
    </div>
  );
}
