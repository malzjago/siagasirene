"use client";

import React, { useCallback, useEffect, useRef, useState } from "react";
import dynamic from "next/dynamic";
import { Pause, Play } from "lucide-react";
import { VEHICLES, type RoleId } from "@/lib/data";
import { audioEngine } from "@/lib/audio-engine";
import { saveGameLevelStars } from "@/lib/storage";
import { useProgress } from "@/context/AppProviders";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { ProgressBar } from "@/components/ui/ProgressBar";
import { StarMeter } from "@/components/ui/StarMeter";
import { StageSkeleton } from "@/components/ui/StageSkeleton";
import {
  LEVEL_CONFIGS,
  type GameCanvasHandle,
  type GameHudSnapshot,
  type GameLevel,
} from "./GameCanvas";

const GameCanvas = dynamic(() => import("./GameCanvas"), {
  ssr: false,
  loading: () => (
    <StageSkeleton
      label="Menyiapkan arena jalan raya 3D…"
      aspectClass="h-[340px] sm:h-[420px] lg:h-[460px]"
    />
  ),
});

const ROLES: Array<{ id: RoleId; emoji: string; name: string; mission: string }> = [
  {
    id: "mobil",
    emoji: "🚗",
    name: "Pengemudi Mobil",
    mission: "Menepi ke bahu kiri",
  },
  {
    id: "motor",
    emoji: "🏍️",
    name: "Pengendara Motor",
    mission: "Lincah & menepi kiri",
  },
  {
    id: "pejalan",
    emoji: "🚶",
    name: "Pejalan Kaki",
    mission: "Tunggu di zebra cross",
  },
];

const INITIAL_HUD: GameHudSnapshot = {
  cleared: 0,
  totalWaves: 2,
  score: 100,
  laneLabel: "🚗 Lajur Kiri",
  braking: false,
  pedState: "wait",
  radar: {
    active: false,
    safe: true,
    dir: "behind",
    label: "Siap Bermain!",
    desc: 'Tekan tombol "Mulai Level" untuk belajar memberi jalan.',
    proximityPct: 0,
  },
};

export function SirenGameArena() {
  const { stars, refreshProgress } = useProgress();
  const gameRef = useRef<GameCanvasHandle>(null);
  const touchStartX = useRef<number | null>(null);
  const toastTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const flashTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const [level, setLevel] = useState<GameLevel>(1);
  const [role, setRole] = useState<RoleId>("mobil");
  const [phase, setPhase] = useState<"idle" | "playing" | "paused" | "finished">("idle");
  const [hud, setHud] = useState<GameHudSnapshot>(INITIAL_HUD);
  const [toast, setToast] = useState<{ msg: string; tone: "good" | "gentle" } | null>(null);
  const [bumpFlash, setBumpFlash] = useState(false);
  const [finishResult, setFinishResult] = useState<{ score: number; stars: number } | null>(null);

  // Mode imersif mobile: sembunyikan bottom tab bar saat sedang bermain aktif
  useEffect(() => {
    if (phase === "playing") {
      document.body.dataset.immersive = "true";
    } else {
      delete document.body.dataset.immersive;
    }
    return () => {
      delete document.body.dataset.immersive;
    };
  }, [phase]);

  // Shortcut keyboard untuk bermain (Panah / A-D / Spasi / P / Esc)
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (phase !== "playing") return;
      if (e.key === "ArrowLeft" || e.key === "a" || e.key === "A") {
        e.preventDefault();
        gameRef.current?.actionLeft();
      } else if (e.key === "ArrowRight" || e.key === "d" || e.key === "D") {
        e.preventDefault();
        gameRef.current?.actionRight();
      } else if (e.key === " " || e.key === "ArrowDown") {
        e.preventDefault();
        gameRef.current?.actionCenter();
      } else if (e.key === "p" || e.key === "P" || e.key === "Escape") {
        e.preventDefault();
        setPhase("paused");
        gameRef.current?.setPaused(true);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [phase]);

  useEffect(() => {
    return () => {
      if (toastTimerRef.current) clearTimeout(toastTimerRef.current);
      if (flashTimerRef.current) clearTimeout(flashTimerRef.current);
    };
  }, []);

  const handleToast = useCallback((msg: string, tone: "good" | "gentle") => {
    setToast({ msg, tone });
    if (toastTimerRef.current) clearTimeout(toastTimerRef.current);
    toastTimerRef.current = setTimeout(() => setToast(null), 3200);
  }, []);

  const handleBumpFlash = useCallback(() => {
    setBumpFlash(true);
    if (flashTimerRef.current) clearTimeout(flashTimerRef.current);
    flashTimerRef.current = setTimeout(() => setBumpFlash(false), 450);
  }, []);

  const handleFinish = useCallback(
    (score: number, earnedStars: number) => {
      setFinishResult({ score, stars: earnedStars });
      setPhase("finished");
      saveGameLevelStars(level, earnedStars);
      refreshProgress();
      audioEngine.speak(`Level ${level} selesai! Kamu mendapat ${earnedStars} bintang.`);
    },
    [level, refreshProgress]
  );

  const handleSelectLevel = (lvl: GameLevel) => {
    audioEngine.playSfx("klik");
    setLevel(lvl);
    setPhase("idle");
    setFinishResult(null);
    gameRef.current?.resetToIdle();
  };

  const handleSelectRole = (nextRole: RoleId) => {
    audioEngine.playSfx("klik");
    setRole(nextRole);
    setPhase("idle");
    setFinishResult(null);
    gameRef.current?.resetToIdle();
  };

  const handleStart = () => {
    audioEngine.playSfx("klik");
    setFinishResult(null);
    setPhase("playing");
    gameRef.current?.startLevel();
  };

  const handleNextLevel = () => {
    audioEngine.playSfx("klik");
    const nextLvl: GameLevel = level < 3 ? ((level + 1) as GameLevel) : 1;
    setLevel(nextLvl);
    setFinishResult(null);
    setPhase("playing");
    setTimeout(() => {
      gameRef.current?.startLevel();
    }, 30);
  };

  const handleTogglePause = () => {
    audioEngine.playSfx("klik");
    if (phase === "playing") {
      setPhase("paused");
      gameRef.current?.setPaused(true);
    } else if (phase === "paused") {
      setPhase("playing");
      gameRef.current?.setPaused(false);
    }
  };

  const cfg = LEVEL_CONFIGS[level];
  const roleObj = ROLES.find((r) => r.id === role)!;
  const isPed = role === "pejalan";

  const lblLeft = isPed ? "Mundur ke Trotoar" : "Menepi Kiri";
  const lblCenter = isPed ? "Berhenti Tunggu" : hud.braking ? "Lanjut Jalan" : "Pelan / Berhenti";
  const lblRight = isPed ? "Mulai Menyeberang" : "Lajur Kanan";

  const radarAngle =
    hud.radar.dir === "left" ? "-90deg" : hud.radar.dir === "right" ? "90deg" : "180deg";
  const radarEmoji = hud.radar.vehicleType ? VEHICLES[hud.radar.vehicleType].emoji : "🛣️";
  const proximityWord =
    hud.radar.proximityPct >= 70
      ? "Dekat!"
      : hud.radar.proximityPct >= 38
        ? "Mendekat"
        : hud.radar.active
          ? "Jauh"
          : "Sepi";

  return (
    <div className="space-y-5">
      {/* Panel Setup: Pilih Level & Pilih Peran Pengguna Jalan Mandiri */}
      <div className="grid gap-4 lg:grid-cols-2">
        <Card className="p-4 sm:p-5 space-y-3">
          <div className="flex items-center justify-between gap-2">
            <h2 className="font-display text-lg font-bold text-navy">1. Pilih Level</h2>
            <span className="text-xs font-bold text-ink-700">Semua level terbuka</span>
          </div>
          <div role="radiogroup" aria-label="Pilih Level Game" className="grid gap-2">
            {([1, 2, 3] as GameLevel[]).map((lvl) => {
              const active = level === lvl;
              return (
                <button
                  key={lvl}
                  type="button"
                  role="radio"
                  data-level={lvl}
                  aria-checked={active}
                  onClick={() => handleSelectLevel(lvl)}
                  className={`min-h-14 rounded-2xl border-2 px-4 py-2 flex items-center justify-between gap-3 cursor-pointer text-left transition-all ${
                    active
                      ? "bg-navy text-white border-navy shadow-[0_4px_0_var(--color-navy-edge)]"
                      : "bg-surface text-ink-900 border-line hover:border-ink-400"
                  }`}
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <span
                      className={`size-9 rounded-xl font-display font-extrabold grid place-items-center shrink-0 ${
                        active ? "bg-sun text-ink-900" : "bg-sky-soft text-navy"
                      }`}
                    >
                      {lvl}
                    </span>
                    <span className="font-display font-semibold text-base truncate">
                      {LEVEL_CONFIGS[lvl].shortTitle}
                    </span>
                  </div>
                  <StarMeter value={stars[lvl]} size="sm" />
                </button>
              );
            })}
          </div>
        </Card>

        <Card className="p-4 sm:p-5 space-y-3">
          <div className="flex items-center justify-between gap-2">
            <h2 className="font-display text-lg font-bold text-navy">
              2. Peran Pengguna Jalan
            </h2>
            <Badge variant="neutral" className="text-xs py-1">
              Mandiri
            </Badge>
          </div>
          <div role="radiogroup" aria-label="Pilih Peran Pengguna Jalan" className="grid grid-cols-3 gap-2.5">
            {ROLES.map((r) => {
              const active = role === r.id;
              return (
                <button
                  key={r.id}
                  type="button"
                  role="radio"
                  data-theme={r.id}
                  data-role={r.id}
                  aria-checked={active}
                  onClick={() => handleSelectRole(r.id)}
                  className={`min-h-[6.5rem] rounded-2xl border-2 p-2.5 flex flex-col items-center justify-center gap-1 cursor-pointer text-center transition-all ${
                    active
                      ? "is-active bg-[var(--t)] text-white border-[var(--t)] shadow-[0_4px_0_var(--t-edge)]"
                      : "bg-surface text-ink-900 border-line hover:border-ink-400"
                  }`}
                >
                  <span className="text-3xl sm:text-4xl" aria-hidden="true">
                    {r.emoji}
                  </span>
                  <span className="font-display font-bold text-xs sm:text-sm leading-tight">
                    {r.id === "mobil" ? "Mobil" : r.id === "motor" ? "Motor" : "Pejalan Kaki"}
                  </span>
                  <span
                    className={`text-[11px] font-semibold leading-tight hidden sm:block ${
                      active ? "text-white/90" : "text-ink-700"
                    }`}
                  >
                    {r.mission}
                  </span>
                </button>
              );
            })}
          </div>
        </Card>
      </div>

      {/* Arena Game 3D (Mode Imersif Full-Viewport di HP saat Playing) */}
      <div
        className={`on-dark rounded-3xl overflow-hidden bg-navy border-2 border-navy-edge shadow-[var(--shadow-lift)] flex flex-col ${
          phase === "playing" || phase === "paused"
            ? "fixed inset-0 z-50 rounded-none border-0 h-dvh lg:static lg:rounded-3xl lg:border-2 lg:h-auto"
            : "relative"
        }`}
      >
        {/* HUD Atas Ringkas */}
        <div
          role="status"
          aria-live="polite"
          className="flex flex-wrap items-center justify-between gap-2 px-3 py-2 bg-navy/95 border-b border-white/10 text-white"
        >
          <div className="flex flex-wrap items-center gap-1.5 sm:gap-2">
            <span
              id="hud-level"
              className="rounded-full bg-white/12 px-3 h-8 inline-flex items-center text-xs sm:text-sm font-extrabold"
            >
              Level {level}
            </span>
            <span className="rounded-full bg-white/12 px-3 h-8 inline-flex items-center gap-1 text-xs sm:text-sm font-extrabold tabular-nums">
              🚑 <span id="hud-cleared">{hud.cleared} / {hud.totalWaves}</span>
            </span>
            <span className="rounded-full bg-sun/20 text-[#FFD54F] px-3 h-8 inline-flex items-center gap-1 text-xs sm:text-sm font-extrabold tabular-nums">
              ⭐ <span id="hud-score">{hud.score}</span>
            </span>
            <span
              id="hud-lane"
              className="rounded-full bg-white/12 px-3 h-8 inline-flex items-center text-xs sm:text-sm font-bold truncate max-w-[180px] sm:max-w-none"
            >
              {hud.laneLabel}
            </span>
          </div>

          {(phase === "playing" || phase === "paused") && (
            <button
              type="button"
              onClick={handleTogglePause}
              aria-label={phase === "paused" ? "Lanjutkan permainan" : "Jeda permainan"}
              className="size-10 rounded-xl bg-white/15 hover:bg-white/25 grid place-items-center cursor-pointer text-white shrink-0"
            >
              {phase === "paused" ? <Play className="size-5" /> : <Pause className="size-5" />}
            </button>
          )}
        </div>

        {/* Radar Visual Arah Sirene (Wajib non-audio cue!) */}
        <div
          id="siren-radar"
          className={`flex flex-wrap sm:flex-nowrap items-center gap-3 px-3 sm:px-4 py-2.5 border-b border-white/10 transition-colors ${
            hud.radar.active
              ? hud.radar.safe
                ? "bg-success/30 text-white"
                : "bg-damkar/40 text-white"
              : "bg-[#14376D] text-white"
          }`}
        >
          <div
            className="relative size-11 shrink-0 rounded-full border-2 border-white/40 bg-navy grid place-items-center text-lg"
            aria-hidden="true"
          >
            <span>{radarEmoji}</span>
            {hud.radar.active && (
              <span
                className="absolute -top-1.5 text-xs text-sun font-black leading-none"
                style={{ transform: `rotate(${radarAngle}) translateY(-14px)` }}
              >
                ▲
              </span>
            )}
          </div>

          <div className="min-w-0 flex-1 leading-snug">
            <strong id="radar-title" className="block font-display text-sm sm:text-base">
              {hud.radar.label}
            </strong>
            <span id="radar-desc" className="block text-xs sm:text-sm text-white/85 truncate sm:whitespace-normal">
              {hud.radar.desc}
            </span>
          </div>

          <div className="w-full sm:w-40 shrink-0 space-y-1">
            <div className="flex items-center justify-between text-[11px] font-extrabold text-white/90">
              <span>Jarak Sirene</span>
              <span>{proximityWord}</span>
            </div>
            <ProgressBar
              variant="meter"
              value={hud.radar.proximityPct}
              max={100}
              label={`Jarak sirene ${proximityWord}`}
            />
          </div>
        </div>

        {/* Viewport Canvas 3D + Overlays */}
        <div
          id="game-canvas-wrap"
          onTouchStart={(e) => {
            if (e.touches.length === 1) touchStartX.current = e.touches[0].clientX;
          }}
          onTouchEnd={(e) => {
            if (touchStartX.current === null || !e.changedTouches.length) return;
            const dx = e.changedTouches[0].clientX - touchStartX.current;
            touchStartX.current = null;
            if (Math.abs(dx) > 36) {
              if (dx < 0) gameRef.current?.actionLeft();
              else gameRef.current?.actionRight();
            }
          }}
          className={`relative w-full bg-[#93D5FF] overflow-hidden touch-pan-y ${
            phase === "playing" || phase === "paused"
              ? "flex-1 min-h-[260px] lg:flex-none lg:h-[430px]"
              : "h-[340px] sm:h-[410px] lg:h-[430px]"
          }`}
        >
          <GameCanvas
            ref={gameRef}
            level={level}
            role={role}
            running={phase === "playing"}
            paused={phase === "paused"}
            onHudUpdate={setHud}
            onToast={handleToast}
            onBumpFlash={handleBumpFlash}
            onFinish={handleFinish}
          />

          {/* Vignette peringatan saat sirene dekat dan belum aman */}
          {phase === "playing" && hud.radar.active && !hud.radar.safe && (
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 z-[3] animate-radar-vignette"
            />
          )}

          {/* Efek kilatan mantul klakson */}
          <div
            id="game-bump-flash"
            aria-hidden="true"
            className={`pointer-events-none absolute inset-0 z-[4] border-[10px] transition-opacity duration-200 ${
              bumpFlash
                ? "opacity-100 border-sun bg-sun/25"
                : "opacity-0 border-transparent bg-transparent"
            }`}
          />

          {/* Toast umpan balik di dalam game */}
          {toast && (
            <div
              id="game-toast"
              role="alert"
              className={`absolute top-3 inset-x-3 mx-auto max-w-md z-[5] rounded-2xl px-4 py-2.5 text-center font-bold text-sm shadow-lg ${
                toast.tone === "good" ? "bg-success text-white" : "bg-navy text-[#FFD54F] border-2 border-sun"
              }`}
            >
              {toast.msg}
            </div>
          )}

          {/* Overlay Mulai / Jeda / Hasil */}
          {phase !== "playing" && (
            <div
              id="game-overlay"
              className="absolute inset-0 z-[6] grid place-items-center bg-ink-900/70 p-4 backdrop-blur-[2px]"
            >
              <div className="w-full max-w-md rounded-3xl bg-surface text-ink-900 border-2 border-line p-5 sm:p-6 text-center space-y-3 shadow-[var(--shadow-lift)]">
                {phase === "idle" && (
                  <>
                    <div className="text-5xl" aria-hidden="true">
                      {roleObj.emoji}🚨
                    </div>
                    <h3 id="overlay-title" className="font-display text-2xl font-bold text-navy">
                      {cfg.title} ({roleObj.name})
                    </h3>
                    <p className="text-sm sm:text-base font-medium text-ink-700 leading-relaxed">
                      {isPed ? cfg.descPedestrian : cfg.descDriver}
                    </p>
                    <p className="rounded-xl bg-sun-soft border border-sun px-3 py-2 text-xs sm:text-sm font-bold text-ink-900">
                      {isPed
                        ? '💡 Klik "Mulai Menyeberang" saat sepi, dan segera "Mundur ke Trotoar" bila ada sirene!'
                        : "💡 Gunakan tombol besar di bawah, geser layar kiri/kanan, atau Panah & Spasi."}
                    </p>
                    <Button
                      id="btn-game-start"
                      variant="primary"
                      size="xl"
                      onClick={handleStart}
                      className="w-full"
                    >
                      ▶️ Mulai Level
                    </Button>
                  </>
                )}

                {phase === "paused" && (
                  <>
                    <div className="text-5xl" aria-hidden="true">
                      ⏸️
                    </div>
                    <h3 className="font-display text-2xl font-bold text-navy">Permainan Dijeda</h3>
                    <p className="text-sm font-medium text-ink-700">
                      Istirahat sebentar, lalu lanjutkan saat kamu siap!
                    </p>
                    <div className="grid gap-2.5 pt-1">
                      <Button variant="primary" size="lg" onClick={handleTogglePause}>
                        ▶️ Lanjutkan
                      </Button>
                      <Button variant="outline" size="md" onClick={handleStart}>
                        🔄 Ulangi Level
                      </Button>
                      <Button
                        variant="ghost"
                        size="md"
                        onClick={() => {
                          setPhase("idle");
                          gameRef.current?.resetToIdle();
                        }}
                      >
                        Ganti Peran / Keluar
                      </Button>
                    </div>
                  </>
                )}

                {phase === "finished" && finishResult && (
                  <>
                    <StarMeter value={finishResult.stars} size="lg" animated />
                    <h3 id="overlay-title" className="font-display text-2xl font-bold text-navy">
                      Level {level} ({roleObj.name}) Selesai!
                    </h3>
                    <p className="font-sans font-extrabold tabular-nums text-3xl text-ink-900">
                      Skor: {finishResult.score} / 100
                    </p>
                    <p className="text-sm font-medium text-ink-700 leading-relaxed">
                      {finishResult.stars === 3
                        ? "Luar biasa! Kamu sigap mendengar sirene, tidak menghalangi jalan, dan menjaga keselamatan!"
                        : finishResult.stars === 2
                          ? "Hebat! Sebagian besar kendaraan melintas lancar. Hati-hati agar tidak sampai diklakson ya!"
                          : "Terima kasih sudah berlatih! Selalu menepi atau tunggu di trotoar lebih awal ya."}
                    </p>
                    <div className="flex flex-col sm:flex-row gap-2.5 justify-center pt-1">
                      <Button
                        id="btn-game-next-level"
                        variant="primary"
                        size="lg"
                        onClick={handleNextLevel}
                        className="flex-1"
                      >
                        {level < 3 ? `Level ${level + 1} →` : "Ulang Level 1 →"}
                      </Button>
                      <Button
                        id="btn-game-start"
                        variant="outline"
                        size="lg"
                        onClick={handleStart}
                      >
                        🔄 Ulangi
                      </Button>
                    </div>
                  </>
                )}
              </div>
            </div>
          )}
        </div>

        {/* Kontrol Sentuh Besar Ergonomis untuk Ibu Jari */}
        <div
          role="group"
          aria-label="Kontrol permainan"
          className="grid grid-cols-[1fr_1.15fr_1fr] gap-2.5 sm:gap-3 p-3 pb-[calc(0.75rem+env(safe-area-inset-bottom))] lg:pb-3 bg-navy"
        >
          <button
            type="button"
            id="btn-ctrl-left"
            onPointerDown={(e) => {
              e.preventDefault();
              gameRef.current?.actionLeft();
            }}
            onClick={(e) => {
              if (e.detail === 0) gameRef.current?.actionLeft();
            }}
            className="min-h-20 rounded-2xl bg-success text-white shadow-[0_5px_0_#0E582A] active:translate-y-[4px] active:shadow-[0_1px_0_#0E582A] px-2 flex flex-col items-center justify-center gap-1 cursor-pointer select-none touch-manipulation"
          >
            <span className="text-2xl leading-none" aria-hidden="true">
              ⬅️
            </span>
            <span id="lbl-ctrl-left" className="font-display font-bold text-xs sm:text-sm leading-tight text-center">
              {lblLeft}
            </span>
          </button>

          <button
            type="button"
            id="btn-ctrl-brake"
            aria-pressed={isPed ? hud.pedState === "wait" : hud.braking}
            onPointerDown={(e) => {
              e.preventDefault();
              gameRef.current?.actionCenter();
            }}
            onClick={(e) => {
              if (e.detail === 0) gameRef.current?.actionCenter();
            }}
            className={`min-h-20 rounded-2xl px-2 flex flex-col items-center justify-center gap-1 cursor-pointer select-none touch-manipulation active:translate-y-[4px] ${
              (isPed ? hud.pedState === "wait" : hud.braking)
                ? "bg-damkar text-white shadow-[0_5px_0_var(--color-damkar-edge)] ring-2 ring-sun"
                : "bg-sun text-ink-900 shadow-[0_5px_0_var(--color-sun-edge)]"
            }`}
          >
            <span className="text-2xl leading-none" aria-hidden="true">
              {isPed ? "✋" : "🛑"}
            </span>
            <span id="lbl-ctrl-brake" className="font-display font-bold text-xs sm:text-sm leading-tight text-center">
              {lblCenter}
            </span>
          </button>

          <button
            type="button"
            id="btn-ctrl-right"
            onPointerDown={(e) => {
              e.preventDefault();
              gameRef.current?.actionRight();
            }}
            onClick={(e) => {
              if (e.detail === 0) gameRef.current?.actionRight();
            }}
            className="min-h-20 rounded-2xl bg-surface text-ink-900 border-2 border-line shadow-[0_5px_0_#94A3B8] active:translate-y-[4px] active:shadow-[0_1px_0_#94A3B8] px-2 flex flex-col items-center justify-center gap-1 cursor-pointer select-none touch-manipulation"
          >
            <span className="text-2xl leading-none" aria-hidden="true">
              ➡️
            </span>
            <span id="lbl-ctrl-right" className="font-display font-bold text-xs sm:text-sm leading-tight text-center">
              {lblRight}
            </span>
          </button>
        </div>
      </div>

      {/* Legenda Bawah */}
      <div className="flex flex-wrap items-center justify-between gap-2 text-sm font-semibold text-ink-700 px-1">
        <span>
          🎧 <strong>Tips Audio 3D:</strong> Pakai earphone/speaker stereo agar arah sirene makin terasa!
        </span>
        <span className="hidden lg:inline">
          Keyboard: <kbd className="rounded bg-surface border border-line px-1.5 py-0.5 text-xs">←</kbd>{" "}
          <kbd className="rounded bg-surface border border-line px-1.5 py-0.5 text-xs">→</kbd>{" "}
          <kbd className="rounded bg-surface border border-line px-1.5 py-0.5 text-xs">Spasi</kbd>{" "}
          <kbd className="rounded bg-surface border border-line px-1.5 py-0.5 text-xs">Esc</kbd>
        </span>
      </div>
    </div>
  );
}
