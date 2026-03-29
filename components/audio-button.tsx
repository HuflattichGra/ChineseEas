"use client";

import { useState } from "react";

interface AudioButtonProps {
  chinese: string;
  audioUrl?: string;
}

export function AudioButton({ chinese, audioUrl }: AudioButtonProps) {
  const [playing, setPlaying] = useState(false);

  const playSpeechFallback = () => {
    if (typeof window === "undefined" || !("speechSynthesis" in window)) {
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

  return (
    <button
      type="button"
      onClick={handlePlay}
      className="rounded-full border border-[#c8d8ce] bg-[#f5faf6] px-3 py-1 text-xs font-medium text-[#496658] transition hover:border-[#9fb9aa] hover:text-[#335243]"
      aria-label={`Play audio for ${chinese}`}
    >
      {playing ? "Playing..." : "Audio"}
    </button>
  );
}

