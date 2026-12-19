import React from "react";
import type { Metadata } from "next";
import { ExternalLink } from "lucide-react";
import { Badge } from "@/components/ui/Badge";
import { Card } from "@/components/ui/Card";
import { PrintButton } from "@/features/pendamping/PrintButton";

export const metadata: Metadata = {
  title: "Untuk Orang Tua & Guru",
  description:
    "Ringkasan materi ajar, tips mendampingi anak SD kelas 3–6 mengenal kendaraan prioritas, rencana pembelajaran 35 menit, dan tautan sumber resmi pemerintah.",
};

const OFFICIAL_LINKS = [
  {
    name: "JDIH BPK RI — UU No. 22 Tahun 2009",
    desc: "Naskah resmi Undang-Undang tentang Lalu Lintas dan Angkutan Jalan.",
    url: "https://peraturan.bpk.go.id/Details/38654/uu-no-22-tahun-2009",
  },
  {
    name: "Peraturan.go.id (Kemenkumham RI)",
    desc: "Salinan dokumen negara UU No. 22 Tahun 2009.",
    url: "https://peraturan.go.id/id/uu-no-22-tahun-2009",
  },
  {
    name: "YouTube Resmi Dikmas Korlantas Polri",
    desc: "Kampanye edukasi keselamatan berlalu lintas untuk masyarakat.",
    url: "https://www.youtube.com/@roadsafetyculture",
  },
  {
    name: "YouTube Resmi Ditjen Perhubungan Darat",
    desc: "Materi sosialisasi resmi Kementerian Perhubungan RI bidang darat.",
    url: "https://www.youtube.com/@ditjenperhubungandarat",
  },
  {
    name: "YouTube Resmi Kementerian Perhubungan RI",
    desc: "Program edukasi Hub Edu Play dan informasi transportasi nasional.",
    url: "https://www.youtube.com/@Kemenhub151",
  },
];

export default function PendampingPage() {
  return (
    <div className="space-y-6">
      {/* Hero tipis bergaya dewasa yang bersih */}
      <Card className="p-6 md:p-8 flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="space-y-2 max-w-2xl">
          <div className="flex flex-wrap gap-2">
            <Badge variant="neutral">⏱️ Durasi saran: 35 menit</Badge>
            <Badge variant="neutral">🎯 SD Kelas 3–6 (8–12 tahun)</Badge>
          </div>
          <h1
            tabIndex={-1}
            className="font-display text-3xl md:text-4xl font-bold text-ink-900 focus:outline-none"
          >
            Untuk Orang Tua &amp; Guru
          </h1>
          <p className="text-ink-700 font-medium text-[1.0625rem] leading-relaxed">
            Ringkasan materi ajar, tips mendampingi anak secara praktis, serta tautan rujukan hukum resmi Indonesia.
          </p>
        </div>
        <PrintButton />
      </Card>

      {/* Navigasi Anchor Mobile Horizontal */}
      <nav aria-label="Navigasi isi panduan" className="lg:hidden flex gap-2 overflow-x-auto pb-1 no-print">
        <a href="#tujuan" className="shrink-0 rounded-full bg-surface border-2 border-line px-4 py-2 text-sm font-bold text-navy">
          Tujuan
        </a>
        <a href="#tips" className="shrink-0 rounded-full bg-surface border-2 border-line px-4 py-2 text-sm font-bold text-navy">
          Tips
        </a>
        <a href="#kelas" className="shrink-0 rounded-full bg-surface border-2 border-line px-4 py-2 text-sm font-bold text-navy">
          Di Kelas
        </a>
        <a href="#sumber" className="shrink-0 rounded-full bg-surface border-2 border-line px-4 py-2 text-sm font-bold text-navy">
          Sumber Resmi
        </a>
      </nav>

      <div className="grid gap-8 lg:grid-cols-[14rem_1fr] items-start">
        {/* Sidebar TOC Desktop */}
        <aside className="hidden lg:block sticky top-24 no-print">
          <nav aria-label="Daftar isi panduan" className="rounded-2xl bg-surface border-2 border-line p-4 space-y-1">
            <p className="font-display font-bold text-sm text-ink-700 uppercase tracking-wide px-2 pb-1">
              Daftar Isi
            </p>
            {[
              { href: "#tujuan", label: "Tujuan Pembelajaran" },
              { href: "#tips", label: "Tips Mendampingi" },
              { href: "#kelas", label: "Rencana di Kelas" },
              { href: "#sumber", label: "Tautan Sumber Resmi" },
            ].map((item) => (
              <a
                key={item.href}
                href={item.href}
                className="block rounded-xl px-3 py-2 text-sm font-bold text-ink-900 hover:bg-sky-soft hover:text-navy"
              >
                {item.label}
              </a>
            ))}
          </nav>
        </aside>

        <div className="space-y-6">
          {/* Tujuan */}
          <section id="tujuan">
            <Card className="p-6 space-y-4">
              <h2 className="font-display text-2xl font-bold text-navy">🎯 Tujuan Pembelajaran</h2>
              <ol className="space-y-3 list-none p-0 m-0">
                {[
                  "Anak mampu mengenali 4 kendaraan prioritas yang paling sering dijumpai: pemadam kebakaran, ambulans, mobil polisi pengawal/penolong, dan iring-iringan jenazah.",
                  "Anak memahami makna lampu rotator merah dan biru serta bunyi sirene sesuai Pasal 59 dan Pasal 135 UU No. 22 Tahun 2009.",
                  "Anak terbiasa bersikap empati, tenang, dan mendukung pengemudi atau dirinya sebagai pejalan kaki untuk memberi jalan dengan aman.",
                ].map((text, idx) => (
                  <li key={idx} className="flex items-start gap-3">
                    <span className="size-8 shrink-0 rounded-full bg-navy text-white font-display font-bold text-sm grid place-items-center mt-0.5">
                      {idx + 1}
                    </span>
                    <p className="text-[1.0625rem] text-ink-900 leading-relaxed">{text}</p>
                  </li>
                ))}
              </ol>
            </Card>
          </section>

          {/* Tips */}
          <section id="tips" className="space-y-4">
            <h2 className="font-display text-2xl font-bold text-navy">💬 Tips Mendampingi Anak</h2>
            <div className="grid gap-4 md:grid-cols-3">
              <Card className="p-5 space-y-2">
                <h3 className="font-display font-bold text-lg text-ink-900">Saat di Jalan Nyata</h3>
                <p className="text-sm font-medium text-ink-700 leading-relaxed">
                  Ketika mendengar sirene bersama anak, ajak anak menebak jenis kendaraannya dan memperhatikan cara kendaraan menepi perlahan ke sisi kiri jalan.
                </p>
              </Card>
              <Card className="p-5 space-y-2">
                <h3 className="font-display font-bold text-lg text-ink-900">3 Peran di Game 3D</h3>
                <p className="text-sm font-medium text-ink-700 leading-relaxed">
                  Minta anak mencoba peran <em>Pengemudi Mobil</em>, <em>Pengendara Motor</em>, dan <em>Pejalan Kaki</em> di zebra cross untuk memahami keselamatan dari berbagai posisi.
                </p>
              </Card>
              <Card className="p-5 space-y-2">
                <h3 className="font-display font-bold text-lg text-ink-900">Diskusi Setelah Video</h3>
                <blockquote className="border-l-4 border-sun pl-3 italic text-sm font-semibold text-ink-900">
                  &ldquo;Menurutmu, apa yang dirasakan pasien di dalam ambulans jika jalan macet dan tidak ada yang memberi jalan?&rdquo;
                </blockquote>
              </Card>
            </div>
          </section>

          {/* Timeline Rencana di Kelas */}
          <section id="kelas">
            <Card className="p-6 space-y-4">
              <h2 className="font-display text-2xl font-bold text-navy">
                🏫 Rencana Penggunaan di Kelas (35 Menit)
              </h2>
              <ol className="space-y-4 border-l-4 border-dashed border-line pl-5 ml-4">
                {[
                  {
                    min: "10'",
                    title: "Pembukaan & Kenali 3D",
                    desc: "Tampilkan menu Kenali 3D di proyektor, putar model kendaraan, dan klik titik interaktif 1–3 bersama siswa.",
                  },
                  {
                    min: "10'",
                    title: "Tebak Suara & Nonton Video",
                    desc: "Mainkan Tebak Suara berkelompok menggunakan speaker kelas, lalu tonton 1 video resmi Korlantas/Kemenhub.",
                  },
                  {
                    min: "15'",
                    title: "Praktik Game 3D & Kuis Akhir",
                    desc: "Siswa mencoba Game 3D (Level 1–3) dan menutup pelajaran dengan mengerjakan 10 soal Kuis Akhir.",
                  },
                ].map((step) => (
                  <li key={step.min} className="relative pl-3">
                    <span className="absolute -left-[2.6rem] top-0 size-10 rounded-full bg-navy text-white font-display font-bold text-sm grid place-items-center">
                      {step.min}
                    </span>
                    <h3 className="font-display font-bold text-lg text-ink-900">{step.title}</h3>
                    <p className="text-ink-700 font-medium text-sm sm:text-base">{step.desc}</p>
                  </li>
                ))}
              </ol>
            </Card>
          </section>

          {/* Tautan Sumber Resmi */}
          <section id="sumber">
            <Card className="p-6 space-y-3">
              <h2 className="font-display text-2xl font-bold text-navy">
                🔗 Tautan Sumber Resmi Pemerintah
              </h2>
              <ul className="divide-y divide-line official-links">
                {OFFICIAL_LINKS.map((link) => (
                  <li key={link.url}>
                    <a
                      href={link.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="flex items-center justify-between gap-3 min-h-14 py-3 px-3 rounded-xl hover:bg-sky-soft transition-colors"
                    >
                      <div className="min-w-0">
                        <span className="block font-bold text-ink-900">{link.name}</span>
                        <span className="block text-sm text-ink-700">{link.desc}</span>
                      </div>
                      <ExternalLink className="size-5 text-link shrink-0" aria-hidden="true" />
                      <span className="sr-only">(membuka tab baru)</span>
                    </a>
                  </li>
                ))}
              </ul>
            </Card>
          </section>
        </div>
      </div>
    </div>
  );
}
