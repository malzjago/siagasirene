import React from "react";
import type { Metadata } from "next";
import { SectionHeader } from "@/components/ui/SectionHeader";
import { VideoGallery } from "@/features/video/VideoGallery";

export const metadata: Metadata = {
  title: "Nonton Video Edukasi Resmi",
  description:
    "Kumpulan 3 video edukasi resmi dari Dikmas Korlantas Polri dan Kementerian Perhubungan RI mengenai etika memberi jalan kepada kendaraan prioritas.",
};

export default function VideoPage() {
  return (
    <div>
      <SectionHeader
        badge="🎬 Embed Resmi Lembaga Pemerintah Indonesia"
        title="Nonton Video Etika Lalu Lintas"
        subtitle="Tonton 3 video resmi dari Dikmas Korlantas Polri dan Kementerian Perhubungan RI untuk melihat contoh nyata memberi jalan dengan aman."
      />
      <VideoGallery />
    </div>
  );
}
