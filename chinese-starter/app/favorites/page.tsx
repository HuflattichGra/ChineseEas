"use client";

import { AppShell } from "@/components/app-shell";
import { EmptyState } from "@/components/empty-state";
import { PhraseCard } from "@/components/phrase-card";
import { WordCard } from "@/components/word-card";
import { useAppStore } from "@/store/app-store";

export default function FavoritesPage() {
  const items = useAppStore((state) => state.items);
  const progress = useAppStore((state) => state.progress);
  const toggleFavorite = useAppStore((state) => state.toggleFavorite);
  const markLearned = useAppStore((state) => state.markLearned);

  const favoriteSet = new Set(progress.favoriteItemIds);
  const learnedSet = new Set(progress.learnedItemIds);

  const favorites = items.filter((item) => favoriteSet.has(item.id));

  return (
    <AppShell title="Favorites" subtitle="Your quick-reference list.">
      {favorites.length === 0 ? (
        <EmptyState title="No favorites yet" description="Tap Favorite on words or phrases to save them here." />
      ) : (
        <section className="space-y-3">
          {favorites.map((item) =>
            item.type === "word" ? (
              <WordCard
                key={item.id}
                item={item}
                isFavorite={favoriteSet.has(item.id)}
                isLearned={learnedSet.has(item.id)}
                onToggleFavorite={toggleFavorite}
                onMarkLearned={markLearned}
              />
            ) : (
              <PhraseCard
                key={item.id}
                item={item}
                isFavorite={favoriteSet.has(item.id)}
                isLearned={learnedSet.has(item.id)}
                onToggleFavorite={toggleFavorite}
                onMarkLearned={markLearned}
              />
            ),
          )}
        </section>
      )}
    </AppShell>
  );
}

