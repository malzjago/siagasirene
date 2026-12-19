"use client";

import React, { createContext, useCallback, useContext, useEffect, useRef, useState } from "react";
import { usePathname } from "next/navigation";
import { audioEngine } from "@/lib/audio-engine";
import {
  type GameStars,
  getAudioPrefs,
  getBestSoundScore,
  getGameStars,
  getHighQuizScore,
  resetAllProgressStorage,
  saveAudioPrefs,
} from "@/lib/storage";
import { X } from "lucide-react";

/* ==================== AUDIO CONTEXT ==================== */
interface AudioContextValue {
  muted: boolean;
  bgmEnabled: boolean;
  narrationEnabled: boolean;
  volume: number;
  reduceMotion: boolean;
  toggleMute: () => void;
  toggleBgm: () => void;
  turnOffBgm: () => void;
  toggleNarration: () => void;
  setVolume: (val: number) => void;
  toggleReduceMotion: () => void;
}

const AudioCtx = createContext<AudioContextValue | null>(null);

export function useAppAudio(): AudioContextValue {
  const v = useContext(AudioCtx);
  if (!v) throw new Error("useAppAudio harus dipakai di dalam AppProviders");
  return v;
}

/* ==================== PROGRESS CONTEXT ==================== */
interface ProgressContextValue {
  stars: GameStars;
  totalStars: number;
  bestQuiz: number;
  bestSound: number;
  hydrated: boolean;
  refreshProgress: () => void;
  resetAllProgress: () => void;
}

const ProgressCtx = createContext<ProgressContextValue | null>(null);

export function useProgress(): ProgressContextValue {
  const v = useContext(ProgressCtx);
  if (!v) throw new Error("useProgress harus dipakai di dalam AppProviders");
  return v;
}

/* ==================== TOAST CONTEXT ==================== */
interface ToastState {
  message: string;
  tone: "info" | "success" | "retry";
}

interface ToastContextValue {
  showToast: (message: string, tone?: ToastState["tone"]) => void;
}

const ToastCtx = createContext<ToastContextValue | null>(null);

export function useToast(): ToastContextValue {
  const v = useContext(ToastCtx);
  if (!v) throw new Error("useToast harus dipakai di dalam AppProviders");
  return v;
}

/* ==================== GABUNGAN PROVIDERS ==================== */
export function AppProviders({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();

  // Audio state
  const [muted, setMuted] = useState(false);
  const [bgmEnabled, setBgmEnabled] = useState(false);
  const [narrationEnabled, setNarrationEnabled] = useState(true);
  const [volume, setVolumeState] = useState(75);
  const [reduceMotion, setReduceMotion] = useState(false);

  // Progress state
  const [stars, setStars] = useState<GameStars>({ 1: 0, 2: 0, 3: 0 });
  const [bestQuiz, setBestQuiz] = useState(0);
  const [bestSound, setBestSound] = useState(0);
  const [hydrated, setHydrated] = useState(false);

  // Toast state
  const [toast, setToast] = useState<ToastState | null>(null);
  const toastTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const showToast = useCallback((message: string, tone: ToastState["tone"] = "info") => {
    setToast({ message, tone });
    if (toastTimerRef.current) clearTimeout(toastTimerRef.current);
    toastTimerRef.current = setTimeout(() => {
      setToast(null);
    }, 4000);
  }, []);

  const refreshProgress = useCallback(() => {
    setStars(getGameStars());
    setBestQuiz(getHighQuizScore());
    setBestSound(getBestSoundScore());
  }, []);

  const resetAllProgress = useCallback(() => {
    resetAllProgressStorage();
    refreshProgress();
    audioEngine.playSfx("klik");
    showToast("Semua rekor di perangkat ini sudah dihapus.", "info");
  }, [refreshProgress, showToast]);

  // Baca preferensi dan progres lokal setelah mount (aman SSR & CLS 0)
  useEffect(() => {
    const prefs = getAudioPrefs();
    setMuted(prefs.muted);
    setNarrationEnabled(prefs.narrationEnabled);
    setVolumeState(prefs.volume);
    setReduceMotion(prefs.reduceMotion);

    audioEngine.setMuted(prefs.muted);
    audioEngine.setNarrationEnabled(prefs.narrationEnabled);
    audioEngine.setVolume(prefs.volume / 100);
    document.documentElement.dataset.reduceMotion = String(prefs.reduceMotion);

    refreshProgress();
    setHydrated(true);

    const onUpdated = () => refreshProgress();
    window.addEventListener("mas-progress-updated", onUpdated);
    return () => window.removeEventListener("mas-progress-updated", onUpdated);
  }, [refreshProgress]);

  // Hentikan sirene & narasi tiap kali berpindah rute; musik latar tetap berjalan
  useEffect(() => {
    audioEngine.stopSiren();
    audioEngine.stopSpatialSiren();
    audioEngine.stopNarration();
    // Pastikan mode imersif mati saat keluar dari /game
    if (pathname !== "/game") {
      delete document.body.dataset.immersive;
    }
  }, [pathname]);

  const persistPrefs = useCallback(
    (patch: Partial<{ muted: boolean; narrationEnabled: boolean; volume: number; reduceMotion: boolean }>) => {
      const next = {
        muted: patch.muted ?? muted,
        narrationEnabled: patch.narrationEnabled ?? narrationEnabled,
        volume: patch.volume ?? volume,
        reduceMotion: patch.reduceMotion ?? reduceMotion,
      };
      saveAudioPrefs(next);
    },
    [muted, narrationEnabled, volume, reduceMotion]
  );

  const toggleMute = useCallback(() => {
    setMuted((prev) => {
      const next = !prev;
      audioEngine.setMuted(next);
      persistPrefs({ muted: next });
      showToast(next ? "Semua suara dimatikan." : "Suara dinyalakan kembali.", "info");
      return next;
    });
  }, [persistPrefs, showToast]);

  const toggleBgm = useCallback(() => {
    const next = !audioEngine.bgmEnabled;
    setBgmEnabled(next);
    audioEngine.toggleBgm(next).then((actual) => {
      setBgmEnabled(actual);
    });
  }, []);

  const turnOffBgm = useCallback(() => {
    setBgmEnabled(false);
    audioEngine.toggleBgm(false);
  }, []);

  const toggleNarration = useCallback(() => {
    setNarrationEnabled((prev) => {
      const next = !prev;
      audioEngine.setNarrationEnabled(next);
      persistPrefs({ narrationEnabled: next });
      return next;
    });
  }, [persistPrefs]);

  const setVolume = useCallback(
    (val: number) => {
      const clamped = Math.max(0, Math.min(100, val));
      setVolumeState(clamped);
      audioEngine.setVolume(clamped / 100);
      let nextMuted = muted;
      if (clamped > 0 && muted) {
        nextMuted = false;
        setMuted(false);
        audioEngine.setMuted(false);
      }
      persistPrefs({ volume: clamped, muted: nextMuted });
    },
    [muted, persistPrefs]
  );

  const toggleReduceMotion = useCallback(() => {
    setReduceMotion((prev) => {
      const next = !prev;
      document.documentElement.dataset.reduceMotion = String(next);
      persistPrefs({ reduceMotion: next });
      showToast(next ? "Gerakan dikurangi agar lebih nyaman." : "Animasi standar diaktifkan.", "info");
      return next;
    });
  }, [persistPrefs, showToast]);

  const totalStars = stars[1] + stars[2] + stars[3];

  return (
    <AudioCtx.Provider
      value={{
        muted,
        bgmEnabled,
        narrationEnabled,
        volume,
        reduceMotion,
        toggleMute,
        toggleBgm,
        turnOffBgm,
        toggleNarration,
        setVolume,
        toggleReduceMotion,
      }}
    >
      <ProgressCtx.Provider
        value={{
          stars,
          totalStars,
          bestQuiz,
          bestSound,
          hydrated,
          refreshProgress,
          resetAllProgress,
        }}
      >
        <ToastCtx.Provider value={{ showToast }}>
          {children}

          {/* Toast Global (maksimal 1 tampil, di atas bottom tab bar mobile) */}
          {toast && (
            <div
              role="status"
              aria-live="polite"
              className={`fixed inset-x-4 bottom-[calc(5.75rem+env(safe-area-inset-bottom))] lg:bottom-6 lg:left-auto lg:right-6 lg:w-96 z-50 rounded-2xl px-4 py-3.5 shadow-(--shadow-lift) flex items-center justify-between gap-3 on-dark animate-fade-slide-in ${
                toast.tone === "success"
                  ? "bg-success text-white"
                  : toast.tone === "retry"
                    ? "bg-retry text-white"
                    : "bg-navy text-white"
              }`}
            >
              <span className="font-bold text-sm leading-snug">{toast.message}</span>
              <button
                type="button"
                onClick={() => setToast(null)}
                aria-label="Tutup pemberitahuan"
                className="size-10 shrink-0 rounded-xl bg-white/15 hover:bg-white/25 grid place-items-center cursor-pointer"
              >
                <X className="size-5" aria-hidden="true" />
              </button>
            </div>
          )}
        </ToastCtx.Provider>
      </ProgressCtx.Provider>
    </AudioCtx.Provider>
  );
}
