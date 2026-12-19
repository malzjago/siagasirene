"use client";

import React, { useEffect, useState } from "react";
import dynamic from "next/dynamic";
import { useRouter, useSearchParams } from "next/navigation";
import {
  GLOSSARY_TERMS,
  PRIORITY_ORDER_UU22,
  VEHICLE_ORDER,
  VEHICLES,
  type VehicleId,
} from "@/lib/data";
import { audioEngine } from "@/lib/audio-engine";
import { dismissViewerHint, isViewerHintDismissed } from "@/lib/storage";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { ReadAloudButton } from "@/components/ui/ReadAloudButton";
import { StageSkeleton } from "@/components/ui/StageSkeleton";
import { ChevronDown } from "lucide-react";

const VehicleViewerCanvas = dynamic(() => import("./VehicleViewerCanvas"), {
  ssr: false,
  loading: () => <StageSkeleton label="Menyiapkan penampil 3D…" />,
});

export function VehicleExplorer() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const paramK = searchParams.get("k") as VehicleId | null;
  const initialKey: VehicleId = paramK && VEHICLES[paramK] ? paramK : "damkar";

  const [vehicleId, setVehicleId] = useState<VehicleId>(initialKey);
  const [activeHotspotIdx, setActiveHotspotIdx] = useState(0);
  const [rotatorEnabled, setRotatorEnabled] = useState(true);
  const [autoRotate, setAutoRotate] = useState(true);
  const [sirenPlaying, setSirenPlaying] = useState(false);
  const [resetSignal, setResetSignal] = useState(0);
  const [focusSignal, setFocusSignal] = useState(0);
  const [showHint, setShowHint] = useState(true);

  useEffect(() => {
    setShowHint(!isViewerHintDismissed());
  }, []);

  useEffect(() => {
    if (paramK && VEHICLES[paramK] && paramK !== vehicleId) {
      setVehicleId(paramK);
      setActiveHotspotIdx(0);
      setSirenPlaying(false);
      audioEngine.stopSiren();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [paramK]);

  useEffect(() => {
    return () => {
      audioEngine.stopSiren();
    };
  }, []);

  const v = VEHICLES[vehicleId];
  const activeHotspot = v.hotspots[activeHotspotIdx] ?? v.hotspots[0];

  const handleSelectVehicle = (key: VehicleId) => {
    audioEngine.playSfx("klik");
    audioEngine.stopSiren();
    setSirenPlaying(false);
    setVehicleId(key);
    setActiveHotspotIdx(0);
    router.replace(`/kenali?k=${key}`, { scroll: false });
  };

  const handleToggleSiren = () => {
    if (sirenPlaying) {
      audioEngine.stopSiren();
      setSirenPlaying(false);
    } else {
      setSirenPlaying(true);
      audioEngine.playSiren(v.sirenKey, { loop: true });
    }
  };

  const handleSelectHotspot = (idx: number) => {
    audioEngine.playSfx("klik");
    setActiveHotspotIdx(idx);
    setFocusSignal((s) => s + 1);
  };

  const handleDismissHint = () => {
    dismissViewerHint();
    setShowHint(false);
  };

  const prioritySpeechText =
    "Urutan hak utama menurut Undang-Undang Nomor 22 Tahun 2009 Pasal 134 adalah: " +
    PRIORITY_ORDER_UU22.map((i) => `Nomor ${i.rank}, ${i.title}`).join(". ");

  return (
    <div className="space-y-8 md:space-y-10">
      {/* Tab Pilihan 4 Kendaraan Prioritas */}
      <div
        role="tablist"
        aria-label="Pilih kendaraan prioritas"
        className="grid grid-cols-2 lg:grid-cols-4 gap-3"
      >
        {VEHICLE_ORDER.map((id) => {
          const item = VEHICLES[id];
          const selected = id === vehicleId;
          return (
            <button
              key={id}
              type="button"
              role="tab"
              data-theme={id}
              data-vehicle={id}
              aria-selected={selected}
              onClick={() => handleSelectVehicle(id)}
              className={`vehicle-tab min-h-[4.75rem] rounded-2xl border-2 px-3 py-2.5 flex flex-col items-center justify-center gap-1 cursor-pointer font-display font-semibold text-sm sm:text-base transition-all ${
                selected
                  ? "is-active bg-[var(--t)] text-white border-[var(--t)] shadow-[0_4px_0_var(--t-edge)]"
                  : "bg-surface text-ink-900 border-line shadow-[0_3px_0_var(--color-line)] hover:border-ink-400"
              }`}
            >
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={item.icon} alt="" width={48} height={32} className="h-8 w-auto" />
              <span className="leading-tight text-center">
                {item.orderNumber}. {item.shortName}
              </span>
            </button>
          );
        })}
      </div>

      {/* Panggung 3D + Panel Penjelasan */}
      <div
        role="tabpanel"
        data-theme={vehicleId}
        className="grid gap-6 lg:grid-cols-[1.35fr_1fr] items-start"
      >
        {/* Kolom Kiri: Stage 3D */}
        <Card className="p-4 sm:p-5 space-y-3.5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <Badge variant="theme" theme={vehicleId} className="text-base py-1.5 px-4">
              {v.emoji} {v.name}
            </Badge>
            <span className="text-xs font-bold text-ink-700">
              Model 3D interaktif • Putar 360°
            </span>
          </div>

          <VehicleViewerCanvas
            vehicleId={vehicleId}
            rotatorEnabled={rotatorEnabled}
            autoRotate={autoRotate}
            activeHotspotIdx={activeHotspotIdx}
            resetSignal={resetSignal}
            focusHotspotSignal={focusSignal}
            onSelectHotspot={handleSelectHotspot}
          />

          {/* Toolbar Kontrol 3D (4 tombol besar) */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
            <Button
              id="btn-viewer-siren"
              variant={sirenPlaying ? "primary" : "theme"}
              theme={vehicleId}
              size="md"
              onClick={handleToggleSiren}
              aria-pressed={sirenPlaying}
              className="text-sm px-2.5"
            >
              {sirenPlaying ? "⏹️ Stop Sirene" : "🔊 Sirene"}
            </Button>

            <Button
              id="btn-viewer-rotator"
              variant="outline"
              size="md"
              onClick={() => {
                audioEngine.playSfx("klik");
                setRotatorEnabled((p) => !p);
              }}
              aria-pressed={rotatorEnabled}
              className={`text-sm px-2.5 ${
                rotatorEnabled ? "ring-2 ring-inset ring-navy bg-sky-soft" : ""
              }`}
            >
              🚨 {rotatorEnabled ? "Nyala" : "Mati"}
            </Button>

            <Button
              id="btn-viewer-autorotate"
              variant="outline"
              size="md"
              onClick={() => {
                audioEngine.playSfx("klik");
                setAutoRotate((p) => !p);
              }}
              aria-pressed={autoRotate}
              className={`text-sm px-2.5 ${
                autoRotate ? "ring-2 ring-inset ring-navy bg-sky-soft" : ""
              }`}
            >
              🔄 {autoRotate ? "Putar" : "Diam"}
            </Button>

            <Button
              id="btn-viewer-reset"
              variant="outline"
              size="md"
              onClick={() => {
                audioEngine.playSfx("klik");
                setResetSignal((s) => s + 1);
              }}
              className="text-sm px-2.5"
            >
              🎯 Reset
            </Button>
          </div>

          {showHint && (
            <div className="flex flex-wrap items-center justify-between gap-2 rounded-2xl bg-sky-soft px-3.5 py-2.5 text-sm font-semibold text-ink-700">
              <span>👆 Geser untuk memutar · 🤏 Cubit untuk zoom · Ketuk angka 1–3</span>
              <button
                type="button"
                onClick={handleDismissHint}
                className="text-link font-extrabold underline cursor-pointer text-xs"
              >
                Mengerti
              </button>
            </div>
          )}

          {/* Tombol Akses Cepat Hotspot (Ramah HP & Keyboard) */}
          <div
            role="group"
            aria-label="Daftar titik interaktif kendaraan"
            className="flex flex-wrap justify-center gap-2 pt-1"
          >
            {v.hotspots.map((hs, idx) => {
              const selected = idx === activeHotspotIdx;
              return (
                <button
                  key={hs.id}
                  type="button"
                  onClick={() => handleSelectHotspot(idx)}
                  aria-pressed={selected}
                  className={`hotspot-quick-btn min-h-11 px-3.5 rounded-full border-2 font-bold text-sm cursor-pointer transition-colors ${
                    selected
                      ? "bg-sun text-ink-900 border-sun-edge"
                      : "bg-sun-soft text-sun-ink border-sun/60 hover:bg-sun/35"
                  }`}
                >
                  {hs.number}. {hs.label}
                </button>
              );
            })}
          </div>
        </Card>

        {/* Kolom Kanan: Info Kendaraan & Hotspot Aktif */}
        <Card className="p-5 sm:p-6 space-y-4">
          <div className="flex flex-wrap items-start justify-between gap-2">
            <h2
              id="info-vehicle-name"
              className="font-display text-2xl font-bold text-ink-900"
            >
              {v.name}
            </h2>
            <ReadAloudButton
              text={`${v.name}. ${v.tagline} ${v.description} ${v.actionInfo}`}
              label="Bacakan"
              variant="ghost"
              size="sm"
            />
          </div>

          <p className="font-bold text-[var(--t-ink)] text-base leading-snug">{v.tagline}</p>
          <p className="text-ink-700 text-base leading-relaxed">{v.description}</p>

          <div className="grid gap-2.5">
            <div className="rounded-2xl bg-[var(--t-soft)] p-3.5">
              <div className="text-xs font-extrabold uppercase tracking-wide text-[var(--t-ink)]">
                🚨 Warna Lampu Rotator (Pasal 59)
              </div>
              <div className="font-bold text-ink-900 text-sm sm:text-base mt-0.5">
                {v.lightInfo}
              </div>
            </div>
            <div className="rounded-2xl bg-[var(--t-soft)] p-3.5">
              <div className="text-xs font-extrabold uppercase tracking-wide text-[var(--t-ink)]">
                🔊 Ciri Suara Sirene
              </div>
              <div className="font-bold text-ink-900 text-sm sm:text-base mt-0.5">
                {v.soundInfo}
              </div>
            </div>
            <div className="rounded-2xl bg-[var(--t-soft)] p-3.5">
              <div className="text-xs font-extrabold uppercase tracking-wide text-[var(--t-ink)]">
                ✅ Yang Harus Dilakukan
              </div>
              <div className="font-bold text-ink-900 text-sm sm:text-base mt-0.5">
                {v.actionInfo}
              </div>
            </div>
          </div>

          {/* Detail Hotspot Aktif */}
          <div
            aria-live="polite"
            className="rounded-2xl bg-sun-soft border-2 border-sun p-4 space-y-1.5"
          >
            <div className="flex flex-wrap items-center justify-between gap-2">
              <Badge variant="navy" className="text-xs">
                Titik Interaktif #{activeHotspot.number}
              </Badge>
              <ReadAloudButton
                text={`${activeHotspot.title}. ${activeHotspot.text}`}
                label="Dengarkan"
                variant="outline"
                size="sm"
              />
            </div>
            <h3
              id="hotspot-detail-title"
              className="font-display text-lg font-bold text-ink-900 pt-1"
            >
              {activeHotspot.title}
            </h3>
            <p className="text-sm sm:text-base font-medium text-ink-900 leading-relaxed">
              {activeHotspot.text}
            </p>
          </div>
        </Card>
      </div>

      {/* Urutan Hak Utama Menurut UU No. 22 Tahun 2009 Pasal 134 (6 butir, tanpa konvoi kepentingan tertentu) */}
      <Card className="p-5 sm:p-7 space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4">
          <div className="space-y-2 max-w-2xl">
            <Badge variant="sun">⚖️ Aturan Resmi Indonesia</Badge>
            <h2 className="font-display text-2xl md:text-3xl font-bold text-navy">
              Siapa yang Harus Didahulukan di Jalan?
            </h2>
            <p className="text-ink-700 font-medium">
              Menurut <strong>UU No. 22 Tahun 2009 tentang Lalu Lintas dan Angkutan Jalan (Pasal 134 &amp; Pasal 135)</strong>, kendaraan yang membawa tugas penting mendapat <strong>hak utama</strong> sesuai urutan berikut:
            </p>
          </div>
          <ReadAloudButton
            text={prioritySpeechText}
            label="Bacakan Urutan"
            variant="secondary"
            size="md"
            className="shrink-0"
          />
        </div>

        <ol
          id="priority-order-list"
          className="grid gap-3 md:grid-cols-2 lg:grid-cols-3 border-l-4 border-dashed border-line pl-4 ml-3 lg:border-l-0 lg:pl-0 lg:ml-0"
        >
          {PRIORITY_ORDER_UU22.map((item) => (
            <li
              key={item.rank}
              data-theme={item.theme}
              className={`rounded-2xl p-4 flex gap-3 items-start ${
                item.featured
                  ? "bg-[var(--t-soft)] border-2 border-[var(--t)]/25"
                  : "bg-surface border-2 border-dashed border-line"
              }`}
            >
              <span
                className={`size-11 shrink-0 rounded-full font-display font-extrabold text-lg grid place-items-center ${
                  item.featured
                    ? "bg-[var(--t)] text-white"
                    : "bg-line text-ink-700"
                }`}
              >
                {item.rank}
              </span>
              <div className="space-y-1 min-w-0">
                <div className="flex flex-wrap items-center gap-1.5">
                  <span aria-hidden="true">{item.emoji}</span>
                  {item.badge && !item.featured && (
                    <span className="rounded-full bg-sky-soft px-2 py-0.5 text-xs font-bold text-ink-700">
                      {item.badge}
                    </span>
                  )}
                </div>
                <h3 className="font-display font-bold text-base text-ink-900 leading-snug">
                  {item.title}
                </h3>
                <p className="text-sm font-medium text-ink-700 leading-relaxed">{item.desc}</p>
              </div>
            </li>
          ))}
        </ol>

        <div className="rounded-2xl bg-sun-soft border-2 border-sun p-4 sm:p-5 text-ink-900 space-y-1">
          <p className="font-display font-bold text-lg">💡 Ingat ya, Teman-teman! (Pasal 135)</p>
          <p className="text-sm sm:text-base font-medium leading-relaxed">
            Kendaraan prioritas menyalakan <strong>lampu rotator merah atau biru</strong> dan <strong>sirene</strong>, atau dikawal polisi. Saat bertugas darurat, rambu dan lampu merah tidak menghentikan mereka agar pertolongan cepat sampai. Jadi kita wajib tenang, melambat, dan memberi jalan dengan aman!
          </p>
        </div>
      </Card>

      {/* Kamus Istilah (Accordion di HP, Grid di Desktop) */}
      <section aria-labelledby="judul-kamus" className="space-y-4">
        <h2 id="judul-kamus" className="font-display text-2xl font-bold text-navy">
          📚 Kamus Istilah Lalu Lintas
        </h2>

        {/* Mobile Accordion */}
        <div className="md:hidden space-y-2.5">
          {GLOSSARY_TERMS.map((g) => (
            <details
              key={g.term}
              className="group rounded-2xl bg-surface border-2 border-line shadow-[var(--shadow-card)] overflow-hidden"
            >
              <summary className="list-none min-h-14 px-4 py-3 flex items-center justify-between gap-2 font-display font-bold text-base text-ink-900 cursor-pointer">
                <span>
                  <span className="mr-2" aria-hidden="true">
                    {g.emoji}
                  </span>
                  {g.term}
                </span>
                <ChevronDown
                  className="size-5 text-ink-700 shrink-0 transition-transform group-open:rotate-180"
                  aria-hidden="true"
                />
              </summary>
              <p className="px-4 pb-4 text-sm font-medium text-ink-700 leading-relaxed border-t border-line/60 pt-2.5">
                {g.desc}
              </p>
            </details>
          ))}
        </div>

        {/* Desktop Grid */}
        <div className="hidden md:grid md:grid-cols-2 lg:grid-cols-3 gap-4">
          {GLOSSARY_TERMS.map((g) => (
            <Card key={g.term} className="p-5 space-y-1.5">
              <h3 className="font-display font-bold text-lg text-navy">
                <span className="mr-2" aria-hidden="true">
                  {g.emoji}
                </span>
                {g.term}
              </h3>
              <p className="text-sm font-medium text-ink-700 leading-relaxed">{g.desc}</p>
            </Card>
          ))}
        </div>
      </section>
    </div>
  );
}
