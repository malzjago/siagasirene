"use client";

import React from "react";
import { Printer } from "lucide-react";
import { Button } from "@/components/ui/Button";

export function PrintButton() {
  return (
    <Button
      variant="outline"
      size="md"
      className="no-print"
      onClick={() => window.print()}
    >
      <Printer className="size-4" aria-hidden="true" />
      <span>Cetak Ringkasan</span>
    </Button>
  );
}
