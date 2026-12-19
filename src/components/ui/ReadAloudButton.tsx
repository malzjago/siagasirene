"use client";

import React, { useEffect, useState } from "react";
import { Volume2, Square } from "lucide-react";
import { audioEngine } from "@/lib/audio-engine";
import { Button, type ButtonSize, type ButtonVariant } from "./Button";

export interface ReadAloudButtonProps {
  text: string;
  label?: string;
  variant?: ButtonVariant;
  size?: ButtonSize;
  className?: string;
}

export function ReadAloudButton({
  text,
  label = "Bacakan",
  variant = "ghost",
  size = "sm",
  className = "",
}: ReadAloudButtonProps) {
  const [supported, setSupported] = useState(false);
  const [speaking, setSpeaking] = useState(false);

  useEffect(() => {
    setSupported(typeof window !== "undefined" && "speechSynthesis" in window);
    return () => {
      audioEngine.stopNarration();
    };
  }, []);

  if (!supported) return null;

  const handleClick = () => {
    if (speaking) {
      audioEngine.stopNarration();
      setSpeaking(false);
      return;
    }
    setSpeaking(true);
    const ok = audioEngine.speak(text, {
      force: true,
      onEnd: () => setSpeaking(false),
    });
    if (!ok) setSpeaking(false);
  };

  return (
    <Button
      variant={variant}
      size={size}
      onClick={handleClick}
      aria-pressed={speaking}
      className={className}
    >
      {speaking ? (
        <>
          <Square className="size-4 fill-current" aria-hidden="true" />
          <span>Berhenti</span>
        </>
      ) : (
        <>
          <Volume2 className="size-4" aria-hidden="true" />
          <span>{label}</span>
        </>
      )}
    </Button>
  );
}
