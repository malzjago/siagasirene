import React, { Suspense } from "react";
import type { Metadata } from "next";
import { SectionHeader } from "@/components/ui/SectionHeader";
import { VehicleExplorer } from "@/features/kenali/VehicleExplorer";
import { StageSkeleton } from "@/components/ui/StageSkeleton";

export const metadata: Metadata = {
  title: "Kenali Kendaraan Prioritas 3D",
  description:
    "Putar dan perbesar model 3D pemadam kebakaran, ambulans, polisi, dan iring-iringan jenazah. Pelajari titik interaktif dan urutan hak utama UU No. 22 Tahun 2009 Pasal 134.",
};

export default function KenaliPage() {
  return (
    <div>
      <SectionHeader
        badge="🧊 Model 3D Interaktif & Materi Edukasi"
        title="Kenali Kendaraan Prioritas"
        subtitle="Pilih kendaraan di bawah, putar model 3D-nya dengan jari atau mouse, lalu ketuk angka 1, 2, atau 3 untuk melihat fungsi tiap bagian!"
      />
      <Suspense fallback={<StageSkeleton label="Memuat halaman kendaraan 3D…" />}>
        <VehicleExplorer />
      </Suspense>
    </div>
  );
}
