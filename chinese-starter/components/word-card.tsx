"use client";

import { AudioButton } from "@/components/audio-button";
import { ContentItem } from "@/types/content";

interface WordCardProps {
  item: ContentItem;
  isFavorite: boolean;
  isLearned: boolean;
  onToggleFavorite: (id: string) => void;
  onMarkLearned: (id: string) => void;
}

export function WordCard({ item, isFavorite, isLearned, onToggleFavorite, onMarkLearned }: WordCardProps) {
  return (
    <article className="surface-card lift-hover fade-slide-in p-4">
      <div className="flex items-start justify-between gap-3">
        <div>
          <p className="text-2xl font-semibold text-[var(--ink)]">{item.chinese}</p>
          <p className="text-base font-medium text-[var(--pinyin)]">{item.pinyin}</p>
          <p className="mt-1 text-sm text-[var(--muted)]">{item.english}</p>
        </div>
        <AudioButton chinese={item.chinese} audioUrl={item.audioUrl} />
      </div>
      <div className="mt-3 flex items-center gap-2">
        <button
          type="button"
          onClick={() => onToggleFavorite(item.id)}
          className={`rounded-full px-3 py-1 text-xs font-medium transition ${
            isFavorite ? "bg-[#d8e8de] text-[#3d5a4c]" : "bg-[#edf3ef] text-[#557366]"
          }`}
        >
          {isFavorite ? "Liked" : "Like"}
        </button>
        <button
          type="button"
          onClick={() => onMarkLearned(item.id)}
          className={`rounded-full px-3 py-1 text-xs font-medium transition ${
            isLearned ? "bg-[#c7dfd0] text-[#315a46]" : "bg-[#e6efe9] text-[#466555]"
          }`}
        >
          {isLearned ? "Saved" : "Save"}
        </button>
      </div>
    </article>
  );
}

