"use client";

import React, { useCallback, useEffect, useRef, useState } from "react";
import Link from "next/link";
import { VEHICLE_ORDER, VEHICLES, type VehicleId } from "@/lib/data";
import { audioEngine } from "@/lib/audio-engine";
import { getBestSoundScore, saveBestSoundScore } from "@/lib/storage";
import { useToast } from "@/context/AppProviders";
import { usePrefersReducedMotion } from "@/hooks/usePrefersReducedMotion";
import { Button, buttonClasses } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { StatChip } from "@/components/ui/StatChip";
import { StarMeter } from "@/components/ui/StarMeter";
import { ProgressBar } from "@/components/ui/ProgressBar";
import { FeedbackPanel } from "@/components/ui/FeedbackPanel";
import { PatternStrip } from "./PatternStrip";

const BAR_COUNT = 24;

function buildRounds(): VehicleId[] {
  const pool: VehicleId[] = [...VEHICLE_ORDER, ...VEHICLE_ORDER];
  for (let i = pool.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [pool[i], pool[j]] = [pool[j], pool[i]];
  }
  return pool;
}

export function SoundQuiz() {
  const { showToast } = useToast();
  const reducedMotion = usePrefersReducedMotion();

  const [rounds, setRounds] = useState<VehicleId[]>(() => [...VEHICLE_ORDER, ...VEHICLE_ORDER]);
  const [roundIdx, setRoundIdx] = useState(0);
  const [score, setScore] = useState(0);
  const [best, setBest] = useState(0);
  const [chosen, setChosen] = useState<VehicleId | null>(null);
  const [playing, setPlaying] = useState(false);
  const [showClue, setShowClue] = useState(false);
  const [finished, setFinished] = useState(false);

  const barRefs = useRef<(HTMLSpanElement | null)[]>([]);
  const rafRef = useRef<number>(0);

  useEffect(() => {
    setBest(getBestSoundScore());
    setRounds(buildRounds());
    return () => {
      cancelAnimationFrame(rafRef.current);
      audioEngine.stopSiren();
    };
  }, []);

  // Visualizer 24 batang berbasis AnalyserNode real-time
  useEffect(() => {
    if (!playing || reducedMotion) {
      barRefs.current.forEach((b) => {
        if (b) b.style.height = "8px";
      });
      return;
    }

    const animate = () => {
      rafRef.current = requestAnimationFrame(animate);
      const data = audioEngine.getFrequencyData();
      barRefs.current.forEach((bar, i) => {
        if (!bar) return;
        const bin = data ? data[i % data.length] : 0;
        const h = bin > 4 ? Math.max(10, Math.min(72, Math.round((bin / 255) * 76))) : 10 + ((i * 7) % 24);
        bar.style.height = `${h}px`;
      });
    };
    rafRef.current = requestAnimationFrame(animate);
    return () => cancelAnimationFrame(rafRef.current);
  }, [playing, reducedMotion]);

  const targetId = rounds[roundIdx] ?? "damkar";
  const target = VEHICLES[targetId];

  const handlePlay = useCallback(() => {
    setShowClue(true);
    setPlaying(true);
    audioEngine.playSiren(targetId, {
      loop: false,
      onEnded: () => setPlaying(false),
    });
  }, [targetId]);

  const handleStop = useCallback(() => {
    audioEngine.stopSiren();
    setPlaying(false);
  }, []);

  const handleAnswer = (picked: VehicleId) => {
    if (chosen) return;
    handleStop();
    setChosen(picked);

    if (picked === targetId) {
      const nextScore = score + 10;
      setScore(nextScore);
      const isNewRecord = saveBestSoundScore(nextScore);
      setBest(getBestSoundScore());
      if (isNewRecord && nextScore >= 20) {
        showToast("🏆 Rekor baru Tebak Suara!", "success");
      }
      audioEngine.playSfx("benar");
      audioEngine.speak(`Tepat sekali! Itu suara ${target.shortName}.`);
    } else {
      audioEngine.playSfx("salah");
      audioEngine.speak(`Hampir tepat! Suara tadi adalah ${target.shortName}.`);
    }
  };

  const handleNext = () => {
    audioEngine.playSfx("klik");
    if (roundIdx < rounds.length - 1) {
      setRoundIdx((r) => r + 1);
      setChosen(null);
      setShowClue(false);
    } else {
      audioEngine.playSfx("menang");
      setFinished(true);
    }
  };

  const handleRestart = () => {
    audioEngine.playSfx("klik");
    handleStop();
    setRounds(buildRounds());
    setRoundIdx(0);
    setScore(0);
    setChosen(null);
    setShowClue(false);
    setFinished(false);
  };

  if (finished) {
    const starCount = score >= 70 ? 3 : score >= 50 ? 2 : 1;
    return (
      <Card className="max-w-2xl mx-auto p-6 sm:p-9 text-center space-y-4">
        <div className="text-6xl" aria-hidden="true">
          🏆
        </div>
        <StarMeter value={starCount} size="lg" animated />
        <h2 className="font-display text-3xl font-bold text-navy">
          Tebak Suara Selesai!
        </h2>
        <p className="font-sans font-extrabold tabular-nums text-4xl text-ink-900">
          {score} / {rounds.length * 10}
        </p>
        <p className="text-ink-700 font-medium max-w-md mx-auto">
          {score >= 70
            ? "Telingamu sangat tajam! Kamu hafal hampir semua suara sirene kendaraan prioritas!"
            : "Bagus sekali sudah mencoba! Coba ulangi lagi untuk mengenali perbedaan tiap sirene."}
        </p>
        <div className="flex flex-col sm:flex-row justify-center gap-3 pt-2">
          <Button variant="primary" size="lg" onClick={handleRestart}>
            🔄 Main Lagi
          </Button>
          <Link href="/game" className={buttonClasses("secondary", "lg")}>
            🎮 Lanjut ke Game 3D
          </Link>
        </div>
      </Card>
    );
  }

  return (
    <Card className="max-w-3xl mx-auto p-4 sm:p-6 md:p-7 space-y-5">
      {/* Topbar Statistik */}
      <div className="grid grid-cols-3 gap-2 sm:gap-3">
        <StatChip
          icon="🎯"
          label="Ronde"
          value={<span id="sq-round">{`${roundIdx + 1} / ${rounds.length}`}</span>}
          compact
        />
        <StatChip
          icon="⭐"
          label="Skor"
          value={<span id="sq-score">{score}</span>}
          compact
        />
        <StatChip
          icon="🏆"
          label="Rekor"
          value={<span id="sq-best">{best}</span>}
          compact
        />
      </div>

      <ProgressBar
        value={roundIdx + (chosen ? 1 : 0)}
        max={rounds.length}
        label={`Progres ronde ${roundIdx + 1} dari ${rounds.length}`}
      />

      {/* Area Pemutar Sirene Navy + Visualizer 24 Batang */}
      <div className="on-dark rounded-3xl bg-navy text-white p-5 sm:p-6 space-y-4 text-center road-pattern-dark">
        <div
          id="sq-wave"
          className={`flex items-end justify-center gap-1 sm:gap-1.5 h-20 ${
            playing ? "is-playing" : ""
          }`}
          aria-hidden="true"
        >
          {Array.from({ length: BAR_COUNT }).map((_, i) => (
            <span
              key={i}
              ref={(el) => {
                barRefs.current[i] = el;
              }}
              className={`w-1.5 sm:w-2 rounded-full transition-[height] duration-75 ${
                i % 3 === 0 ? "bg-sun" : i % 3 === 1 ? "bg-white/90" : "bg-[#60A5FA]"
              }`}
              style={{ height: playing && reducedMotion ? "26px" : "8px" }}
            />
          ))}
        </div>

        <div className="flex flex-col sm:flex-row justify-center gap-3">
          <Button
            id="btn-sq-play"
            variant="primary"
            size="xl"
            onClick={handlePlay}
            className="w-full sm:w-auto sm:min-w-64"
          >
            {playing ? "🔊 Memutar Sirene…" : "▶️ Putar Suara Sirene"}
          </Button>
          <Button
            id="btn-sq-stop"
            variant="outlineDark"
            size="lg"
            onClick={handleStop}
            className="w-full sm:w-auto"
          >
            ⏹️ Berhenti
          </Button>
        </div>

        {/* Petunjuk Pola Visual (Aksesibel untuk semua anak) */}
        <div
          id="sq-visual-clue"
          className="rounded-2xl bg-white/10 border border-white/20 p-3.5 text-sm font-semibold text-white/95 space-y-2"
        >
          {showClue ? (
            <>
              <PatternStrip pattern={target.patternType} />
              <p>
                👀 <strong>Petunjuk Visual:</strong> {target.visualClue}
              </p>
            </>
          ) : (
            <div className="flex flex-wrap items-center justify-center gap-2">
              <span>💡 Tekan <strong>Putar Suara Sirene</strong> atau lihat petunjuk pola bunyi!</span>
              <button
                type="button"
                onClick={() => setShowClue(true)}
                className="underline text-[#FFD54F] font-extrabold cursor-pointer"
              >
                Lihat Petunjuk
              </button>
            </div>
          )}
        </div>
      </div>

      {/* 4 Kartu Pilihan Besar */}
      <div
        id="sq-options"
        role="group"
        aria-label="Pilihan kendaraan untuk ditebak"
        className="grid grid-cols-2 lg:grid-cols-4 gap-3"
      >
        {VEHICLE_ORDER.map((id) => {
          const item = VEHICLES[id];
          const isTarget = id === targetId;
          const isChosen = id === chosen;
          let stateCls =
            "bg-surface border-line shadow-[0_5px_0_var(--color-line)] hover:border-ink-400 hover:-translate-y-0.5";

          if (chosen) {
            if (isTarget) {
              stateCls =
                "bg-success-soft border-success text-success-ink shadow-[0_4px_0_var(--color-success)]";
            } else if (isChosen) {
              stateCls =
                "bg-retry-soft border-retry text-retry shadow-[0_4px_0_var(--color-retry)]";
            } else {
              stateCls = "bg-surface border-line opacity-60";
            }
          }

          return (
            <button
              key={id}
              type="button"
              data-vehicle={id}
              disabled={Boolean(chosen)}
              onClick={() => handleAnswer(id)}
              className={`sq-option-btn min-h-[7.5rem] md:min-h-36 rounded-3xl border-2 px-3 py-4 flex flex-col items-center justify-center gap-2 cursor-pointer disabled:cursor-default transition-all ${stateCls}`}
            >
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={item.icon} alt="" width={72} height={48} className="w-[4.5rem] h-auto" />
              <span className="font-display font-bold text-base sm:text-lg leading-tight text-center text-ink-900">
                {item.shortName}
              </span>
              {chosen && isTarget && (
                <span className="text-xs font-extrabold text-success-ink">✅ Benar</span>
              )}
              {chosen && isChosen && !isTarget && (
                <span className="text-xs font-extrabold text-retry">🔁 Jawabanmu</span>
              )}
            </button>
          );
        })}
      </div>

      {/* FeedbackPanel (min-h tetap untuk CLS 0) */}
      <FeedbackPanel
        status={!chosen ? "idle" : chosen === targetId ? "success" : "retry"}
        title={
          !chosen
            ? undefined
            : chosen === targetId
              ? "Tepat sekali! Hebat!"
              : "Hampir tepat! Yuk ingat suaranya"
        }
      >
        {!chosen ? (
          "Dengarkan sirenenya baik-baik, lalu pilih satu kendaraan di atas!"
        ) : (
          <span>
            Suara tadi adalah sirene <strong>{target.name}</strong>.{" "}
            {chosen === targetId ? target.actionInfo : target.soundInfo}
          </span>
        )}
      </FeedbackPanel>

      {/* Tombol Aksi */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <Button id="btn-sq-restart" variant="outline" size="md" onClick={handleRestart}>
          🔄 Mulai Ulang
        </Button>

        {chosen && (
          <Button id="btn-sq-next" variant="primary" size="lg" onClick={handleNext}>
            {roundIdx < rounds.length - 1 ? "Lanjut Ronde Berikutnya →" : "Lihat Skor Akhir 🏆"}
          </Button>
        )}
      </div>
    </Card>
  );
}
