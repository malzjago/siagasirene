import React from "react";

export function SkipLink() {
  return (
    <a
      href="#konten-utama"
      className="sr-only focus:not-sr-only fixed top-2 left-2 z-[60] rounded-xl bg-sun px-4 py-3 font-display font-bold text-ink-900 shadow-[0_4px_0_var(--color-sun-edge)]"
    >
      Langsung ke konten utama
    </a>
  );
}
