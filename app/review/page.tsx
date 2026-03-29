"use client";

import { useMemo, useState } from "react";
import { AppShell } from "@/components/app-shell";
import { EmptyState } from "@/components/empty-state";
import { QuizCard } from "@/components/quiz-card";
import { buildMcqQuestion, getReviewCandidates } from "@/lib/review-helpers";
import { useAppStore } from "@/store/app-store";
import { ReviewMode, ReviewQuestion } from "@/types/review";

function buildQuestions(mode: ReviewMode, candidates: ReturnType<typeof getReviewCandidates>, allItems: typeof candidates): ReviewQuestion[] {
  if (mode === "flashcard") {
    return candidates.map((item) => ({
      id: `flash_${item.id}`,
      itemId: item.id,
      mode,
      prompt: item.chinese,
      correctAnswer: item.english,
    }));
  }

  return candidates.map((item) => buildMcqQuestion(item, allItems));
}

export default function ReviewPage() {
  const items = useAppStore((state) => state.items);
  const progress = useAppStore((state) => state.progress);
  const today = useAppStore((state) => state.today);
  const reviewState = useAppStore((state) => state.reviewState);
  const recordReviewItem = useAppStore((state) => state.recordReviewItem);

  const [mode, setMode] = useState<ReviewMode>(reviewState.lastMode ?? "flashcard");
  const [index, setIndex] = useState(0);
  const [correctCount, setCorrectCount] = useState(0);

  const candidateIds = useMemo(
    () => Array.from(new Set([...today.completedIds, ...progress.learnedItemIds, ...progress.favoriteItemIds, ...reviewState.recentItemIds])),
    [today.completedIds, progress.learnedItemIds, progress.favoriteItemIds, reviewState.recentItemIds],
  );

  const candidates = useMemo(() => getReviewCandidates(items, candidateIds), [items, candidateIds]);
  const questions = useMemo(() => buildQuestions(mode, candidates, items), [mode, candidates, items]);

  const current = questions[index];
  const completed = index >= questions.length;

  const handleAnswer = (correct: boolean) => {
    if (!current) {
      return;
    }

    if (correct) {
      setCorrectCount((value) => value + 1);
    }

    recordReviewItem(current.itemId, mode);
    setIndex((value) => value + 1);
  };

  const restart = (nextMode = mode) => {
    setMode(nextMode);
    setIndex(0);
    setCorrectCount(0);
  };

  return (
    <AppShell title="Review" subtitle="Short sessions, low pressure.">
      <div className="surface-card fade-slide-in p-3">
        <div className="grid grid-cols-2 gap-2">
          <button
            type="button"
            onClick={() => restart("flashcard")}
            className={`rounded-xl px-3 py-2 text-sm font-medium transition ${
              mode === "flashcard" ? "chip-active" : "bg-[#edf3ef] text-[#597064]"
            }`}
          >
            Flashcards
          </button>
          <button
            type="button"
            onClick={() => restart("mcq")}
            className={`rounded-xl px-3 py-2 text-sm font-medium transition ${
              mode === "mcq" ? "chip-active" : "bg-[#edf3ef] text-[#597064]"
            }`}
          >
            Meaning match
          </button>
        </div>
      </div>

      {questions.length === 0 ? (
        <EmptyState
          title="Nothing to review yet"
          description="Mark a few items as learned from Today or Vocabulary, then come back here."
        />
      ) : completed ? (
        <div className="surface-card fade-slide-in p-5">
          <p className="text-lg font-semibold text-[var(--ink)]">Session complete</p>
          <p className="mt-1 text-sm text-[var(--muted)]">
            Correct: {correctCount} / {questions.length}
          </p>
          <button
            type="button"
            onClick={() => restart()}
            className="btn-primary mt-4 px-4 py-2 text-sm"
          >
            Review again
          </button>
        </div>
      ) : (
        <QuizCard question={current} currentIndex={index} total={questions.length} onAnswer={handleAnswer} />
      )}
    </AppShell>
  );
}

