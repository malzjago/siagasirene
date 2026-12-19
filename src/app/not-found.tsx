import Link from "next/link";
import { buttonClasses } from "@/components/ui/Button";

export default function NotFound() {
  return (
    <div className="max-w-lg mx-auto my-12 rounded-[var(--radius-card)] bg-surface border-2 border-line shadow-[var(--shadow-card)] p-8 text-center space-y-4">
      <div className="text-6xl" aria-hidden="true">
        🚧
      </div>
      <h1 className="font-display text-3xl font-bold text-ink-900">
        Ups, jalannya buntu!
      </h1>
      <p className="text-ink-700 font-medium">
        Halaman yang kamu cari tidak ada. Yuk kembali ke Beranda dan lanjutkan belajar tentang kendaraan prioritas!
      </p>
      <Link href="/" className={buttonClasses("primary", "lg", "mt-2")}>
        🏠 Kembali ke Beranda
      </Link>
    </div>
  );
}
