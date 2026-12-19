import React from "react";
import Link from "next/link";

export function SiteFooter() {
  return (
    <footer className="on-dark bg-navy text-white border-t-4 border-sun">
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8 py-7 pb-[calc(6rem+env(safe-area-inset-bottom))] lg:pb-8 flex flex-col md:flex-row items-center justify-between gap-4 text-center md:text-left">
        <div>
          <p className="font-display text-lg font-bold">🚨 Minggir, Ada Sirene!</p>
          <p className="text-sm text-white/80">
            Media edukasi Sistem Multimedia untuk anak SD Indonesia. Aman · Tanpa iklan · Tanpa data pribadi.
          </p>
        </div>
        <div className="flex flex-wrap items-center justify-center gap-4 text-sm font-bold">
          <Link href="/pendamping" className="text-[#FFD54F] hover:underline">
            Orang Tua &amp; Guru
          </Link>
          <Link href="/tentang" className="text-[#FFD54F] hover:underline">
            Tentang, Lisensi &amp; Privasi
          </Link>
        </div>
      </div>
    </footer>
  );
}
