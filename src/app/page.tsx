import Link from "next/link";
import type { ThemeId } from "@/lib/data";
import { Badge } from "@/components/ui/Badge";
import { buttonClasses } from "@/components/ui/Button";
import { ReadAloudButton } from "@/components/ui/ReadAloudButton";
import { HeroStage } from "@/features/home/HeroStage";
import { ProgressSummary } from "@/features/home/ProgressSummary";

interface AdventureItem {
  href: string;
  theme: ThemeId;
  emoji: string;
  badge: string;
  title: string;
  desc: string;
  cta: string;
  featured?: boolean;
}

const ADVENTURES: AdventureItem[] = [
  {
    href: "/kenali",
    theme: "ambulans",
    emoji: "🚑",
    badge: "Objek 3D + Teks",
    title: "Kenali Kendaraan 3D",
    desc: "Putar & perbesar model 3D damkar, ambulans, polisi, dan mobil jenazah. Ketuk titik angkanya!",
    cta: "Jelajahi 3D →",
  },
  {
    href: "/tebak-suara",
    theme: "polisi",
    emoji: "🔊",
    badge: "Audio Interaktif",
    title: "Tebak Suara Sirene",
    desc: "Dengarkan pola bunyi sirene yang berbeda lalu tebak kendaraan prioritas mana yang lewat.",
    cta: "Main Tebak →",
  },
  {
    href: "/game",
    theme: "damkar",
    emoji: "🎮",
    badge: "3D + Audio Spasial",
    title: 'Game "Minggir, Ada Sirene!"',
    desc: "Coba 3 peran mandiri: Mobil, Motor, atau Pejalan Kaki! Dengar arah sirene dan beri jalan dengan aman.",
    cta: "Main Sekarang →",
    featured: true,
  },
  {
    href: "/video",
    theme: "mobil",
    emoji: "🎬",
    badge: "Video Resmi",
    title: "Nonton Video Etika Jalan",
    desc: "Tonton 3 video edukasi resmi dari Korlantas Polri dan Kementerian Perhubungan RI.",
    cta: "Tonton →",
  },
  {
    href: "/kuis",
    theme: "motor",
    emoji: "📝",
    badge: "Teks + Evaluasi",
    title: "Kuis Akhir (10 Soal)",
    desc: "Uji pemahamanmu lewat 10 pertanyaan seru dengan penjelasan dan simpan skor tertinggimu!",
    cta: "Ikuti Kuis →",
  },
  {
    href: "/pendamping",
    theme: "jenazah",
    emoji: "👩‍🏫",
    badge: "Panduan Pendamping",
    title: "Untuk Orang Tua & Guru",
    desc: "Ringkasan materi berdasarkan UU No. 22 Tahun 2009, tips mendampingi anak, dan tautan resmi.",
    cta: "Baca Panduan →",
  },
];

const PILLARS = [
  { emoji: "📖", title: "Teks", desc: "Materi ramah anak, kamus istilah, dan kuis 10 soal." },
  { emoji: "🎧", title: "Audio", desc: "Sirene spasial 3D, musik latar ringan, efek, dan narasi." },
  { emoji: "📺", title: "Video", desc: "3 video edukasi resmi berizin embed dari pemerintah." },
  { emoji: "🧊", title: "Objek 3D", desc: "Model low-poly putar-zoom + game jalan raya lajur kiri." },
];

export default function HomePage() {
  return (
    <div className="space-y-2">
      {/* Hero Modern-Playful Tactile */}
      <section
        aria-labelledby="judul-beranda"
        className="on-dark rounded-[var(--radius-card)] bg-navy text-white border-2 border-navy-edge shadow-[var(--shadow-lift)] p-6 sm:p-8 lg:p-11 grid lg:grid-cols-[1.12fr_0.88fr] gap-8 lg:gap-10 items-center"
      >
        <div className="space-y-5">
          <Badge variant="sun">🌟 Untuk Anak SD Kelas 3–6 • Gratis &amp; Tanpa Iklan</Badge>
          <h1
            id="judul-beranda"
            tabIndex={-1}
            className="font-display text-[2rem] md:text-5xl lg:text-[3.25rem] font-bold leading-[1.1] tracking-tight text-white focus:outline-none"
          >
            Dengar Sirene? Yuk, Kenali &amp; Beri Jalan!
          </h1>
          <p className="text-base md:text-lg font-medium text-white/85 max-w-[54ch] leading-relaxed">
            Saat ambulans, pemadam kebakaran, polisi pengawal, atau iring-iringan jenazah melintas, mereka sedang menjalankan tugas penting. Belajar cara memberi jalan dengan seru lewat 3D, suara, video resmi, dan game!
          </p>
          <div className="flex flex-col sm:flex-row flex-wrap gap-3 pt-1">
            <Link href="/game" className={buttonClasses("primary", "lg", "w-full sm:w-auto")}>
              🎮 Mulai Main Game
            </Link>
            <Link
              href="/kenali"
              className={buttonClasses("outlineDark", "lg", "w-full sm:w-auto")}
            >
              🚑 Kenali Kendaraan
            </Link>
            <ReadAloudButton
              text="Halo teman-teman! Selamat datang di Minggir, Ada Sirene! Saat ambulans, mobil pemadam kebakaran, mobil polisi, atau iring-iringan jenazah melintas, yuk kita kenali dan beri jalan dengan tenang dan aman."
              label="Bacakan"
              variant="outlineDark"
              size="lg"
              className="w-full sm:w-auto"
            />
          </div>
        </div>

        <HeroStage />
      </section>

      {/* Progres Lokal Anak */}
      <ProgressSummary />

      {/* 6 Kartu Petualangan */}
      <section aria-labelledby="judul-petualangan" className="py-4 md:py-6">
        <div className="text-center max-w-2xl mx-auto mb-6 md:mb-8">
          <h2
            id="judul-petualangan"
            className="font-display text-2xl md:text-3xl font-bold text-ink-900"
          >
            Pilih Petualangan Belajarmu!
          </h2>
          <p className="mt-1.5 text-ink-700 font-medium text-base md:text-lg">
            Menggabungkan <strong>Teks</strong>, <strong>Audio</strong>, <strong>Video Resmi</strong>, dan <strong>Objek 3D Interaktif</strong>.
          </p>
        </div>

        <div className="grid gap-4 md:gap-6 md:grid-cols-2 lg:grid-cols-3">
          {ADVENTURES.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              data-theme={item.theme}
              className={`group flex flex-col rounded-[var(--radius-card)] bg-surface border-2 border-line shadow-[var(--shadow-card)] overflow-hidden before:block before:h-2 before:w-full before:bg-[var(--t)] transition-[transform,box-shadow,border-color] duration-200 hover:-translate-y-1 hover:shadow-[var(--shadow-lift)] hover:border-ink-400 active:translate-y-0 motion-reduce:hover:translate-y-0 ${
                item.featured ? "md:col-span-2 lg:col-span-1 ring-2 ring-sun/80" : ""
              }`}
            >
              <div className="p-5 md:p-6 flex flex-col flex-1 gap-3">
                <div className="flex items-start justify-between gap-3">
                  <div
                    className="size-16 rounded-2xl bg-[var(--t-soft)] grid place-items-center text-4xl shrink-0"
                    aria-hidden="true"
                  >
                    {item.emoji}
                  </div>
                  <div className="flex flex-col items-end gap-1.5">
                    {item.featured && <Badge variant="sun">Paling Seru!</Badge>}
                    <Badge variant="theme" theme={item.theme}>
                      {item.badge}
                    </Badge>
                  </div>
                </div>

                <h3 className="font-display text-xl md:text-[1.35rem] font-semibold text-ink-900 leading-snug">
                  {item.title}
                </h3>
                <p className="text-ink-700 text-base leading-relaxed flex-1 line-clamp-3">
                  {item.desc}
                </p>
                <span className="font-display font-semibold text-[var(--t-ink)] text-base pt-1 inline-flex items-center gap-1 group-hover:translate-x-1 transition-transform motion-reduce:group-hover:translate-x-0">
                  {item.cta}
                </span>
              </div>
            </Link>
          ))}
        </div>
      </section>

      {/* Strip 4 Pilar Multimedia */}
      <section aria-labelledby="judul-pilar" className="pt-4 md:pt-8">
        <div className="rounded-[var(--radius-card)] bg-surface border-2 border-line shadow-[var(--shadow-card)] p-5 md:p-7">
          <h2
            id="judul-pilar"
            className="font-display text-xl md:text-2xl font-bold text-center text-ink-900 mb-5"
          >
            🧩 Belajar Lengkap dengan 4 Media Interaktif
          </h2>
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 md:gap-4">
            {PILLARS.map((p) => (
              <div key={p.title} className="rounded-2xl bg-sky-soft p-4 space-y-1.5">
                <span className="text-3xl block" aria-hidden="true">
                  {p.emoji}
                </span>
                <h3 className="font-display font-bold text-lg text-navy">{p.title}</h3>
                <p className="text-sm font-medium text-ink-700 leading-snug">{p.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA Penutup Kuis */}
      <section className="pt-6 md:pt-8">
        <div
          data-theme="motor"
          className="rounded-[var(--radius-card)] bg-[var(--t-soft)] border-2 border-[var(--t)]/25 p-6 md:p-8 flex flex-col sm:flex-row items-center justify-between gap-4 text-center sm:text-left"
        >
          <div>
            <h2 className="font-display text-xl md:text-2xl font-bold text-[var(--t-ink)]">
              Sudah siap jadi Pelopor Keselamatan?
            </h2>
            <p className="text-ink-900 font-medium mt-1">
              Coba 10 soal Kuis Akhir untuk menguji semua yang sudah kamu pelajari!
            </p>
          </div>
          <Link href="/kuis" className={buttonClasses("theme", "lg", "shrink-0 w-full sm:w-auto")}>
            📝 Ikuti Kuis Akhir
          </Link>
        </div>
      </section>
    </div>
  );
}
