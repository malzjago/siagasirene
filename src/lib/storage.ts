/**
 * Helper penyimpanan lokal SSR-safe (localStorage hanya di perangkat pengguna).
 * Tidak ada data pribadi anak yang dikirim ke server mana pun.
 */

export const STORAGE_KEYS = {
  HIGH_QUIZ: "mas_high_quiz_score",
  BEST_SOUND: "mas_best_sound_score",
  GAME_STARS: "mas_game_stars",
  AUDIO_PREFS: "mas_audio_prefs",
  VIEWER_HINT_DISMISSED: "mas_viewer_hint_dismissed",
} as const;

export interface GameStars {
  1: number;
  2: number;
  3: number;
}

export interface AudioPrefs {
  muted: boolean;
  narrationEnabled: boolean;
  volume: number; // 0..100
  reduceMotion: boolean;
}

const DEFAULT_AUDIO_PREFS: AudioPrefs = {
  muted: false,
  narrationEnabled: true,
  volume: 75,
  reduceMotion: false,
};

function canUseStorage(): boolean {
  return typeof window !== "undefined" && typeof window.localStorage !== "undefined";
}

function emitProgressChanged(): void {
  if (typeof window !== "undefined") {
    window.dispatchEvent(new CustomEvent("mas-progress-updated"));
  }
}

export function getHighQuizScore(): number {
  if (!canUseStorage()) return 0;
  return Number(window.localStorage.getItem(STORAGE_KEYS.HIGH_QUIZ) || 0);
}

export function saveHighQuizScore(score: number): boolean {
  if (!canUseStorage()) return false;
  const prev = getHighQuizScore();
  if (score > prev) {
    window.localStorage.setItem(STORAGE_KEYS.HIGH_QUIZ, String(score));
    emitProgressChanged();
    return true;
  }
  return false;
}

export function getBestSoundScore(): number {
  if (!canUseStorage()) return 0;
  return Number(window.localStorage.getItem(STORAGE_KEYS.BEST_SOUND) || 0);
}

export function saveBestSoundScore(score: number): boolean {
  if (!canUseStorage()) return false;
  const prev = getBestSoundScore();
  if (score > prev) {
    window.localStorage.setItem(STORAGE_KEYS.BEST_SOUND, String(score));
    emitProgressChanged();
    return true;
  }
  return false;
}

export function getGameStars(): GameStars {
  if (!canUseStorage()) return { 1: 0, 2: 0, 3: 0 };
  try {
    const raw = JSON.parse(window.localStorage.getItem(STORAGE_KEYS.GAME_STARS) || "{}") as Partial<
      Record<string, number>
    >;
    return {
      1: Number(raw["1"] || 0),
      2: Number(raw["2"] || 0),
      3: Number(raw["3"] || 0),
    };
  } catch {
    return { 1: 0, 2: 0, 3: 0 };
  }
}

export function saveGameLevelStars(level: 1 | 2 | 3, stars: number): boolean {
  if (!canUseStorage()) return false;
  const current = getGameStars();
  if (stars > current[level]) {
    current[level] = stars;
    window.localStorage.setItem(STORAGE_KEYS.GAME_STARS, JSON.stringify(current));
    emitProgressChanged();
    return true;
  }
  return false;
}

export function resetAllProgressStorage(): void {
  if (!canUseStorage()) return;
  window.localStorage.removeItem(STORAGE_KEYS.HIGH_QUIZ);
  window.localStorage.removeItem(STORAGE_KEYS.BEST_SOUND);
  window.localStorage.removeItem(STORAGE_KEYS.GAME_STARS);
  emitProgressChanged();
}

export function getAudioPrefs(): AudioPrefs {
  if (!canUseStorage()) return DEFAULT_AUDIO_PREFS;
  try {
    const raw = JSON.parse(
      window.localStorage.getItem(STORAGE_KEYS.AUDIO_PREFS) || "{}"
    ) as Partial<AudioPrefs>;
    return {
      muted: Boolean(raw.muted ?? DEFAULT_AUDIO_PREFS.muted),
      narrationEnabled: Boolean(raw.narrationEnabled ?? DEFAULT_AUDIO_PREFS.narrationEnabled),
      volume:
        typeof raw.volume === "number"
          ? Math.max(0, Math.min(100, raw.volume))
          : DEFAULT_AUDIO_PREFS.volume,
      reduceMotion: Boolean(raw.reduceMotion ?? DEFAULT_AUDIO_PREFS.reduceMotion),
    };
  } catch {
    return DEFAULT_AUDIO_PREFS;
  }
}

export function saveAudioPrefs(prefs: AudioPrefs): void {
  if (!canUseStorage()) return;
  window.localStorage.setItem(STORAGE_KEYS.AUDIO_PREFS, JSON.stringify(prefs));
}

export function isViewerHintDismissed(): boolean {
  if (!canUseStorage()) return false;
  return window.localStorage.getItem(STORAGE_KEYS.VIEWER_HINT_DISMISSED) === "1";
}

export function dismissViewerHint(): void {
  if (!canUseStorage()) return;
  window.localStorage.setItem(STORAGE_KEYS.VIEWER_HINT_DISMISSED, "1");
}
