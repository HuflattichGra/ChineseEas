"use client";

import { useMemo, useState } from "react";
import { AppShell } from "@/components/app-shell";
import { PhraseCard } from "@/components/phrase-card";
import { WordCard } from "@/components/word-card";
import { copy, uiPrimary, uiSecondary } from "@/lib/copy";
import { useAppStore } from "@/store/app-store";

type DeckTab = "topics" | "all";
type ItemFilter = "all" | "saved" | "learned" | "wrong";

const topicDefs: Array<{ id: string; nameZh: string; nameEn: string; categories: string[] }> = [
  { id: "daily", nameZh: "日常", nameEn: "Daily Life", categories: ["Daily Needs", "Greetings"] },
  { id: "travel", nameZh: "旅行", nameEn: "Travel", categories: ["Food", "Greetings"] },
  { id: "work", nameZh: "职场", nameEn: "Work", categories: ["Relationship", "Feelings"] },
];

export default function DecksPage() {
  const items = useAppStore((state) => state.items);
  const progress = useAppStore((state) => state.progress);
  const toggleFavorite = useAppStore((state) => state.toggleFavorite);
  const markLearned = useAppStore((state) => state.markLearned);
  const startLearningSession = useAppStore((state) => state.startLearningSession);

  const [tab, setTab] = useState<DeckTab>("topics");
  const [itemFilter, setItemFilter] = useState<ItemFilter>("all");

  const favoriteSet = new Set(progress.favoriteItemIds);
  const learnedSet = new Set(progress.learnedItemIds);
  const wrongSet = new Set(progress.wrongItemIds);

  const filteredItems = useMemo(() => {
    if (itemFilter === "saved") return items.filter((item) => favoriteSet.has(item.id));
    if (itemFilter === "learned") return items.filter((item) => learnedSet.has(item.id));
    if (itemFilter === "wrong") return items.filter((item) => wrongSet.has(item.id));
    return items;
  }, [items, itemFilter, favoriteSet, learnedSet, wrongSet]);

  return (
    <AppShell title={uiPrimary(copy.decks.title)} subtitle={uiPrimary(copy.decks.subtitle)} subtitleSecondary={uiSecondary(copy.decks.subtitle)}>
      <section className="surface-card p-3">
        <div className="grid grid-cols-2 gap-2">
          <button type="button" onClick={() => setTab("topics")} className={`px-3 py-2 text-sm ${tab === "topics" ? "tab-item active" : "btn-secondary"}`}>
            {uiPrimary(copy.decks.topics)}
          </button>
          <button type="button" onClick={() => setTab("all")} className={`px-3 py-2 text-sm ${tab === "all" ? "tab-item active" : "btn-secondary"}`}>
            {uiPrimary(copy.decks.allItems)}
          </button>
        </div>
      </section>

      {tab === "topics" ? (
        <section className="space-y-3">
          {topicDefs.map((topic) => {
            const topicItems = items.filter((item) => topic.categories.includes(item.category));
            const learnedCount = topicItems.filter((item) => learnedSet.has(item.id)).length;
            const dueCount = topicItems.filter((item) => wrongSet.has(item.id)).length;
            return (
              <article key={topic.id} className="surface-card p-4">
                <p className="text-lg font-semibold text-[var(--text-primary)]">{topic.nameEn}</p>
                <p className="copy-secondary">{topic.nameZh}</p>
                <div className="mt-3 grid grid-cols-3 gap-2 text-xs text-[var(--text-secondary)]">
                  <p>{`${uiPrimary(copy.decks.total)}: ${topicItems.length}`}</p>
                  <p>{`${uiPrimary(copy.decks.learned)}: ${learnedCount}`}</p>
                  <p>{`${uiPrimary(copy.decks.due)}: ${dueCount}`}</p>
                </div>
                <button type="button" onClick={startLearningSession} className="btn-primary mt-3 px-3 py-2 text-sm">
                  {uiPrimary(copy.decks.start)}
                </button>
              </article>
            );
          })}
        </section>
      ) : (
        <>
          <section className="surface-card p-3">
            <div className="grid grid-cols-4 gap-2 text-xs">
              {([
                ["all", copy.decks.filterAll],
                ["saved", copy.decks.filterSaved],
                ["learned", copy.decks.filterLearned],
                ["wrong", copy.decks.filterWrong],
              ] as Array<[ItemFilter, { primary: string }]>).map(([value, label]) => (
                <button key={value} type="button" onClick={() => setItemFilter(value)} className={`${itemFilter === value ? "tab-item active" : "btn-secondary"} px-2 py-2`}>
                  {label.primary}
                </button>
              ))}
            </div>
          </section>

          <section className="space-y-3">
            {filteredItems.map((item) =>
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
        </>
      )}
    </AppShell>
  );
}
