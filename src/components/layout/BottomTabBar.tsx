"use client";

import React, { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Menu } from "lucide-react";
import { Sheet } from "@/components/ui/Sheet";

const MORE_ITEMS = [
  { href: "/kuis", emoji: "📝", label: "Kuis Akhir", desc: "10 soal seru + skor" },
  { href: "/video", emoji: "🎬", label: "Nonton Video", desc: "Embed resmi Kemenhub" },
  { href: "/pendamping", emoji: "👩‍🏫", label: "Orang Tua & Guru", desc: "Tips & rujukan belajar" },
  { href: "/tentang", emoji: "ℹ️", label: "Tentang & Sumber", desc: "Lisensi & privasi anak" },
];

export function BottomTabBar() {
  const pathname = usePathname();
  const [drawerOpen, setDrawerOpen] = useState(false);

  const isHome = pathname === "/";
  const isKenali = pathname?.startsWith("/kenali");
  const isGame = pathname?.startsWith("/game");
  const isTebak = pathname?.startsWith("/tebak-suara");
  const isMoreActive =
    pathname?.startsWith("/kuis") ||
    pathname?.startsWith("/video") ||
    pathname?.startsWith("/pendamping") ||
    pathname?.startsWith("/tentang");

  return (
    <>
      <nav
        aria-label="Navigasi Bawah Mobile"
        className="bottom-tab-bar lg:hidden fixed bottom-0 inset-x-0 z-40 bg-surface border-t-2 border-line pb-[env(safe-area-inset-bottom)] shadow-[0_-4px_20px_rgba(15,46,92,0.08)]"
      >
        <div className="grid grid-cols-5 h-[4.5rem] max-w-lg mx-auto">
          <Link
            href="/"
            aria-current={isHome ? "page" : undefined}
            className="flex flex-col items-center justify-center gap-0.5 min-h-12 text-xs font-bold"
          >
            <span
              className={`px-3.5 py-0.5 rounded-full text-xl leading-none ${
                isHome ? "bg-sky-soft" : ""
              }`}
              aria-hidden="true"
            >
              🏠
            </span>
            <span className={isHome ? "text-navy font-extrabold" : "text-ink-700"}>
              Beranda
            </span>
          </Link>

          <Link
            href="/kenali"
            aria-current={isKenali ? "page" : undefined}
            className="flex flex-col items-center justify-center gap-0.5 min-h-12 text-xs font-bold"
          >
            <span
              className={`px-3.5 py-0.5 rounded-full text-xl leading-none ${
                isKenali ? "bg-sky-soft" : ""
              }`}
              aria-hidden="true"
            >
              🚑
            </span>
            <span className={isKenali ? "text-navy font-extrabold" : "text-ink-700"}>
              Kenali
            </span>
          </Link>

          <Link
            href="/game"
            aria-current={isGame ? "page" : undefined}
            className="flex flex-col items-center justify-center gap-0.5 min-h-12 text-xs font-bold"
          >
            <span
              className={`size-14 -mt-6 rounded-full bg-sun border-4 border-surface grid place-items-center text-2xl shadow-[0_4px_0_var(--color-sun-edge)] ${
                isGame ? "ring-2 ring-navy" : ""
              }`}
              aria-hidden="true"
            >
              🎮
            </span>
            <span className="text-ink-900 font-extrabold -mt-0.5">Main</span>
          </Link>

          <Link
            href="/tebak-suara"
            aria-current={isTebak ? "page" : undefined}
            className="flex flex-col items-center justify-center gap-0.5 min-h-12 text-xs font-bold"
          >
            <span
              className={`px-3.5 py-0.5 rounded-full text-xl leading-none ${
                isTebak ? "bg-sky-soft" : ""
              }`}
              aria-hidden="true"
            >
              🔊
            </span>
            <span className={isTebak ? "text-navy font-extrabold" : "text-ink-700"}>
              Tebak
            </span>
          </Link>

          <button
            type="button"
            id="btn-more-mobile"
            onClick={() => setDrawerOpen(true)}
            aria-expanded={drawerOpen}
            className="flex flex-col items-center justify-center gap-0.5 min-h-12 text-xs font-bold cursor-pointer"
          >
            <span
              className={`px-3.5 py-1 rounded-full leading-none ${
                isMoreActive ? "bg-sky-soft text-navy" : "text-ink-700"
              }`}
            >
              <Menu className="size-5" aria-hidden="true" />
            </span>
            <span className={isMoreActive ? "text-navy font-extrabold" : "text-ink-700"}>
              Lainnya
            </span>
          </button>
        </div>
      </nav>

      {/* Drawer "Lainnya" (Grid 2x2 Kartu Besar) */}
      <Sheet
        open={drawerOpen}
        onClose={() => setDrawerOpen(false)}
        title="Menu Belajar Lainnya"
      >
        <div className="grid grid-cols-2 gap-3">
          {MORE_ITEMS.map((item) => {
            const active = pathname?.startsWith(item.href);
            return (
              <Link
                key={item.href}
                href={item.href}
                onClick={() => setDrawerOpen(false)}
                className={`rounded-2xl border-2 p-4 flex flex-col gap-1.5 min-h-28 shadow-[0_3px_0_var(--color-line)] ${
                  active
                    ? "bg-sky-soft border-navy"
                    : "bg-surface border-line hover:border-ink-400"
                }`}
              >
                <span className="text-3xl" aria-hidden="true">
                  {item.emoji}
                </span>
                <span className="font-display font-bold text-base text-ink-900 leading-tight">
                  {item.label}
                </span>
                <span className="text-xs font-semibold text-ink-700">{item.desc}</span>
              </Link>
            );
          })}
        </div>
      </Sheet>
    </>
  );
}
