/**
 * Pusat Data Edukasi, Kendaraan 3D, Peran Game, Kuis, Video Resmi, dan Daftar Lisensi Aset
 * Aplikasi: "Minggir, Ada Sirene!" (Next.js App Router + TypeScript)
 *
 * Seluruh rujukan hukum diverifikasi dari teks resmi:
 * UU No. 22 Tahun 2009 tentang Lalu Lintas dan Angkutan Jalan
 * (Pasal 59, Pasal 108, Pasal 134, dan Pasal 135)
 * Sumber: https://peraturan.bpk.go.id/Details/38654/uu-no-22-tahun-2009
 */

export type VehicleId = "damkar" | "ambulans" | "polisi" | "jenazah";
export type RoleId = "mobil" | "motor" | "pejalan";
export type ThemeId = VehicleId | RoleId;

export interface HotspotData {
  id: string;
  number: number;
  label: string;
  position: [number, number, number];
  title: string;
  text: string;
}

export interface VehicleData {
  id: VehicleId;
  orderNumber: number;
  name: string;
  shortName: string;
  emoji: string;
  icon: string;
  modelUrl: string;
  sirenKey: VehicleId;
  rotatorColor: string;
  rotatorMode: "red" | "blue";
  labelFront: string;
  labelSide: string;
  soundShort: string;
  tagline: string;
  description: string;
  lightInfo: string;
  soundInfo: string;
  visualClue: string;
  patternType: "wail" | "hilo" | "yelp" | "slow";
  actionInfo: string;
  hotspots: HotspotData[];
}

export interface PriorityOrderItem {
  rank: number;
  featured: boolean;
  theme?: ThemeId;
  emoji: string;
  title: string;
  desc: string;
  badge?: string;
}

export interface GlossaryTerm {
  emoji: string;
  term: string;
  desc: string;
}

export interface OfficialVideo {
  id: string;
  theme: ThemeId;
  emoji: string;
  title: string;
  channel: string;
  channelUrl: string;
  watchUrl: string;
  summary: string;
  takeaway: string;
}

export interface QuizQuestion {
  question: string;
  options: [string, string, string, string];
  correct: 0 | 1 | 2 | 3;
  explanation: string;
}

export interface AssetCredit {
  category: string;
  title: string;
  creator: string;
  source: string;
  license: string;
  licenseTag: "CC0" | "MIT" | "OFL" | "ISC" | "W3C" | "YouTube";
  notes: string;
}

export interface LegalReference {
  ref: string;
  topic: string;
  source: string;
}

export const VEHICLE_ORDER: VehicleId[] = ["damkar", "ambulans", "polisi", "jenazah"];

export const VEHICLES: Record<VehicleId, VehicleData> = {
  damkar: {
    id: "damkar",
    orderNumber: 1,
    name: "Mobil Pemadam Kebakaran",
    shortName: "Pemadam Kebakaran",
    emoji: "🚒",
    icon: "/assets/img/icon-damkar.svg",
    modelUrl: "/assets/models/damkar.glb",
    sirenKey: "damkar",
    rotatorColor: "#FF2A2A",
    rotatorMode: "red",
    labelFront: "PEMADAM",
    labelSide: "PEMADAM KEBAKARAN",
    soundShort: "Wuuu-iiii-uuuu! TOOT-TOOT!",
    tagline: "Urutan Pertama! Sigap memadamkan api dan menyelamatkan nyawa.",
    description:
      "Mobil pemadam kebakaran membawa air, selang, dan tangga untuk memadamkan kebakaran serta menolong warga dalam bahaya. Karena api bisa cepat membesar, mobil pemadam mendapat urutan paling pertama untuk didahulukan di jalan!",
    lightInfo: "Merah dan sirene (Pasal 59 ayat 5 huruf b UU No. 22 Tahun 2009)",
    soundInfo: "Sirene naik-turun panjang (Wail) dengan klakson udara berat dan tegas.",
    visualClue:
      'Pola bunyi: naik perlahan lalu turun panjang (Wuuu-iiii-uuuu...) diselingi klakson rendah "TOOT-TOOT!".',
    patternType: "wail",
    actionInfo:
      "Tetap tenang, pelankan laju, dan segera menepi ke kiri agar truk besar ini punya ruang luas.",
    hotspots: [
      {
        id: "rotator",
        number: 1,
        label: "Lampu Rotator Merah",
        position: [0, 2.58, 1.98],
        title: "Lampu Rotator Warna Merah",
        text: "Menurut Pasal 59 UU No. 22 Tahun 2009, lampu isyarat warna merah dan sirene adalah tanda kendaraan yang mendapat hak utama, termasuk mobil pemadam kebakaran yang sedang bertugas.",
      },
      {
        id: "sirene",
        number: 2,
        label: "Terompet Sirene",
        position: [0, 2.48, 2.28],
        title: "Sirene & Klakson Udara",
        text: "Suara sirene naik-turun yang kuat membantu pengguna jalan dari jauh tahu bahwa mobil pemadam sedang melaju menuju lokasi kebakaran.",
      },
      {
        id: "identitas",
        number: 3,
        label: "Tangga, Selang & Identitas",
        position: [1.08, 1.55, -0.35],
        title: "Warna Merah Cerah, Tangga & Selang",
        text: "Warna merah mencolok, garis kuning pemantul cahaya, tangga di atap, dan kompartemen selang di samping membuat mobil pemadam langsung dikenali bahkan dari kejauhan.",
      },
    ],
  },

  ambulans: {
    id: "ambulans",
    orderNumber: 2,
    name: "Ambulans",
    shortName: "Ambulans",
    emoji: "🚑",
    icon: "/assets/img/icon-ambulans.svg",
    modelUrl: "/assets/models/ambulans.glb",
    sirenKey: "ambulans",
    rotatorColor: "#FF2A2A",
    rotatorMode: "red",
    labelFront: "SNALUBMA",
    labelSide: "AMBULANS",
    soundShort: "Nii-Noo-Nii-Noo!",
    tagline: "Urutan Kedua! Membawa orang sakit agar segera mendapat pertolongan dokter.",
    description:
      "Ambulans membawa pasien yang sedang sakit atau terluka menuju rumah sakit. Setiap detik sangat berharga bagi pasien di dalamnya. Dengan memberi jalan kepada ambulans, kamu ikut membantu menyelamatkan nyawa!",
    lightInfo: "Merah dan sirene (Pasal 59 ayat 5 huruf b UU No. 22 Tahun 2009)",
    soundInfo: "Dua nada bergantian tinggi-rendah (Hi-Lo: Nii-Noo-Nii-Noo) yang jelas.",
    visualClue:
      'Pola bunyi: dua nada bergantian teratur "NII - NOO - NII - NOO" (tinggi lalu rendah).',
    patternType: "hilo",
    actionInfo:
      "Beri ruang dengan menepi ke kiri secara perlahan, jangan menghalangi atau membuntuti ambulans.",
    hotspots: [
      {
        id: "rotator",
        number: 1,
        label: "Lampu Rotator Merah",
        position: [0, 2.34, 1.28],
        title: "Lampu Rotator Warna Merah",
        text: "Lampu merah menyala berkedip di atap menandakan ambulans sedang dalam tugas darurat mengangkut orang sakit dan perlu segera didahulukan.",
      },
      {
        id: "sirene",
        number: 2,
        label: "Speaker Sirene",
        position: [0, 2.25, 1.55],
        title: "Speaker Sirene Dua Nada",
        text: "Sirene ambulans sering berbunyi dua nada (Nii-Noo) agar mudah dibedakan dari suara klakson biasa di tengah keramaian jalan.",
      },
      {
        id: "identitas",
        number: 3,
        label: "Tulisan Terbalik & Palang Medis",
        position: [0, 1.24, 2.48],
        title: 'Kenapa Tulisan di Depan Terbalik ("SNALUBMA")?',
        text: 'Tulisan AMBULANS di kap depan sengaja dicetak terbalik! Saat pengemudi di depannya melihat lewat kaca spion, tulisan itu memantul menjadi terbaca jelas "AMBULANS". Pintar sekali, ya!',
      },
    ],
  },

  polisi: {
    id: "polisi",
    orderNumber: 3,
    name: "Mobil Polisi Patroli & Pengawal",
    shortName: "Mobil Polisi",
    emoji: "🚓",
    icon: "/assets/img/icon-polisi.svg",
    modelUrl: "/assets/models/polisi.glb",
    sirenKey: "polisi",
    rotatorColor: "#1D6FD8",
    rotatorMode: "blue",
    labelFront: "PATROLI",
    labelSide: "POLISI PATROLI",
    soundShort: "Wiu-wiu-wiu-wiu!",
    tagline:
      "Menolong kecelakaan lalu lintas, mengamankan jalan, dan mengawal kendaraan prioritas!",
    description:
      "Petugas kepolisian membantu memberikan pertolongan pada kecelakaan lalu lintas, mengatur jalan saat darurat, serta mengawal kendaraan yang memiliki hak utama (Pasal 135 UU No. 22 Tahun 2009).",
    lightInfo: "Biru dan sirene (Pasal 59 ayat 5 huruf a UU No. 22 Tahun 2009)",
    soundInfo: "Sirene cepat dan ritmis (Yelp: Wiu-wiu-wiu cepat) untuk menarik perhatian segera.",
    visualClue:
      'Pola bunyi: cepat dan berulang rapat "WIU-WIU-WIU-WIU!" untuk menandakan pengawalan atau pertolongan darurat.',
    patternType: "yelp",
    actionInfo:
      "Ikuti arahan petugas kepolisian, pelankan kendaraan, dan beri jalur aman sesuai petunjuk.",
    hotspots: [
      {
        id: "rotator",
        number: 1,
        label: "Lampu Rotator Biru",
        position: [0, 2.08, -0.02],
        title: "Lampu Rotator Warna Biru (Khusus Polisi!)",
        text: "Sesuai Pasal 59 ayat (5) UU No. 22 Tahun 2009, lampu isyarat warna BIRU dengan sirene digunakan khusus untuk kendaraan bermotor petugas Kepolisian Negara Republik Indonesia.",
      },
      {
        id: "sirene",
        number: 2,
        label: "Sirene & Pengeras Suara",
        position: [0, 2.0, 0.25],
        title: "Sirene Cepat & Pengeras Suara",
        text: "Selain bunyi sirene, petugas juga memakai pengeras suara untuk memberi tahu pengendara agar menepi dengan tertib dan aman.",
      },
      {
        id: "identitas",
        number: 3,
        label: "Garis Patroli & Identitas",
        position: [0.98, 0.88, 0.2],
        title: "Tanda Identitas Patroli",
        text: "Warna bodi cerah dengan garis biru yang tegas memudahkan semua pengguna jalan mengenali petugas yang sedang bertugas membantu dan mengamankan lalu lintas.",
      },
    ],
  },

  jenazah: {
    id: "jenazah",
    orderNumber: 4,
    name: "Iring-iringan Pengantar Jenazah",
    shortName: "Iring-iringan Jenazah",
    emoji: "🚐",
    icon: "/assets/img/icon-jenazah.svg",
    modelUrl: "/assets/models/jenazah.glb",
    sirenKey: "jenazah",
    rotatorColor: "#FF2A2A",
    rotatorMode: "red",
    labelFront: "JENAZAH",
    labelSide: "MOBIL JENAZAH",
    soundShort: "Nada pelan & tenang...",
    tagline:
      "Menghormati keluarga yang berduka dengan memberi jalan yang tenang dan tertib.",
    description:
      "Iring-iringan pengantar jenazah adalah rombongan yang mengantar orang yang telah wafat menuju tempat pemakaman. Di dalam UU No. 22 Tahun 2009 Pasal 134, iring-iringan pengantar jenazah juga termasuk pengguna jalan yang mendapat hak utama.",
    lightInfo: "Merah dan sirene (Pasal 59 ayat 5 huruf b UU No. 22 Tahun 2009)",
    soundInfo: "Sirene pelan dan tenang (Slow Wail lembut) sebagai tanda pengingat yang sopan.",
    visualClue:
      "Pola bunyi: gelombang nada pelan, lembut, dan tenang sebagai tanda hormat rombongan duka.",
    patternType: "slow",
    actionInfo:
      "Pelankan kendaraan, beri ruang agar rombongan tetap rapi bersama, dan bersikap sopan tanpa membunyikan klakson keras.",
    hotspots: [
      {
        id: "rotator",
        number: 1,
        label: "Lampu Rotator Merah",
        position: [0, 2.22, 1.05],
        title: "Lampu Rotator Merah pada Mobil Jenazah",
        text: "Menurut Pasal 59 UU No. 22 Tahun 2009, kendaraan pengantar jenazah menggunakan lampu isyarat warna merah dan sirene sebagai tanda prioritas di jalan.",
      },
      {
        id: "sirene",
        number: 2,
        label: "Sirene Pengingat Lembut",
        position: [0, 2.15, 1.32],
        title: "Suara Sirene yang Tenang",
        text: "Sirene dibunyikan untuk memberi tahu pengguna jalan lain agar memperlambat laju dan tidak memotong barisan iring-iringan.",
      },
      {
        id: "identitas",
        number: 3,
        label: "Bendera Kuning & Identitas",
        position: [0.88, 1.66, 2.15],
        title: "Bendera Kuning Khas Indonesia",
        text: "Di Indonesia, mobil pengantar jenazah sering membawa bendera kuning kecil di bagian depan sebagai tanda duka cita agar orang sekitar segera menghormati dan memberi jalan.",
      },
    ],
  },
};

/**
 * Urutan Hak Utama menurut Pasal 134 UU No. 22 Tahun 2009
 * Ditulis ulang dengan bahasa sederhana untuk anak SD (butir 1–6).
 * Catatan: Sesuai arahan proyek, fokus pada kendaraan darurat/publik utama
 * dan tidak membahas kategori konvoi "kepentingan tertentu".
 */
export const PRIORITY_ORDER_UU22: PriorityOrderItem[] = [
  {
    rank: 1,
    featured: true,
    theme: "damkar",
    emoji: "🚒",
    title: "Kendaraan Pemadam Kebakaran yang Sedang Bertugas",
    desc: "Paling pertama! Api harus segera dipadamkan sebelum meluas dan membahayakan orang banyak.",
    badge: "Utama",
  },
  {
    rank: 2,
    featured: true,
    theme: "ambulans",
    emoji: "🚑",
    title: "Ambulans yang Mengangkut Orang Sakit",
    desc: "Membawa pasien yang membutuhkan pertolongan dokter secepat mungkin di rumah sakit.",
    badge: "Utama",
  },
  {
    rank: 3,
    featured: true,
    theme: "polisi",
    emoji: "🚓",
    title: "Kendaraan Penolong Kecelakaan Lalu Lintas",
    desc: "Termasuk kendaraan polisi dan tim penyelamat (rescue) yang bergerak menolong korban kecelakaan.",
    badge: "Utama",
  },
  {
    rank: 4,
    featured: false,
    emoji: "🇮🇩",
    title: "Kendaraan Pimpinan Lembaga Negara RI",
    desc: "Kendaraan resmi pimpinan negara yang dikawal petugas kepolisian saat menjalankan tugas negara.",
    badge: "Dikawal polisi",
  },
  {
    rank: 5,
    featured: false,
    emoji: "🌍",
    title: "Kendaraan Pimpinan & Tamu Negara Asing",
    desc: "Pimpinan negara sahabat atau lembaga internasional yang berkunjung sebagai tamu negara.",
    badge: "Dikawal polisi",
  },
  {
    rank: 6,
    featured: true,
    theme: "jenazah",
    emoji: "🚐",
    title: "Iring-iringan Pengantar Jenazah",
    desc: "Rombongan yang mengantar jenazah ke pemakaman. Kita beri jalan dengan sopan dan tenang.",
    badge: "Utama",
  },
];

export const GLOSSARY_TERMS: GlossaryTerm[] = [
  {
    emoji: "🚨",
    term: "Lampu Rotator (Lampu Isyarat)",
    desc: "Lampu berputar atau berkedip di atap kendaraan. Warna BIRU untuk Polisi, warna MERAH untuk Pemadam Kebakaran, Ambulans, dan Jenazah.",
  },
  {
    emoji: "🔊",
    term: "Sirene",
    desc: "Alat penghasil suara khusus yang keras dan khas agar pengguna jalan tahu dari jauh bahwa ada kendaraan prioritas yang mendekat.",
  },
  {
    emoji: "🛣️",
    term: "Lajur Kiri (Pasal 108)",
    desc: "Di Indonesia, kendaraan berjalan di sisi KIRI jalan. Lajur kanan dipakai untuk mendahului. Saat mendengar sirene, menepilah dengan aman ke kiri!",
  },
  {
    emoji: "🚦",
    term: "APILL (Lampu Lalu Lintas)",
    desc: "Singkatan dari Alat Pemberi Isyarat Lalu Lintas (lampu merah, kuning, hijau). Saat darurat, kendaraan prioritas boleh melintas sesuai Pasal 135.",
  },
  {
    emoji: "⭐",
    term: "Hak Utama (Prioritas)",
    desc: "Hak untuk didahulukan lewat lebih dulu di jalan raya demi keselamatan nyawa dan tugas penting.",
  },
];

export const OFFICIAL_VIDEOS: OfficialVideo[] = [
  {
    id: "kd0P9YC1EPA",
    theme: "polisi",
    emoji: "🚓",
    title: "Kendaraan Prioritas di Jalan",
    channel: "Dikmas Korlantas Polri",
    channelUrl: "https://www.youtube.com/@roadsafetyculture",
    watchUrl: "https://www.youtube.com/watch?v=kd0P9YC1EPA",
    summary:
      "Penjelasan singkat dari Dikmas Korlantas Polri tentang kendaraan apa saja yang wajib didahulukan saat melintas di jalan raya.",
    takeaway:
      "Kenali kendaraan prioritas dan selalu biasakan tertib memberi ruang saat mereka melintas.",
  },
  {
    id: "DqI2k7-uGCM",
    theme: "damkar",
    emoji: "🚒",
    title: "Kendaraan Prioritas di Jalan Raya, Pemadam Kebakaran hingga Ambulans",
    channel: "Ditjen Perhubungan Darat (Kemenhub RI)",
    channelUrl: "https://www.youtube.com/@ditjenperhubungandarat",
    watchUrl: "https://www.youtube.com/watch?v=DqI2k7-uGCM",
    summary:
      "Video resmi Direktorat Jenderal Perhubungan Darat mengenai urutan kendaraan prioritas mulai dari pemadam kebakaran hingga ambulans.",
    takeaway:
      "Pemadam kebakaran dan ambulans berada di urutan teratas karena menyangkut penyelamatan nyawa.",
  },
  {
    id: "Fe63_dyu2Ng",
    theme: "ambulans",
    emoji: "🚦",
    title: "Hub Edu Play | Episode Keselamatan Berlalu Lintas",
    channel: "Kementerian Perhubungan RI",
    channelUrl: "https://www.youtube.com/@Kemenhub151",
    watchUrl: "https://www.youtube.com/watch?v=Fe63_dyu2Ng",
    summary:
      "Tayangan edukasi ramah anak dari Kementerian Perhubungan RI mengenai sikap aman, sopan, dan disiplin dalam berlalu lintas.",
    takeaway:
      "Keselamatan di jalan dimulai dari kebiasaan baik sejak kecil, baik sebagai penumpang maupun pejalan kaki.",
  },
];

export const FINAL_QUIZ_QUESTIONS: QuizQuestion[] = [
  {
    question:
      "Menurut UU No. 22 Tahun 2009 Pasal 134, kendaraan mana yang mendapat urutan PERTAMA (paling utama) untuk didahulukan di jalan?",
    options: [
      "Kendaraan pemadam kebakaran yang sedang bertugas",
      "Bus pariwisata yang sedang jalan-jalan",
      "Truk pengangkut buah-buahan",
      "Mobil pribadi yang terburu-buru",
    ],
    correct: 0,
    explanation:
      "Benar! Kendaraan pemadam kebakaran yang sedang bertugas menempati urutan pertama karena api bisa cepat membesar dan membahayakan banyak orang.",
  },
  {
    question:
      "Di urutan kedua setelah pemadam kebakaran, kendaraan apa yang wajib didahulukan menurut Pasal 134?",
    options: [
      "Mobil pengantar paket belanja",
      "Ambulans yang sedang mengangkut orang sakit",
      "Sepeda motor balap",
      "Mobil kebersihan jalan",
    ],
    correct: 1,
    explanation:
      "Tepat! Ambulans yang sedang mengangkut orang sakit berada di urutan kedua karena pasien membutuhkan pertolongan dokter secepat mungkin.",
  },
  {
    question:
      'Mengapa tulisan "AMBULANS" di kap depan mobil ambulans sering ditulis terbalik menjadi "SNALUBMA"?',
    options: [
      "Karena tukang catnya lupa cara menulis",
      "Agar terlihat seperti bahasa rahasia",
      'Agar terbaca jelas "AMBULANS" dari kaca spion mobil di depannya',
      "Supaya mobil bisa melaju lebih cepat",
    ],
    correct: 2,
    explanation:
      'Pintar! Kaca spion memantulkan bayangan secara terbalik. Karena itu tulisan "SNALUBMA" akan terbaca "AMBULANS" dengan sangat jelas oleh pengemudi di depannya.',
  },
  {
    question:
      "Menurut Pasal 59 UU No. 22 Tahun 2009, lampu rotator warna BIRU dan sirene digunakan khusus oleh kendaraan siapa?",
    options: [
      "Petugas Kepolisian Negara Republik Indonesia",
      "Mobil derek jalan tol",
      "Truk sampah kota",
      "Mobil pribadi di jalan raya",
    ],
    correct: 0,
    explanation:
      "Hebat! Pasal 59 ayat (5) menyebutkan lampu isyarat warna BIRU dan sirene digunakan khusus untuk kendaraan petugas Kepolisian.",
  },
  {
    question:
      "Lampu rotator warna MERAH dan sirene dipakai oleh kendaraan berikut ini, KECUALI...",
    options: [
      "Mobil pemadam kebakaran",
      "Ambulans",
      "Mobil pengantar jenazah",
      "Mobil pribadi yang ingin menyalip macet",
    ],
    correct: 3,
    explanation:
      "Benar! Lampu merah dan sirene hanya untuk kendaraan darurat/khusus seperti pemadam kebakaran, ambulans, penyelamat (rescue), dan jenazah—bukan mobil pribadi.",
  },
  {
    question:
      "Di Indonesia, jika kita sedang berada di kendaraan dan mendengar sirene ambulans dari belakang, ke arah mana pengemudi sebaiknya menepi dengan aman?",
    options: [
      "Berhenti mendadak tepat di tengah jalan",
      "Menepi perlahan ke sisi kiri jalan agar lajur kanan terbuka",
      "Mempercepat mobil supaya balapan dengan ambulans",
      "Mematikan lampu dan membunyikan klakson terus-menerus",
    ],
    correct: 1,
    explanation:
      "Bagus sekali! Di Indonesia kita menggunakan lajur kiri (Pasal 108). Menepi perlahan ke sisi kiri memberi ruang aman di kanan untuk kendaraan prioritas.",
  },
  {
    question:
      "Apa yang harus kamu lakukan sebagai PEJALAN KAKI saat hendak menyeberang di zebra cross, lalu mendengar sirene mobil pemadam kebakaran mendekat?",
    options: [
      "Berlari cepat menyeberang di depan mobil pemadam",
      "Berhenti dan menunggu dengan aman di trotoar sampai mobil pemadam lewat",
      "Berdiri di tengah jalan sambil melambaikan tangan",
      "Menutup mata dan langsung menyeberang",
    ],
    correct: 1,
    explanation:
      "Sangat aman! Kendaraan prioritas yang bertugas darurat melaju cepat dan sulit berhenti mendadak. Tunggu di trotoar sampai jalan benar-benar aman.",
  },
  {
    question:
      "Bagaimana sikap yang baik jika kita bertemu iring-iringan pengantar jenazah di jalan raya?",
    options: [
      "Memotong masuk ke tengah rombongan supaya cepat sampai",
      "Membunyikan klakson keras-keras ke rombongan",
      "Memelankan kendaraan, memberi jalan dengan tenang, dan menghormati rombongan",
      "Mengikuti dari belakang dengan kecepatan tinggi",
    ],
    correct: 2,
    explanation:
      "Mulia sekali! Iring-iringan pengantar jenazah termasuk pengguna jalan yang mendapat hak utama di Pasal 134. Kita wajib menghormati keluarga yang sedang berduka.",
  },
  {
    question:
      "Sesuai Pasal 135 UU No. 22 Tahun 2009, apa yang terjadi jika ambulans darurat dengan sirene & rotator menyala tiba di persimpangan berlampu merah?",
    options: [
      "Kendaraan lain memberi ruang aman karena lampu merah tidak menghentikan kendaraan prioritas yang bertugas darurat",
      "Ambulans tidak boleh menyalakan sirene di persimpangan",
      "Semua kendaraan lain harus ikut menerobos lampu merah di belakang ambulans",
      "Pejalan kaki boleh tetap menyeberang tanpa melihat",
    ],
    correct: 0,
    explanation:
      "Tepat! Pasal 135 ayat (3) menjelaskan APILL (lampu merah) dan rambu tidak berlaku bagi kendaraan prioritas yang bertugas. Namun kendaraan umum lain tidak boleh ikut menerobos di belakangnya!",
  },
  {
    question:
      "Jika kamu sedang duduk sebagai PENUMPANG bersama orang tua di mobil dan mendengar suara sirene dari jauh, hal baik apa yang bisa kamu lakukan?",
    options: [
      "Berteriak panik sehingga orang tua kaget",
      'Mengingatkan dengan sopan dan tenang: "Ayah/Ibu, ada suara sirene, yuk kita beri jalan!"',
      "Meminta orang tua mempercepat mobil supaya tidak disalip",
      "Membuka pintu mobil saat masih berjalan",
    ],
    correct: 1,
    explanation:
      "Keren banget! Anak SD bisa menjadi pengingat keselamatan yang hebat bagi keluarga dengan berbicara tenang dan sopan.",
  },
];

export const ASSETS_CREDITS: AssetCredit[] = [
  {
    category: "Framework Web",
    title: "Next.js (App Router) & React",
    creator: "Vercel Inc. & Meta Open Source",
    source: "https://nextjs.org/",
    license: "MIT License",
    licenseTag: "MIT",
    notes: "Arsitektur multipage statis/SSR, code-splitting 3D otomatis, dan siap hosting Vercel.",
  },
  {
    category: "Styling UI",
    title: "Tailwind CSS v4",
    creator: "Tailwind Labs",
    source: "https://tailwindcss.com/",
    license: "MIT License",
    licenseTag: "MIT",
    notes: "Design system token CSS-first ramah anak dengan kontras tinggi WCAG AA/AAA.",
  },
  {
    category: "Ikon UI",
    title: "Lucide Icons (lucide-react)",
    creator: "Lucide Contributors",
    source: "https://lucide.dev/",
    license: "ISC License",
    licenseTag: "ISC",
    notes: "Ikon vektor tipis untuk navigasi dan kontrol aksesibilitas.",
  },
  {
    category: "Library 3D",
    title: "Three.js (GLTFLoader & OrbitControls)",
    creator: "Three.js Authors",
    source: "https://threejs.org/",
    license: "MIT License",
    licenseTag: "MIT",
    notes: "Dimuat lazy hanya di /kenali dan /game agar halaman lain sangat ringan.",
  },
  {
    category: "Font (Tipografi)",
    title: "Fredoka & Nunito",
    creator: "Milena Brandao (Fredoka) & Vernon Adams dkk. (Nunito)",
    source: "https://fonts.google.com/specimen/Fredoka",
    license: "SIL Open Font License 1.1 (OFL-1.1)",
    licenseTag: "OFL",
    notes: "Dioptimalkan melalui next/font/google sehingga CLS = 0.",
  },
  {
    category: "Model 3D (.glb)",
    title:
      "ambulans.glb, damkar.glb, polisi.glb, jenazah.glb, mobil-pemain.glb, motor-pemain.glb, pejalan-kaki.glb",
    creator: 'Tim Pengembang "Minggir, Ada Sirene!"',
    source: "Berkas lokal /public/assets/models/*.glb (dibuat oleh /scripts/generate_models.py)",
    license: "CC0 1.0 Universal (Karya Asli)",
    licenseTag: "CC0",
    notes: "7 model low-poly (< 70 KB/file) termasuk motor berhelm & anak pejalan kaki, bebas logo instansi.",
  },
  {
    category: "Audio (.wav)",
    title: "4 Suara Sirene, Musik Latar Ceria, dan 5 Efek Suara Game (termasuk Klakson)",
    creator: 'Tim Pengembang "Minggir, Ada Sirene!"',
    source: "Berkas lokal /public/assets/audio/*.wav (dibuat oleh /scripts/generate_audio.py)",
    license: "CC0 1.0 Universal (Sintesis Digital Asli)",
    licenseTag: "CC0",
    notes: "Diputar melalui Web Audio API (termasuk PannerNode 3D spasial & AnalyserNode visualizer).",
  },
  {
    category: "Narasi Suara",
    title: "Narasi Teks ke Suara Bahasa Indonesia (id-ID)",
    creator: "Web Speech API (Standar W3C bawaan browser)",
    source: "https://developer.mozilla.org/en-US/docs/Web/API/Web_Speech_API",
    license: "Standar Web Terbuka (W3C)",
    licenseTag: "W3C",
    notes: "Berjalan lokal di browser tanpa mengirim data ke server pihak ketiga.",
  },
  {
    category: "Gambar & Ikon",
    title: "favicon.svg, og-cover.png, dan 4 ikon SVG kendaraan",
    creator: 'Tim Pengembang "Minggir, Ada Sirene!"',
    source: "Berkas lokal /public/assets/img/* (dibuat oleh /scripts/generate_images.py)",
    license: "CC0 1.0 Universal (Karya Asli)",
    licenseTag: "CC0",
    notes: "Ilustrasi vektor ringan (< 1 KB per ikon SVG) & Open Graph 1200×630.",
  },
  {
    category: "Video Resmi 1",
    title: "Kendaraan Prioritas di Jalan",
    creator: "Dikmas Korlantas Polri",
    source: "https://www.youtube.com/watch?v=kd0P9YC1EPA",
    license: "YouTube Standard License (Embed Resmi Diizinkan)",
    licenseTag: "YouTube",
    notes: "Disematkan via youtube-nocookie.com click-to-load tanpa mengunduh ulang.",
  },
  {
    category: "Video Resmi 2",
    title: "Kendaraan Prioritas di Jalan Raya, Pemadam Kebakaran hingga Ambulans",
    creator: "Ditjen Perhubungan Darat (Kementerian Perhubungan RI)",
    source: "https://www.youtube.com/watch?v=DqI2k7-uGCM",
    license: "YouTube Standard License (Embed Resmi Diizinkan)",
    licenseTag: "YouTube",
    notes: "Disematkan via youtube-nocookie.com click-to-load tanpa mengunduh ulang.",
  },
  {
    category: "Video Resmi 3",
    title: "Hub Edu Play | Episode Keselamatan Berlalu Lintas",
    creator: "Kementerian Perhubungan RI",
    source: "https://www.youtube.com/watch?v=Fe63_dyu2Ng",
    license: "YouTube Standard License (Embed Resmi Diizinkan)",
    licenseTag: "YouTube",
    notes: "Disematkan via youtube-nocookie.com click-to-load tanpa mengunduh ulang.",
  },
];

export const LEGAL_REFERENCES: LegalReference[] = [
  {
    ref: "UU No. 22 Tahun 2009 tentang Lalu Lintas dan Angkutan Jalan — Pasal 134",
    topic:
      "Urutan pengguna jalan yang memperoleh hak utama untuk didahulukan (pemadam kebakaran, ambulans, penolong kecelakaan, pimpinan negara, tamu negara, iring-iringan pengantar jenazah).",
    source: "https://peraturan.bpk.go.id/Details/38654/uu-no-22-tahun-2009",
  },
  {
    ref: "UU No. 22 Tahun 2009 tentang Lalu Lintas dan Angkutan Jalan — Pasal 135",
    topic:
      "Ketentuan pengawalan polisi, penggunaan lampu isyarat merah/biru dan sirene, serta pengecualian APILL dan rambu bagi kendaraan berhak utama.",
    source: "https://peraturan.go.id/id/uu-no-22-tahun-2009",
  },
  {
    ref: "UU No. 22 Tahun 2009 tentang Lalu Lintas dan Angkutan Jalan — Pasal 59",
    topic:
      "Pengelompokan warna lampu isyarat dan sirene: biru + sirene untuk Kepolisian; merah + sirene untuk pemadam kebakaran, ambulans, rescue, dan jenazah.",
    source: "https://peraturan.bpk.go.id/Details/38654/uu-no-22-tahun-2009",
  },
  {
    ref: "UU No. 22 Tahun 2009 tentang Lalu Lintas dan Angkutan Jalan — Pasal 108",
    topic: "Kewajiban menggunakan jalur jalan sebelah kiri dalam berlalu lintas di Indonesia.",
    source: "https://peraturan.go.id/id/uu-no-22-tahun-2009",
  },
];
