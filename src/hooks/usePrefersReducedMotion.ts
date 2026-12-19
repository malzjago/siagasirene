"use client";

import { useEffect, useState } from "react";
import { useAppAudio } from "@/context/AppProviders";

/**
 * Mengembalikan true jika pengguna mengaktifkan preferensi sistem
 * prefers-reduced-motion ATAU toggle manual "Kurangi Gerakan".
 */
export function usePrefersReducedMotion(): boolean {
  const { reduceMotion } = useAppAudio();
  const [systemReduced, setSystemReduced] = useState(false);

  useEffect(() => {
    if (typeof window === "undefined" || !window.matchMedia) return;
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    setSystemReduced(mq.matches);

    const handler = (e: MediaQueryListEvent) => setSystemReduced(e.matches);
    mq.addEventListener("change", handler);
    return () => mq.removeEventListener("change", handler);
  }, []);

  return systemReduced || reduceMotion;
}
