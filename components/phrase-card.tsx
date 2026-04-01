"use client";

import { AudioButton } from "@/components/audio-button";
import { copy, uiPrimary, uiSecondary } from "@/lib/copy";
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
    <article className="surface-card fade-slide-in p-4">
      <div className="flex items-start justify-between gap-3">
        <div>
          <p className="text-2xl font-semibold text-[var(--text-primary)]">{item.chinese}</p>
          <p className="pinyin-text">{item.pinyin}</p>
          <p className="gloss-text mt-1">{item.english}</p>
        </div>
        <AudioButton chinese={item.chinese} audioUrl={item.audioUrl} size="sm" />
      </div>

      {item.breakdown?.length ? (
        <details className="mt-3 rounded-xl bg-[var(--bg-soft)] p-3">
          <summary className="cursor-pointer text-sm font-medium text-[var(--text-secondary)]">Phrase breakdown</summary>
          <ul className="mt-2 space-y-1 text-sm text-[var(--text-secondary)]">
            {item.breakdown.map((token) => (
              <li key={`${item.id}_${token.token}`}>
                <span className="font-medium text-[var(--text-primary)]">{token.token}</span>
                {" - "}
                {token.meaning}
                {token.note ? ` (${token.note})` : ""}
              </li>
            ))}
          </ul>
        </details>
      ) : null}

      <div className="mt-3 grid grid-cols-2 gap-2">
        <button type="button" onClick={() => onToggleFavorite(item.id)} className="btn-secondary px-3 py-2 text-left">
          <p className="text-xs font-semibold">{uiPrimary(isFavorite ? copy.common.saved : copy.common.save)}</p>
          <p className="copy-secondary">{uiSecondary(isFavorite ? copy.common.saved : copy.common.save)}</p>
        </button>
        <button type="button" onClick={() => onMarkLearned(item.id)} className="btn-primary px-3 py-2 text-left">
          <p className="text-xs font-semibold">{uiPrimary(isLearned ? copy.common.learned : copy.common.markLearned)}</p>
          <p className="text-[11px] text-[color:rgba(239,247,240,0.85)]">{uiSecondary(isLearned ? copy.common.learned : copy.common.markLearned)}</p>
        </button>
      </div>
    </article>
  );
}
