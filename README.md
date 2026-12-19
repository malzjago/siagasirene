# 🚨 Minggir, Ada Sirene! (Next.js Edition)

**Judul Resmi:**  
*Pengembangan Game Edukasi Interaktif Pengenalan Kendaraan Prioritas dan Etika Berlalu Lintas bagi Anak Usia Sekolah Dasar Berbasis Web*

Website game edukasi interaktif untuk anak Sekolah Dasar kelas 3–6 (usia 8–12 tahun) serta orang tua dan guru pendamping. Kini telah direfactor penuh ke **Next.js (App Router + TypeScript + Tailwind CSS v4)** dengan *design system* modern-playful taktil yang dirancang oleh Claude Opus 5.5, optimasi performa *code-splitting* 3D, dan siap di-hosting langsung di **Vercel**.

---

## 1. Integrasi 4 Elemen Multimedia (Syarat Sistem Multimedia)

1. **TEKS:** Materi edukasi bahasa anak, urutan hak utama UU No. 22 Tahun 2009 (Pasal 59, 108, 134, 135 — 6 butir tanpa kategori konvoi kepentingan tertentu), kamus istilah, Kuis Akhir 10 soal + penjelasan, halaman `/pendamping` (rencana belajar 35 menit + cetak), dan `/tentang` (kebijakan privasi + daftar lisensi lengkap).
2. **AUDIO:** 4 pola sirene berbeda (`sirene-ambulans.wav`, `sirene-damkar.wav`, `sirene-polisi.wav`, `sirene-jenazah.wav`), **Audio Spasial 3D (`PannerNode` HRTF)** di Game 3D, **`AnalyserNode`** visualizer 24 batang real-time di Tebak Suara, musik latar ceria (`musik-latar.wav`), 5 efek suara termasuk klakson (`sfx-klakson.wav`), narasi Bahasa Indonesia (`Web Speech API`), serta kontrol global (Mute, Musik, Narasi, Volume, Kurangi Gerakan) yang persisten antar rute.
3. **VIDEO:** 3 video edukasi resmi berizin embed dari **Dikmas Korlantas Polri**, **Ditjen Perhubungan Darat**, dan **Kementerian Perhubungan RI** dengan facade lokal *click-to-load* (`youtube-nocookie.com` — nol request pihak ketiga sebelum pengguna menekan Putar).
4. **OBJEK 3D:** 7 model 3D low-poly `.glb` (17–70 KB/file) dimuat *lazy* dengan `next/dynamic({ ssr: false })` di `/kenali` (putar 360° & zoom, rotator merah/biru, 3 hotspot interaktif) dan `/game` (jalan raya lajur kiri Indonesia, 3 level, 3 peran mandiri: **Pengemudi Mobil**, **Pengendara Motor**, **Pejalan Kaki** di zebra cross, serta fisika anti-tembus *swept-segment* + klakson & efek mantul).

---

## 2. Arsitektur 8 Rute Next.js (App Router)

```text
/
├── public/
│   ├── site.webmanifest
│   └── assets/
│       ├── models/              # 7 model .glb low-poly (17–70 KB/file)
│       ├── audio/               # 10 file .wav (4 sirene, musik latar, 5 SFX termasuk klakson)
│       └── img/                 # favicon.svg, og-cover.png, 4 ikon SVG kendaraan
├── src/
│   ├── app/
│   │   ├── layout.tsx           # Root layout, SEO metadata, SkipLink, Header, BottomTabBar, Footer
│   │   ├── fonts.ts             # Fredoka & Nunito via next/font/google (CLS = 0)
│   │   ├── globals.css          # Token Tailwind v4, 7 tema data-theme, reduced-motion, print styles
│   │   ├── robots.ts            # robots.txt dinamis
│   │   ├── sitemap.ts           # sitemap.xml seluruh 8 rute
│   │   ├── not-found.tsx        # Halaman 404 ramah anak
│   │   ├── page.tsx             # / Beranda (Hero interaktif, progres lokal, 6 kartu, 4 pilar)
│   │   ├── kenali/page.tsx      # /kenali Kenali Kendaraan 3D + Pasal 134 + Kamus
│   │   ├── tebak-suara/page.tsx # /tebak-suara Tebak Suara + Visualizer + PatternStrip
│   │   ├── game/page.tsx        # /game Game Utama 3D (3 Level, 3 Peran Mandiri, Bounce + Klakson)
│   │   ├── video/page.tsx       # /video 3 Video Edukasi Resmi (youtube-nocookie facade)
│   │   ├── kuis/page.tsx        # /kuis Kuis Akhir 10 Soal + localStorage + Medali
│   │   ├── pendamping/page.tsx  # /pendamping Panduan Orang Tua & Guru + Cetak
│   │   └── tentang/page.tsx     # /tentang Privasi Anak, Tabel Lisensi & Rujukan Hukum
│   ├── components/
│   │   ├── layout/              # SkipLink, SiteHeader, BottomTabBar (+ MoreDrawer), SiteFooter
│   │   └── ui/                  # Button 3D, Card, Badge, StatChip, StarMeter, ProgressBar, FeedbackPanel, Sheet, StageSkeleton, ResponsiveTable, SectionHeader, ReadAloudButton
│   ├── context/AppProviders.tsx # AudioProvider, ProgressProvider, ToastProvider
│   ├── hooks/                   # usePrefersReducedMotion.ts
│   ├── lib/                     # data.ts, storage.ts, audio-engine.ts
│   └── features/                # home/, kenali/, tebak-suara/, game/, video/, kuis/, pendamping/, tentang/
├── scripts/
│   ├── generate_models.py       # Generator 7 model .glb ke public/assets/models/
│   ├── generate_audio.py        # Generator 10 audio .wav ke public/assets/audio/
│   ├── generate_images.py       # Generator SVG & OG PNG ke public/assets/img/
│   └── run_blackbox_tests.mjs   # Pengujian Black Box otomatis Chrome Headless CDP
├── next.config.ts               # Cache immutable aset, header keamanan, kompresi
├── postcss.config.mjs           # Tailwind CSS v4
├── tsconfig.json                # Strict TypeScript
├── vercel.json                  # Konfigurasi siap deploy Vercel
└── BUKA-WEBSITE.bat             # Pintasan menjalankan dev server di Windows
```

---

## 3. Cara Menjalankan di Laptop (Lokal)

1. Pastikan **Node.js** sudah terpasang (`node -v`).
2. Di dalam folder proyek, jalankan:
   ```bash
   npm install
   npm run dev
   ```
   *(Atau cukup klik ganda **`BUKA-WEBSITE.bat`** di Windows.)*
3. Buka browser di: **`http://localhost:3000`**

Untuk menguji build produksi:
```bash
npm run build
npm run start
```

---

## 4. Daftar Aset, Library, Sumber & Lisensi

Seluruh atribusi lengkap juga ditampilkan otomatis di halaman **`/tentang`** di dalam website.

| Kategori | Judul | Pembuat | Lisensi |
| --- | --- | --- | --- |
| Framework Web | Next.js 16 (App Router) & React 19 | Vercel Inc. & Meta Open Source | MIT License |
| Styling UI | Tailwind CSS v4 | Tailwind Labs | MIT License |
| Ikon UI | Lucide Icons (`lucide-react`) | Lucide Contributors | ISC License |
| Library 3D | Three.js (`GLTFLoader`, `OrbitControls`) | Three.js Authors | MIT License |
| Font | Fredoka & Nunito (`next/font/google`) | Milena Brandao; Vernon Adams dkk. | SIL Open Font License 1.1 |
| Model 3D | 7 model low-poly `.glb` (`ambulans`, `damkar`, `polisi`, `jenazah`, `mobil-pemain`, `motor-pemain`, `pejalan-kaki`) | Tim Pengembang "Minggir, Ada Sirene!" | CC0 1.0 Universal |
| Audio | 4 sirene, musik latar ceria, 5 SFX (termasuk `sfx-klakson.wav`) | Tim Pengembang "Minggir, Ada Sirene!" | CC0 1.0 Universal |
| Narasi | Narasi Suara Bahasa Indonesia (`id-ID`) | Web Speech API (W3C) | Standar Web Terbuka |
| Grafis | `favicon.svg`, `og-cover.png`, 4 ikon SVG kendaraan | Tim Pengembang "Minggir, Ada Sirene!" | CC0 1.0 Universal |
| Video 1 | *Kendaraan Prioritas di Jalan* | Dikmas Korlantas Polri | YouTube Standard License (Embed Resmi) |
| Video 2 | *Kendaraan Prioritas di Jalan Raya, Pemadam Kebakaran hingga Ambulans* | Ditjen Perhubungan Darat (Kemenhub RI) | YouTube Standard License (Embed Resmi) |
| Video 3 | *Hub Edu Play \| Episode Keselamatan Berlalu Lintas* | Kementerian Perhubungan RI | YouTube Standard License (Embed Resmi) |

### Rujukan Hukum Resmi
- UU No. 22 Tahun 2009 tentang Lalu Lintas dan Angkutan Jalan (Pasal 59, Pasal 108, Pasal 134, Pasal 135):
  - JDIH BPK RI: https://peraturan.bpk.go.id/Details/38654/uu-no-22-tahun-2009
  - Peraturan.go.id: https://peraturan.go.id/id/uu-no-22-tahun-2009

---

## 5. Panduan Deploy Gratis ke Vercel & Domain Custom

### Langkah 1 — Deploy ke Vercel
1. Buat repositori baru di **GitHub**, lalu unggah seluruh folder proyek ini (kecuali `node_modules` dan `.next` — sudah diabaikan otomatis oleh `.gitignore`).
2. Login ke [vercel.com](https://vercel.com/) dengan akun GitHub.
3. Klik **Add New → Project** → pilih repositori tersebut.
4. Vercel otomatis mendeteksi **Next.js** (berkat `vercel.json`).
5. *(Opsional)* Tambahkan Environment Variable `NEXT_PUBLIC_SITE_URL` dengan URL domain live kamu (untuk `sitemap.xml`, `robots.txt`, dan Open Graph).
6. Klik **Deploy** — dalam ~1 menit situs langsung live dengan HTTPS otomatis!

### Langkah 2 — Hubungkan Domain Custom
1. Di dashboard proyek Vercel → **Settings → Domains** → masukkan domain kamu (mis. `minggiradasirene.my.id` dan `www.minggiradasirene.my.id`).
2. Di panel **DNS Management** registrar domain (Niagahoster / Rumahweb / DomaiNesia / Cloudflare):
   - Record **`A`** | Host: **`@`** | Value: **`76.76.21.21`**
   - Record **`CNAME`** | Host: **`www`** | Value: **`cname.vercel-dns.com`**
3. Tunggu propagasi DNS (5 menit – 24 jam). Vercel menerbitkan sertifikat SSL **HTTPS (Let's Encrypt)** secara otomatis.
4. Perbarui `NEXT_PUBLIC_SITE_URL` di Vercel menjadi `https://domainkamu.com` lalu klik **Redeploy**.

---

## 6. Pengujian Black Box

Skrip uji otomatis: `node scripts/run_blackbox_tests.mjs` (dijalankan terhadap server produksi Next.js `http://127.0.0.1:3000`).
Mencakup 10 skenario (`BB-01` s.d. `BB-10`): Beranda, Audio Global, `/kenali` 3D, `/tebak-suara`, `/game` (Mobil, Motor efek mantul & klakson, Pejalan Kaki menyeberang zebra cross, Level 3 Persimpangan), `/video` facade `youtube-nocookie.com`, `/kuis` 10 soal + `localStorage`, `/pendamping` & `/tentang`, Responsif Mobile 375px + Bottom Tab Bar + MoreDrawer, serta integritas aset (0 console/hydration error & 0 HTTP 404 lokal).
