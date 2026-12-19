"use client";

import React, { useEffect, useRef } from "react";
import { X } from "lucide-react";

export interface SheetProps {
  open: boolean;
  onClose: () => void;
  title: string;
  children: React.ReactNode;
}

/**
 * Dialog bottom-sheet berbasis <dialog> native untuk aksesibilitas fokus terkunci,
 * dukungan Escape, dan penutupan lewat ketukan backdrop.
 */
export function Sheet({ open, onClose, title, children }: SheetProps) {
  const ref = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    const dialog = ref.current;
    if (!dialog) return;

    if (open && !dialog.open) {
      dialog.showModal();
    } else if (!open && dialog.open) {
      dialog.close();
    }
  }, [open]);

  return (
    <dialog
      ref={ref}
      onClose={onClose}
      onClick={(e) => {
        if (e.target === ref.current) onClose();
      }}
      aria-label={title}
      className="mas-sheet m-0 mt-auto mb-0 w-full max-w-none sm:m-auto sm:max-w-lg rounded-t-3xl sm:rounded-3xl bg-surface text-ink-900 border-2 border-line p-0 shadow-[var(--shadow-lift)]"
    >
      <div className="flex items-center justify-between gap-3 px-6 pt-5 pb-3 border-b-2 border-line">
        <h2 className="font-display text-xl font-bold text-ink-900">{title}</h2>
        <button
          type="button"
          onClick={onClose}
          aria-label="Tutup panel"
          className="size-12 rounded-2xl bg-sky-soft text-ink-900 hover:bg-line grid place-items-center cursor-pointer"
        >
          <X className="size-6" aria-hidden="true" />
        </button>
      </div>
      <div className="px-6 py-5 pb-[calc(1.5rem+env(safe-area-inset-bottom))] max-h-[80dvh] overflow-y-auto">
        {children}
      </div>
    </dialog>
  );
}
