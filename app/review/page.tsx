"use client";

import { useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { AppShell } from "@/components/app-shell";
import { EmptyState } from "@/components/empty-state";
import { copy, uiPrimary, uiSecondary } from "@/lib/copy";
import { buildMcqQuestion } from "@/lib/review-helpers";
import { useAppStore } from "@/store/app-store";

const ratingButtons: Array<{ key: "again" | "hard" | "good" | "easy"; className: string }> = [
  { key: "again", className: "bg-[#f7e3e3] text-[var(--state-danger)]" },
  { key: "hard", className: "bg-[#f3eadb] text-[var(--state-warning)]" },
  { key: "good", className: "bg-[#e3efe7] text-[var(--state-success)]" },
  { key: "easy", className: "bg-[#d8ecdf] text-[#185f3a]" },
];

export default function ReviewPage() {
  const router = useRouter();
  const items = useAppStore((state) => state.items);
  const progress = useAppStore((state) => state.progress);
  const todayMission = useAppStore((state) => state.todayMission);
  const reviewSession = useAppStore((state) => state.reviewSession);
  const startReviewSession = useAppStore((state) => state.startReviewSession);
  const setReviewMode = useAppStore((state) => state.setReviewMode);
  const recordReviewRating = useAppStore((state) => state.recordReviewRating);
  const buildResultSnapshot = useAppStore((state) => state.buildResultSnapshot);

  const [revealed, setRevealed] = useState(false);
  const [selectedChoice, setSelectedChoice] = useState<string | null>(null);

  useEffect(() => {
    if (!reviewSession.queue.length) {
      startReviewSession("flashcard");
    }
  }, [reviewSession.queue.length, startReviewSession]);

  const currentId = reviewSession.queue[reviewSession.index];
  const currentItem = items.find((item) => item.id === currentId);
  const done = reviewSession.index >= reviewSession.queue.length && reviewSession.queue.length > 0;

  const mcqQuestion = useMemo(() => {
    if (!currentItem) {
      return null;
    }
    return buildMcqQuestion(currentItem, items);
  }, [currentItem, items]);

  if (!reviewSession.queue.length && !done) {
    return (
      <AppShell title={uiPrimary(copy.review.title)} subtitle={uiPrimary(copy.review.subtitle)} subtitleSecondary={uiSecondary(copy.review.subtitle)}>
        <EmptyState title="Nothing to review yet" description="Start learning first, then come back." />
      </AppShell>
    );
  }

  if (done) {
    return (
      <AppShell title={uiPrimary(copy.review.title)} subtitle={uiPrimary(copy.review.subtitle)} subtitleSecondary={uiSecondary(copy.review.subtitle)}>
        <section className="surface-card p-4">
          <p className="text-lg font-semibold">{uiPrimary(copy.review.complete)}</p>
          <p className="copy-secondary">{uiSecondary(copy.review.complete)}</p>
          <button
            type="button"
            onClick={() => {
              buildResultSnapshot();
              router.push("/result");
            }}
            className="btn-primary mt-3 px-4 py-2 text-sm"
          >
            {uiPrimary(copy.review.viewSummary)}
          </button>
        </section>
      </AppShell>
    );
  }

  return (
    <AppShell title={uiPrimary(copy.review.title)} subtitle={uiPrimary(copy.review.subtitle)} subtitleSecondary={uiSecondary(copy.review.subtitle)}>
      <section className="surface-card p-4">
        <p className="text-sm text-[var(--text-secondary)]">
          {`${uiPrimary(copy.review.queue)} ${todayMission.dueCount} · ${uiPrimary(copy.review.wrong)} ${progress.wrongItemIds.length}`}
        </p>
        <p className="copy-secondary">{`${uiPrimary(copy.review.completed)} ${reviewSession.index}/${reviewSession.queue.length}`}</p>

        <div className="mt-3 grid grid-cols-2 gap-2">
          <button
            type="button"
            onClick={() => {
              setReviewMode("flashcard");
              setRevealed(false);
              setSelectedChoice(null);
            }}
            className={`rounded-xl px-3 py-2 text-sm ${reviewSession.mode === "flashcard" ? "tab-item active" : "btn-secondary"}`}
          >
            {uiPrimary(copy.review.flashcard)}
          </button>
          <button
            type="button"
            onClick={() => {
              setReviewMode("mcq");
              setRevealed(false);
              setSelectedChoice(null);
            }}
            className={`rounded-xl px-3 py-2 text-sm ${reviewSession.mode === "mcq" ? "tab-item active" : "btn-secondary"}`}
          >
            {uiPrimary(copy.review.meaningMatch)}
          </button>
        </div>
      </section>

      {currentItem ? (
        <section className="surface-card flow-shift p-4" key={currentItem.id}>
          <p className="word-display">{currentItem.chinese}</p>

          {reviewSession.mode === "flashcard" ? (
            <>
              {revealed ? (
                <div className="mt-3 text-sm text-[var(--text-secondary)]">
                  <p className="pinyin-text">{currentItem.pinyin}</p>
                  <p className="gloss-text mt-1">{currentItem.english}</p>
                </div>
              ) : (
                <button type="button" onClick={() => setRevealed(true)} className="btn-secondary mt-3 px-3 py-2 text-sm">
                  Reveal answer
                </button>
              )}
            </>
          ) : (
            <>
              <div className="mt-3 grid gap-2">
                {mcqQuestion?.choices?.map((choice) => (
                  <button
                    key={choice}
                    type="button"
                    onClick={() => setSelectedChoice(choice)}
                    className={`btn-secondary px-3 py-2 text-left text-sm ${selectedChoice === choice ? "border-[#8faa95] bg-[#e4ece5]" : ""}`}
                  >
                    {choice}
                  </button>
                ))}
              </div>
              {selectedChoice ? (
                <p className="copy-secondary mt-2">
                  {selectedChoice === mcqQuestion?.correctAnswer ? "Correct" : `Answer: ${mcqQuestion?.correctAnswer}`}
                </p>
              ) : null}
            </>
          )}

          {(reviewSession.mode === "flashcard" ? revealed : Boolean(selectedChoice)) ? (
            <div className="mt-4 grid grid-cols-2 gap-2">
              {ratingButtons.map((rating) => (
                <button
                  key={rating.key}
                  type="button"
                  onClick={() => {
                    recordReviewRating(currentItem.id, rating.key);
                    setRevealed(false);
                    setSelectedChoice(null);
                  }}
                  className={`rounded-xl px-3 py-2 text-sm font-semibold ${rating.className}`}
                >
                  {uiPrimary(copy.review[rating.key])}
                </button>
              ))}
            </div>
          ) : null}
        </section>
      ) : null}
    </AppShell>
  );
}
