"use client";

import React, { useState } from "react";
import { useProgress } from "@/context/AppProviders";
import { Button } from "@/components/ui/Button";
import { Sheet } from "@/components/ui/Sheet";

export function ResetDataButton() {
  const { resetAllProgress } = useProgress();
  const [open, setOpen] = useState(false);

  return (
    <>
      <Button variant="outline" size="sm" onClick={() => setOpen(true)}>
        🗑️ Hapus Semua Data Permainan
      </Button>

      <Sheet open={open} onClose={() => setOpen(false)} title="Hapus Data Lokal?">
        <div className="space-y-4">
          <p className="text-ink-700 font-medium">
            Semua skor kuis, rekor tebak suara, dan bintang game yang tersimpan di perangkat ini akan dihapus. Tidak ada data yang tersimpan di server.
          </p>
          <div className="flex gap-3">
            <Button variant="outline" size="md" className="flex-1" onClick={() => setOpen(false)}>
              Batal
            </Button>
            <Button
              variant="theme"
              theme="damkar"
              size="md"
              className="flex-1"
              onClick={() => {
                resetAllProgress();
                setOpen(false);
              }}
            >
              Ya, Hapus
            </Button>
          </div>
        </div>
      </Sheet>
    </>
  );
}
