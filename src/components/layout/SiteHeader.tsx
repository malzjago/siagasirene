"use client";

import React, { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Volume2, VolumeX, Music, MessageSquare, Sparkles } from "lucide-react";
import { useAppAudio } from "@/context/AppProviders";
import { Sheet } from "@/components/ui/Sheet";
import { Button } from "@/components/ui/Button";

const DESKTOP_LINKS = [
  { href: "/", label: "Beranda", emoji: "🏠" },
  { href: "/kenali", label: "Kenali 3D", emoji: "🚑" },
  { href: "/tebak-suara", label: "Tebak Suara", emoji: "🔊" },
  { href: "/game", label: "Main Game", emoji: "🎮", highlight: true },
  { href: "/video", label: "Video", emoji: "🎬" },
  { href: "/kuis", label: "Kuis", emoji: "📝" },
];

export function SiteHeader() {
  const pathname = usePathname();
  const {
    muted,
    bgmEnabled,
    narrationEnabled,
    volume,
    reduceMotion,
    toggleMute,
    toggleBgm,
    toggleNarration,
    setVolume,
    toggleReduceMotion,
  } = useAppAudio();

  const [audioSheetOpen, setAudioSheetOpen] = useState(false);

  return (
    <>
      <header className="sticky top-0 z-40 h-16 lg:h-[4.5rem] bg-cream/92 backdrop-blur-md border-b-2 border-line">
        <div className="mx-auto flex h-full w-full max-w-6xl items-center justify-between gap-3 px-4 sm:px-6 lg:px-8">
          {/* Logo Brand */}
          <Link
            href="/"
            className="flex items-center gap-2.5 shrink-0 rounded-2xl focus-visible:outline-offset-4"
            aria-label="Beranda Minggir, Ada Sirene!"
          >
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src="/assets/img/favicon.svg"
              alt=""
              width={40}
              height={40}
              className="size-10 rounded-xl shadow-[0_3px_0_rgba(15,46,92,0.22)]"
            />
            <div className="leading-tight">
              <span className="block font-display text-lg lg:text-xl font-bold text-navy whitespace-nowrap">
                Minggir, Ada Sirene!
              </span>
              <span className="hidden lg:block text-xs font-bold text-ink-700">
                Edukasi Lalu Lintas Anak SD
              </span>
            </div>
          </Link>

          {/* Navigasi Desktop */}
          <nav
            aria-label="Navigasi Utama"
            className="hidden lg:flex items-center gap-1"
          >
            {DESKTOP_LINKS.map((item) => {
              const active =
                item.href === "/" ? pathname === "/" : pathname?.startsWith(item.href);
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  aria-current={active ? "page" : undefined}
                  className={`inline-flex items-center gap-1.5 min-h-11 px-3.5 rounded-full font-display font-semibold text-sm whitespace-nowrap transition-[transform,background-color] duration-150 ${
                    active
                      ? "bg-navy text-white shadow-[0_3px_0_var(--color-navy-edge)]"
                      : item.highlight
                        ? "bg-sun text-ink-900 shadow-[0_3px_0_var(--color-sun-edge)] hover:brightness-105"
                        : "text-ink-900 hover:bg-sky-soft"
                  }`}
                >
                  <span aria-hidden="true">{item.emoji}</span>
                  <span>{item.label}</span>
                </Link>
              );
            })}
          </nav>

          {/* Kanan: Pendamping + Kontrol Audio Desktop */}
          <div className="flex items-center gap-2 shrink-0">
            <Link
              href="/pendamping"
              className={`hidden xl:inline-flex items-center gap-1.5 min-h-11 px-3 rounded-full text-sm font-bold transition-colors ${
                pathname === "/pendamping"
                  ? "bg-sky-soft text-navy ring-2 ring-navy/25"
                  : "text-link hover:bg-sky-soft"
              }`}
            >
              <span aria-hidden="true">👩‍🏫</span>
              <span>Pendamping</span>
            </Link>

            {/* Cluster Audio Desktop */}
            <div
              role="group"
              aria-label="Kontrol Audio Aplikasi"
              className="hidden lg:flex items-center gap-1.5 rounded-full bg-surface border-2 border-line px-2 py-1 shadow-[0_2px_0_var(--color-line)]"
            >
              <button
                type="button"
                id="btn-mute-all"
                onClick={toggleMute}
                aria-pressed={muted}
                title={muted ? "Nyalakan semua suara" : "Matikan semua suara"}
                className={`inline-flex items-center gap-1.5 min-h-9 px-2.5 rounded-full text-xs font-extrabold cursor-pointer transition-colors ${
                  muted
                    ? "bg-retry-soft text-retry border border-retry/40"
                    : "bg-sky-soft text-navy hover:bg-line/70"
                }`}
              >
                {muted ? (
                  <VolumeX className="size-4" aria-hidden="true" />
                ) : (
                  <Volume2 className="size-4" aria-hidden="true" />
                )}
                <span>{muted ? "Mati" : "Suara"}</span>
              </button>

              <button
                type="button"
                id="btn-toggle-bgm"
                onClick={toggleBgm}
                aria-pressed={bgmEnabled}
                title="Musik latar ceria"
                aria-label="Musik latar ceria"
                className={`size-9 rounded-full grid place-items-center cursor-pointer transition-colors ${
                  bgmEnabled
                    ? "bg-navy text-white"
                    : "bg-transparent text-ink-700 hover:bg-sky-soft"
                }`}
              >
                <Music className="size-4" aria-hidden="true" />
              </button>

              <button
                type="button"
                id="btn-toggle-narasi"
                onClick={toggleNarration}
                aria-pressed={narrationEnabled}
                title="Narasi suara otomatis"
                aria-label="Narasi suara otomatis"
                className={`size-9 rounded-full grid place-items-center cursor-pointer transition-colors ${
                  narrationEnabled
                    ? "bg-navy text-white"
                    : "bg-transparent text-ink-700 hover:bg-sky-soft"
                }`}
              >
                <MessageSquare className="size-4" aria-hidden="true" />
              </button>

              <label className="flex items-center px-1" title="Atur besar kecilnya volume">
                <span className="sr-only">Volume suara</span>
                <input
                  id="volume-slider"
                  type="range"
                  min={0}
                  max={100}
                  value={volume}
                  onChange={(e) => setVolume(Number(e.target.value))}
                  aria-label="Pengatur volume suara"
                  className="w-20 accent-navy cursor-pointer"
                />
              </label>
            </div>

            {/* Tombol Audio Mobile (membuka AudioSheet) */}
            <button
              type="button"
              id="btn-audio-mobile"
              onClick={() => setAudioSheetOpen(true)}
              aria-label="Pengaturan suara dan gerakan"
              className={`lg:hidden relative size-12 rounded-2xl border-2 grid place-items-center cursor-pointer shadow-[0_3px_0_var(--color-line)] ${
                muted
                  ? "bg-retry-soft border-retry text-retry"
                  : "bg-surface border-line text-navy"
              }`}
            >
              {muted ? (
                <VolumeX className="size-6" aria-hidden="true" />
              ) : (
                <Volume2 className="size-6" aria-hidden="true" />
              )}
              {bgmEnabled && !muted && (
                <span
                  aria-hidden="true"
                  className="absolute top-1.5 right-1.5 size-2.5 rounded-full bg-sun border border-sun-edge"
                />
              )}
            </button>
          </div>
        </div>
      </header>

      {/* Bottom Sheet Kontrol Audio & Aksesibilitas (Mobile) */}
      <Sheet
        open={audioSheetOpen}
        onClose={() => setAudioSheetOpen(false)}
        title="Pengaturan Suara & Tampilan"
      >
        <div className="space-y-3">
          <button
            type="button"
            onClick={toggleMute}
            aria-pressed={muted}
            className={`w-full min-h-14 rounded-2xl border-2 px-4 flex items-center justify-between gap-3 font-bold cursor-pointer ${
              muted
                ? "bg-retry-soft border-retry text-retry"
                : "bg-sky-soft border-line text-ink-900"
            }`}
          >
            <span className="flex items-center gap-3">
              {muted ? <VolumeX className="size-5" /> : <Volume2 className="size-5" />}
              <span>Semua Suara</span>
            </span>
            <span className="rounded-full bg-surface px-3 py-1 text-xs font-extrabold border border-line text-ink-900">
              {muted ? "Mati" : "Nyala"}
            </span>
          </button>

          <button
            type="button"
            onClick={toggleBgm}
            aria-pressed={bgmEnabled}
            className={`w-full min-h-14 rounded-2xl border-2 px-4 flex items-center justify-between gap-3 font-bold cursor-pointer ${
              bgmEnabled
                ? "bg-navy text-white border-navy"
                : "bg-surface border-line text-ink-900"
            }`}
          >
            <span className="flex items-center gap-3">
              <Music className="size-5" />
              <span>Musik Latar Ceria</span>
            </span>
            <span
              className={`rounded-full px-3 py-1 text-xs font-extrabold ${
                bgmEnabled ? "bg-sun text-ink-900" : "bg-sky-soft text-ink-700"
              }`}
            >
              {bgmEnabled ? "Nyala" : "Mati"}
            </span>
          </button>

          <button
            type="button"
            onClick={toggleNarration}
            aria-pressed={narrationEnabled}
            className={`w-full min-h-14 rounded-2xl border-2 px-4 flex items-center justify-between gap-3 font-bold cursor-pointer ${
              narrationEnabled
                ? "bg-navy text-white border-navy"
                : "bg-surface border-line text-ink-900"
            }`}
          >
            <span className="flex items-center gap-3">
              <MessageSquare className="size-5" />
              <span>Narasi Bacakan Teks</span>
            </span>
            <span
              className={`rounded-full px-3 py-1 text-xs font-extrabold ${
                narrationEnabled ? "bg-sun text-ink-900" : "bg-sky-soft text-ink-700"
              }`}
            >
              {narrationEnabled ? "Nyala" : "Mati"}
            </span>
          </button>

          <button
            type="button"
            onClick={toggleReduceMotion}
            aria-pressed={reduceMotion}
            className={`w-full min-h-14 rounded-2xl border-2 px-4 flex items-center justify-between gap-3 font-bold cursor-pointer ${
              reduceMotion
                ? "bg-sun-soft border-sun-edge text-ink-900"
                : "bg-surface border-line text-ink-900"
            }`}
          >
            <span className="flex items-center gap-3">
              <Sparkles className="size-5" />
              <span>Kurangi Gerakan Animasi</span>
            </span>
            <span className="rounded-full bg-surface px-3 py-1 text-xs font-extrabold border border-line text-ink-900">
              {reduceMotion ? "Aktif" : "Standar"}
            </span>
          </button>

          <div className="rounded-2xl bg-sky-soft border-2 border-line p-4 space-y-2">
            <div className="flex items-center justify-between font-bold text-sm text-ink-900">
              <label htmlFor="mobile-volume-slider">Volume Suara</label>
              <span className="tabular-nums font-extrabold">{volume}%</span>
            </div>
            <input
              id="mobile-volume-slider"
              type="range"
              min={0}
              max={100}
              value={volume}
              onChange={(e) => setVolume(Number(e.target.value))}
              className="w-full h-3 accent-navy cursor-pointer"
            />
          </div>

          <Button
            variant="primary"
            size="lg"
            className="w-full mt-2"
            onClick={() => setAudioSheetOpen(false)}
          >
            Selesai
          </Button>
        </div>
      </Sheet>
    </>
  );
}
