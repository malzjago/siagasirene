"use client";

import React, { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { FINAL_QUIZ_QUESTIONS } from "@/lib/data";
import { audioEngine } from "@/lib/audio-engine";
import { getHighQuizScore, saveHighQuizScore } from "@/lib/storage";
import { useProgress, useToast } from "@/context/AppProviders";
import { usePrefersReducedMotion } from "@/hooks/usePrefersReducedMotion";
import { Button, buttonClasses } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { ProgressBar } from "@/components/ui/ProgressBar";
import { StarMeter } from "@/components/ui/StarMeter";
import { FeedbackPanel } from "@/components/ui/FeedbackPanel";
import { ReadAloudButton } from "@/components/ui/ReadAloudButton";
import { Sheet } from "@/components/ui/Sheet";
import { ChevronDown } from "lucide-react";

const LETTERS = ["A", "B", "C", "D"] as const;

export function FinalQuiz() {
  const { resetAllProgress } = useProgress();
  const { showToast } = useToast();
  const reducedMotion = usePrefersReducedMotion();

  const [idx, setIdx] = useState(0);
  const [score, setScore] = useState(0);
  const [highScore, setHighScore] = useState(0);
  const [chosen, setChosen] = useState<number | null>(null);
  const [history, setHistory] = useState<Array<{ qIdx: number; picked: number; correct: boolean }>>([]);
  const [finished, setFinished] = useState(false);
  const [confirmResetOpen, setConfirmResetOpen] = useState(false);

  useEffect(() => {
    setHighScore(getHighQuizScore());
  }, []);

  const total = FINAL_QUIZ_QUESTIONS.length;
  const q = FINAL_QUIZ_QUESTIONS[idx];

  const handleSelectOption = useCallback(
    (optIdx: number) => {
      if (chosen !== null || finished) return;
      setChosen(optIdx);
      const isRight = optIdx === q.correct;
      if (isRight) {
        setScore((s) => s + 10);
        audioEngine.playSfx("benar");
      } else {
        audioEngine.playSfx("salah");
      }
      setHistory((prev) => [...prev, { qIdx: idx, picked: optIdx, correct: isRight }]);
    },
    [chosen, finished, q.correct, idx]
  );

  // Shortcut keyboard A-D & 1-4
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (finished || chosen !== null || confirmResetOpen) return;
      const lower = e.key.toLowerCase();
      if (["a", "b", "c", "d"].includes(lower)) {
        handleSelectOption(lower.charCodeAt(0) - 97);
      } else if (["1", "2", "3", "4"].includes(e.key)) {
        handleSelectOption(Number(e.key) - 1);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [finished, chosen, confirmResetOpen, handleSelectOption]);

  const handleNext = () => {
    audioEngine.playSfx("klik");
    if (idx < total - 1) {
      setIdx((i) => i + 1);
      setChosen(null);
    } else {
      const isNew = saveHighQuizScore(score);
      setHighScore(getHighQuizScore());
      if (isNew) showToast("🏆 Rekor tertinggi Kuis Akhir baru!", "success");
      audioEngine.playSfx("menang");
      setFinished(true);
      audioEngine.speak(`Kuis selesai! Skor kamu ${score} dari seratus.`);
    }
  };

  const handleRetry = () => {
    audioEngine.playSfx("klik");
    setIdx(0);
    setScore(0);
    setChosen(null);
    setHistory([]);
    setFinished(false);
  };

  if (finished) {
    const medal =
      score === 100
        ? { emoji: "🏆", title: "Juara Pelopor Keselamatan!" }
        : score >= 80
          ? { emoji: "🥇", title: "Luar Biasa! Hampir Sempurna!" }
          : score >= 60
            ? { emoji: "🥈", title: "Keren! Sahabat Kendaraan Prioritas!" }
            : { emoji: "🥉", title: "Semangat Berlatih Lagi, Ya!" };

    const starsEarned = score >= 90 ? 3 : score >= 60 ? 2 : 1;

    return (
      <Card className="relative overflow-hidden max-w-3xl mx-auto p-6 sm:p-9 text-center space-y-5">
        {/* Konfeti kertas ringan saat skor >= 80 & tidak reduced motion */}
        {score >= 80 && !reducedMotion && (
          <div aria-hidden="true" className="pointer-events-none absolute inset-x-0 top-0 h-44 overflow-hidden">
            {Array.from({ length: 18 }).map((_, i) => (
              <span
                key={i}
                className="absolute top-0 size-2.5 rounded-sm"
                style={{
                  left: `${5 + i * 5.2}%`,
                  backgroundColor: ["#FFC21A", "#C62828", "#0F766E", "#1D4ED8", "#BE185D"][i % 5],
                  animation: `confettiFall ${1.1 + (i % 4) * 0.25}s ease-out ${(i % 5) * 0.08}s forwards`,
                }}
              />
            ))}
          </div>
        )}

        <div className="relative z-10 flex flex-col items-center gap-3">
          <div className="size-28 rounded-full bg-sun-soft border-4 border-sun grid place-items-center text-6xl shadow-[var(--shadow-card)]">
            <span aria-hidden="true">{medal.emoji}</span>
          </div>
          <StarMeter value={starsEarned} size="lg" animated />
          <h2 className="font-display text-2xl sm:text-3xl font-bold text-navy">
            {medal.title}
          </h2>
          <p
            id="quiz-result-score-text"
            className="font-sans font-extrabold tabular-nums text-4xl sm:text-5xl text-ink-900"
          >
            Skor Kamu: {score} / 100
          </p>
          <p className="text-ink-700 font-medium max-w-lg leading-relaxed">
            {score >= 80
              ? "Kamu sangat paham aturan kendaraan prioritas dan cara memberi jalan yang aman dan sopan di Indonesia!"
              : "Terima kasih sudah mencoba dengan semangat! Yuk buka ringkasan jawabanmu di bawah agar makin hafal."}
          </p>
        </div>

        {/* Accordion Ringkasan Jawaban */}
        <details className="rounded-2xl border-2 border-line bg-sky-soft/45 text-left overflow-hidden">
          <summary className="list-none min-h-14 px-5 py-3 flex items-center justify-between font-display font-bold text-navy cursor-pointer">
            <span>📋 Lihat Ringkasan Jawabanku (10 Soal)</span>
            <ChevronDown className="size-5 shrink-0" aria-hidden="true" />
          </summary>
          <ul className="divide-y divide-line px-4 pb-3">
            {history.map((h) => {
              const item = FINAL_QUIZ_QUESTIONS[h.qIdx];
              return (
                <li key={h.qIdx} className="py-2.5 flex items-start gap-2.5 text-sm">
                  <span aria-hidden="true" className="text-base shrink-0">
                    {h.correct ? "✅" : "🔁"}
                  </span>
                  <div className="min-w-0">
                    <p className="font-bold text-ink-900">
                      {h.qIdx + 1}. {item.question}
                    </p>
                    <p className="text-ink-700 font-medium">
                      Jawaban benar: <strong>{item.options[item.correct]}</strong>
                    </p>
                  </div>
                </li>
              );
            })}
          </ul>
        </details>

        <div className="flex flex-col sm:flex-row flex-wrap justify-center gap-3 pt-2">
          <Button id="btn-quiz-retry" variant="primary" size="lg" onClick={handleRetry}>
            🔄 Coba Lagi
          </Button>
          <Link href="/game" className={buttonClasses("secondary", "lg")}>
            🎮 Main Game 3D
          </Link>
        </div>

        <button
          type="button"
          onClick={() => setConfirmResetOpen(true)}
          className="text-sm font-bold text-ink-700 underline hover:text-retry cursor-pointer pt-2"
        >
          🗑️ Hapus rekor di perangkat ini
        </button>

        <Sheet
          open={confirmResetOpen}
          onClose={() => setConfirmResetOpen(false)}
          title="Hapus Rekor Lokal?"
        >
          <div className="space-y-4">
            <p className="text-ink-700 font-medium">
              Semua skor kuis, rekor tebak suara, dan bintang game yang tersimpan di perangkat ini akan dihapus bersih.
            </p>
            <div className="flex gap-3">
              <Button
                variant="outline"
                size="md"
                className="flex-1"
                onClick={() => setConfirmResetOpen(false)}
              >
                Batal
              </Button>
              <Button
                variant="theme"
                theme="damkar"
                size="md"
                className="flex-1"
                onClick={() => {
                  resetAllProgress();
                  setHighScore(0);
                  setConfirmResetOpen(false);
                }}
              >
                Ya, Hapus
              </Button>
            </div>
          </div>
        </Sheet>
      </Card>
    );
  }

  const questionSpeech = `Soal nomor ${idx + 1}. ${q.question} ${q.options
    .map((o, i) => `Pilihan ${LETTERS[i]}: ${o}`)
    .join(". ")}`;

  return (
    <Card className="max-w-3xl mx-auto p-4 sm:p-6 md:p-7 space-y-5">
      {/* Header Progres Sticky */}
      <div className="space-y-2.5 pb-4 border-b-2 border-line">
        <div className="flex flex-wrap items-center justify-between gap-2 text-sm font-extrabold">
          <span id="quiz-counter" className="text-navy">
            Soal {idx + 1} dari {total}
          </span>
          <div className="flex items-center gap-3 tabular-nums">
            <span className="rounded-full bg-sky-soft px-3 py-1 text-navy">
              Skor: <strong id="quiz-live-score">{score}</strong>
            </span>
            <span className="rounded-full bg-sun-soft px-3 py-1 text-sun-ink">
              Tertinggi: <strong id="quiz-high-score">{highScore}</strong>
            </span>
          </div>
        </div>
        <ProgressBar
          value={idx + (chosen !== null ? 1 : 0)}
          max={total}
          label={`Progres kuis soal ${idx + 1} dari ${total}`}
        />
      </div>

      {/* Pertanyaan */}
      <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3">
        <div className="flex items-start gap-3">
          <span
            aria-hidden="true"
            className="size-11 shrink-0 rounded-2xl bg-navy text-white font-display font-bold text-lg grid place-items-center"
          >
            {idx + 1}
          </span>
          <h2 className="font-display text-lg sm:text-xl md:text-2xl font-semibold text-ink-900 leading-snug">
            {q.question}
          </h2>
        </div>
        <ReadAloudButton text={questionSpeech} label="Bacakan Soal" size="sm" className="self-start shrink-0" />
      </div>

      {/* Opsi A-D Besar */}
      <div
        id="quiz-options"
        role="group"
        aria-label="Pilihan jawaban kuis"
        className="grid gap-3"
      >
        {q.options.map((opt, optIdx) => {
          const isCorrect = optIdx === q.correct;
          const isChosen = optIdx === chosen;
          let stateCls =
            "bg-surface border-line shadow-[0_4px_0_var(--color-line)] hover:border-navy hover:bg-sky-soft/45";
          let letterCls = "bg-sky-soft text-navy";

          if (chosen !== null) {
            if (isCorrect) {
              stateCls = "bg-success-soft border-success text-success-ink";
              letterCls = "bg-success text-white";
            } else if (isChosen) {
              stateCls = "bg-retry-soft border-retry text-retry";
              letterCls = "bg-retry text-white";
            } else {
              stateCls = "bg-surface border-line opacity-60";
            }
          }

          return (
            <button
              key={optIdx}
              type="button"
              disabled={chosen !== null}
              onClick={() => handleSelectOption(optIdx)}
              className={`quiz-option-btn w-full min-h-16 rounded-2xl border-2 px-4 py-3 flex items-center gap-3.5 text-left font-bold text-base md:text-lg cursor-pointer disabled:cursor-default transition-colors ${stateCls}`}
            >
              <span
                className={`size-10 shrink-0 rounded-xl font-display font-bold text-lg grid place-items-center ${letterCls}`}
              >
                {LETTERS[optIdx]}
              </span>
              <span className="flex-1 leading-snug text-ink-900">{opt}</span>
              {chosen !== null && isCorrect && (
                <span className="text-xs font-extrabold shrink-0">✅ Benar</span>
              )}
              {chosen !== null && isChosen && !isCorrect && (
                <span className="text-xs font-extrabold shrink-0">🔁 Jawabanmu</span>
              )}
            </button>
          );
        })}
      </div>

      {/* FeedbackPanel (min-h tetap CLS 0) */}
      <FeedbackPanel
        status={chosen === null ? "idle" : chosen === q.correct ? "success" : "retry"}
        title={
          chosen === null
            ? undefined
            : chosen === q.correct
              ? "Hebat, jawabanmu benar!"
              : "Hampir! Yuk lihat penjelasannya"
        }
        action={
          chosen !== null ? (
            <ReadAloudButton text={q.explanation} label="Bacakan penjelasan" size="sm" />
          ) : undefined
        }
      >
        {chosen === null ? "Pilih satu jawaban A, B, C, atau D ya!" : q.explanation}
      </FeedbackPanel>

      <div className="flex justify-end">
        {chosen !== null && (
          <Button id="btn-quiz-next" variant="primary" size="lg" onClick={handleNext}>
            {idx < total - 1 ? "Soal Berikutnya →" : "Lihat Hasil Kuis 🏆"}
          </Button>
        )}
      </div>
    </Card>
  );
}
