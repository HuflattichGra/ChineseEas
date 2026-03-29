"use client";

import Link from "next/link";
import { AppShell } from "@/components/app-shell";
import { ProgressSummary } from "@/components/progress-summary";
import { WordCard } from "@/components/word-card";
import { useAppStore } from "@/store/app-store";

export default function TodayPage() {
  const items = useAppStore((state) => state.items);
  const progress = useAppStore((state) => state.progress);
  const today = useAppStore((state) => state.today);
  const toggleFavorite = useAppStore((state) => state.toggleFavorite);
  const markLearned = useAppStore((state) => state.markLearned);

  const favoriteSet = new Set(progress.favoriteItemIds);
  const learnedSet = new Set(progress.learnedItemIds);

  const wordItems = today.dailyWordIds
    .map((id) => items.find((item) => item.id === id))
    .filter((item): item is NonNullable<typeof item> => Boolean(item));

  return (
    <AppShell title="Chinese Starter" subtitle="Today: 3 practical words. Learn fast and keep it light.">
      <ProgressSummary
        learnedToday={today.completedIds.length}
        dailyTarget={3}
        totalLearned={progress.totalLearnedCount}
        streak={progress.currentStreak}
      />

      <section className="space-y-3">
        <h2 className="text-base font-semibold text-[var(--ink)]">Today&apos;s words</h2>
        {wordItems.map((item) => (
          <WordCard
            key={item.id}
            item={item}
            isFavorite={favoriteSet.has(item.id)}
            isLearned={learnedSet.has(item.id)}
            onToggleFavorite={toggleFavorite}
            onMarkLearned={markLearned}
          />
        ))}
      </section>

      <section className="grid grid-cols-2 gap-3">
        <Link href="/review" className="btn-primary px-4 py-3 text-center text-sm">
          Start review
        </Link>
        <Link href="/vocabulary" className="btn-secondary px-4 py-3 text-center text-sm font-medium">
          Browse all
        </Link>
      </section>
    </AppShell>
  );
}


