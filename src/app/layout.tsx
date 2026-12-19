import type { Metadata, Viewport } from "next";
import { fredoka, nunito } from "./fonts";
import "./globals.css";
import { AppProviders } from "@/context/AppProviders";
import { SkipLink } from "@/components/layout/SkipLink";
import { SiteHeader } from "@/components/layout/SiteHeader";
import { BottomTabBar } from "@/components/layout/BottomTabBar";
import { SiteFooter } from "@/components/layout/SiteFooter";

const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || "https://minggiradasirene.vercel.app";

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: {
    default: "Minggir, Ada Sirene! — Game Edukasi Kendaraan Prioritas untuk Anak SD",
    template: "%s | Minggir, Ada Sirene!",
  },
  description:
    "Website game edukasi interaktif berbasis 3D, audio spasial, video resmi, dan kuis untuk membantu anak SD (8-12 tahun) mengenal kendaraan prioritas dan etika berlalu lintas di Indonesia.",
  keywords: [
    "Minggir Ada Sirene",
    "game edukasi anak SD",
    "kendaraan prioritas",
    "UU 22 Tahun 2009 Pasal 134",
    "ambulans",
    "pemadam kebakaran",
    "etika berlalu lintas",
    "sistem multimedia",
  ],
  authors: [{ name: "Tim Pengembang Minggir, Ada Sirene!" }],
  icons: { icon: "/assets/img/favicon.svg" },
  manifest: "/site.webmanifest",
  openGraph: {
    type: "website",
    locale: "id_ID",
    siteName: "Minggir, Ada Sirene!",
    title: "Minggir, Ada Sirene! — Game Edukasi Kendaraan Prioritas Anak SD",
    description:
      "Kenali ambulans, pemadam kebakaran, polisi, dan iring-iringan jenazah lewat model 3D interaktif, tebak suara sirene, video resmi, game 3D lajur kiri, dan kuis!",
    images: [{ url: "/assets/img/og-cover.png", width: 1200, height: 630 }],
  },
  twitter: {
    card: "summary_large_image",
    title: "Minggir, Ada Sirene! — Game Edukasi Kendaraan Prioritas",
    description:
      "Belajar memberi jalan kepada kendaraan prioritas lewat 3D, Audio Spasial, Video, dan Kuis ramah anak SD.",
    images: ["/assets/img/og-cover.png"],
  },
  robots: { index: true, follow: true },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  themeColor: "#0F2E5C",
  viewportFit: "cover",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="id" className={`${fredoka.variable} ${nunito.variable}`}>
      <body className="flex flex-col min-h-dvh bg-cream text-ink-900 font-sans">
        <AppProviders>
          <SkipLink />
          <SiteHeader />
          <main
            id="konten-utama"
            tabIndex={-1}
            className="flex-1 w-full max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-6 md:py-10 pb-[calc(5.75rem+env(safe-area-inset-bottom))] lg:pb-12 focus:outline-none"
          >
            {children}
          </main>
          <BottomTabBar />
          <SiteFooter />
        </AppProviders>
      </body>
    </html>
  );
}
