"use client";

import { useMemo, useState } from "react";
import { AppShell } from "@/components/app-shell";
import { CategoryFilter } from "@/components/category-filter";
import { EmptyState } from "@/components/empty-state";
import { PhraseCard } from "@/components/phrase-card";
import { SearchInput } from "@/components/search-input";
import { WordCard } from "@/components/word-card";
import { filterByCategory, filterByType, searchItems } from "@/lib/content-helpers";
import { useAppStore } from "@/store/app-store";
import { Category } from "@/types/content";

export default function VocabularyPage() {
  const items = useAppStore((state) => state.items);
  const progress = useAppStore((state) => state.progress);
  const toggleFavorite = useAppStore((state) => state.toggleFavorite);
  const markLearned = useAppStore((state) => state.markLearned);

  const [type, setType] = useState<"word" | "phrase">("word");
  const [category, setCategory] = useState<Category | "All">("All");
  const [query, setQuery] = useState("");
  const [page, setPage] = useState(1);
  const pageSize = 20;

  const filtered = useMemo(() => {
    const byType = filterByType(items, type);
    const byCategory = filterByCategory(byType, category);
    return searchItems(byCategory, query);
  }, [items, type, category, query]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / pageSize));
  const currentPage = Math.min(page, totalPages);
  const paginatedItems = useMemo(() => {
    const start = (currentPage - 1) * pageSize;
    return filtered.slice(start, start + pageSize);
  }, [filtered, currentPage]);

  const favoriteSet = new Set(progress.favoriteItemIds);
  const learnedSet = new Set(progress.learnedItemIds);

  return (
    <AppShell title="Vocabulary" subtitle="Browse practical words and short phrases.">
      <div className="surface-card fade-slide-in p-3">
        <div className="mb-3 grid grid-cols-2 gap-2">
          <button
            type="button"
            onClick={() => setType("word")}
            className={`rounded-xl px-3 py-2 text-sm font-medium transition ${
              type === "word" ? "chip-active" : "bg-[#edf3ef] text-[#597064]"
            }`}
          >
            Words
          </button>
          <button
            type="button"
            onClick={() => setType("phrase")}
            className={`rounded-xl px-3 py-2 text-sm font-medium transition ${
              type === "phrase" ? "chip-active" : "bg-[#edf3ef] text-[#597064]"
            }`}
          >
            Phrases
          </button>
        </div>

        <SearchInput value={query} onChange={setQuery} placeholder="Search Chinese, pinyin, or English" />

        <div className="mt-3">
          <CategoryFilter selected={category} onSelect={setCategory} />
        </div>
      </div>

      <section className="space-y-3">
        {filtered.length === 0 ? (
          <EmptyState title="No matches" description="Try a different category or search term." />
        ) : (
          paginatedItems.map((item) =>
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
          )
        )}
      </section>

      {filtered.length > pageSize ? (
        <section className="surface-card fade-slide-in p-3">
          <div className="mb-2 text-center text-xs text-[var(--muted)]">
            Page {currentPage} / {totalPages}
          </div>
          <div className="grid grid-cols-2 gap-2">
            <button
              type="button"
              onClick={() => setPage((value) => Math.max(1, value - 1))}
              disabled={currentPage === 1}
              className="btn-secondary px-3 py-2 text-sm disabled:opacity-40"
            >
              Prev
            </button>
            <button
              type="button"
              onClick={() => setPage((value) => Math.min(totalPages, value + 1))}
              disabled={currentPage === totalPages}
              className="btn-secondary px-3 py-2 text-sm disabled:opacity-40"
            >
              Next
            </button>
          </div>
        </section>
      ) : null}
    </AppShell>
  );
}

