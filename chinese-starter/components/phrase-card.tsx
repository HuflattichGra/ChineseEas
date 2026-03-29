"use client";

import { AudioButton } from "@/components/audio-button";
import { ContentItem } from "@/types/content";

interface PhraseCardProps {
  item: ContentItem;
  isFavorite: boolean;
  isLearned: boolean;
  onToggleFavorite: (id: string) => void;
  onMarkLearned: (id: string) => void;
}

export function PhraseCard({ item, isFavorite, isLearned, onToggleFavorite, onMarkLearned }: PhraseCardProps) {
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

      {item.breakdown?.length ? (
        <details className="mt-3 rounded-xl bg-[#edf3ef] p-3">
          <summary className="cursor-pointer text-sm font-medium text-[#4a6558]">Phrase breakdown</summary>
          <ul className="mt-2 space-y-1 text-sm text-[#4a6558]">
            {item.breakdown.map((token) => (
              <li key={`${item.id}_${token.token}`}>
                <span className="font-medium text-[var(--ink)]">{token.token}</span>
                {" - "}
                {token.meaning}
                {token.note ? ` (${token.note})` : ""}
              </li>
            ))}
          </ul>
        </details>
      ) : null}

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

