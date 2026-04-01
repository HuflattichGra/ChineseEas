"use client";

import { Volume2 } from "lucide-react";
import { useState } from "react";

interface AudioButtonProps {
  chinese: string;
  audioUrl?: string;
  variant?: "pill" | "icon";
  size?: "sm" | "md";
}

export function AudioButton({ chinese, audioUrl, variant = "pill", size = "md" }: AudioButtonProps) {
  const [playing, setPlaying] = useState(false);

  const playSpeechFallback = () => {
    if (typeof window === "undefined" || !("speechSynthesis" in window)) {
      setPlaying(false);
      return;
    }

    const utterance = new SpeechSynthesisUtterance(chinese);
    utterance.lang = "zh-CN";
    utterance.rate = 0.9;
    utterance.onend = () => setPlaying(false);
    utterance.onerror = () => setPlaying(false);
    window.speechSynthesis.cancel();
    window.speechSynthesis.speak(utterance);
  };

  const handlePlay = async () => {
    setPlaying(true);

    if (audioUrl) {
      try {
        const audio = new Audio(audioUrl);
        audio.onended = () => setPlaying(false);
        audio.onerror = () => {
          playSpeechFallback();
        };
        await audio.play();
        return;
      } catch {
        playSpeechFallback();
        return;
      }
    }

    playSpeechFallback();
  };

  const iconSize = size === "sm" ? 15 : 17;

  if (variant === "icon") {
    return (
      <button
        type="button"
        onClick={handlePlay}
        className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-[var(--line-soft)] bg-[var(--bg-soft)] text-[var(--text-secondary)] transition hover:bg-[#e7eee8]"
        aria-label={`Play audio for ${chinese}`}
      >
        <Volume2 size={iconSize} />
      </button>
    );
  }

  return (
    <button
      type="button"
      onClick={handlePlay}
      className="inline-flex items-center gap-1 rounded-full border border-[var(--line-soft)] bg-[var(--bg-soft)] px-3 py-1 text-xs font-medium text-[var(--text-secondary)] transition hover:bg-[#e7eee8]"
      aria-label={`Play audio for ${chinese}`}
    >
      <Volume2 size={iconSize} />
      {playing ? "Playing" : "Play"}
    </button>
  );
}
