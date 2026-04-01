"use client";

import { useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { AppShell } from "@/components/app-shell";
import { AudioButton } from "@/components/audio-button";
import { LearnDecisionBar } from "@/components/learn-decision-bar";
import { copy, uiPrimary, uiSecondary } from "@/lib/copy";
import { buildMcqQuestion } from "@/lib/review-helpers";
import { useAppStore } from "@/store/app-store";

export default function LearnPage() {
  const router = useRouter();
  const items = useAppStore((state) => state.items);
  const learningSession = useAppStore((state) => state.learningSession);
  const todayMission = useAppStore((state) => state.todayMission);
  const progress = useAppStore((state) => state.progress);
  const startLearningSession = useAppStore((state) => state.startLearningSession);
  const recordLearningResponse = useAppStore((state) => state.recordLearningResponse);
  const startReviewSession = useAppStore((state) => state.startReviewSession);
  const buildResultSnapshot = useAppStore((state) => state.buildResultSnapshot);

  const [showSkeleton, setShowSkeleton] = useState(true);
  const [revealedExample, setRevealedExample] = useState(false);
  const [quickChecksDone, setQuickChecksDone] = useState<number[]>([]);
  const [pickedChoice, setPickedChoice] = useState<string | null>(null);

  useEffect(() => {
    if (!learningSession.queue.length) {
      startLearningSession();
    }
    const timer = setTimeout(() => setShowSkeleton(false), 320);
    return () => clearTimeout(timer);
  }, [learningSession.queue.length, startLearningSession]);

  useEffect(() => {
    if (learningSession.queue.length && learningSession.currentIndex >= learningSession.queue.length) {
      if (todayMission.dueCount > 0) {
        startReviewSession("flashcard");
        router.replace("/review");
      } else {
        buildResultSnapshot();
        router.replace("/result");
      }
    }
  }, [learningSession.queue.length, learningSession.currentIndex, todayMission.dueCount, startReviewSession, router, buildResultSnapshot]);

  const currentId = learningSession.queue[learningSession.currentIndex];
  const currentItem = items.find((item) => item.id === currentId);

  const showQuickCheck =
    learningSession.currentIndex > 0 &&
    learningSession.currentIndex % learningSession.quickCheckEvery === 0 &&
    !quickChecksDone.includes(learningSession.currentIndex);

  const quickQuestion = useMemo(() => {
    if (!currentItem) {
      return null;
    }
    return buildMcqQuestion(currentItem, items);
  }, [currentItem, items]);

  const sessionProgressPercent = learningSession.queue.length
    ? Math.round((learningSession.currentIndex / learningSession.queue.length) * 100)
    : 0;

  if (showSkeleton || !currentItem) {
    return (
      <AppShell
        title={uiPrimary(copy.learn.title)}
        subtitle={uiPrimary(copy.learn.subtitle)}
        subtitleSecondary={uiSecondary(copy.learn.subtitle)}
        variant="light-header"
      >
        <section className="surface-card p-5">
          <div className="h-5 w-1/3 animate-pulse rounded bg-[var(--bg-soft)]" />
          <div className="mt-4 h-10 w-1/2 animate-pulse rounded bg-[var(--bg-soft)]" />
          <div className="mt-2 h-4 w-2/3 animate-pulse rounded bg-[var(--bg-soft)]" />
        </section>
      </AppShell>
    );
  }

  return (
    <AppShell
      title={uiPrimary(copy.learn.title)}
      subtitle={`Today ${learningSession.currentIndex + 1}/${learningSession.queue.length} • Streak ${progress.currentStreak}`}
      subtitleSecondary={uiSecondary(copy.learn.subtitle)}
      variant="light-header"
    >
      <section className="surface-card p-4">
        <div className="mb-1 flex items-center justify-between text-xs text-[var(--text-tertiary)]">
          <span>{`${uiPrimary(copy.learn.progress)} ${learningSession.currentIndex + 1}/${learningSession.queue.length}`}</span>
          <span>{`${sessionProgressPercent}%`}</span>
        </div>
        <div className="h-1.5 rounded-full bg-[var(--bg-soft)]">
          <div className="h-1.5 rounded-full bg-[var(--action-primary)] transition-all duration-300" style={{ width: `${sessionProgressPercent}%` }} />
        </div>
      </section>

      {showQuickCheck && quickQuestion ? (
        <section className="surface-card fade-slide-in p-4">
          <p className="text-sm font-semibold text-[var(--text-primary)]">{uiPrimary(copy.learn.quickCheck)}</p>
          <p className="copy-secondary">{uiSecondary(copy.learn.quickCheck)}</p>
          <p className="mt-2 text-2xl font-semibold text-[var(--text-primary)]">{quickQuestion.prompt}</p>
          <div className="mt-3 grid gap-2">
            {quickQuestion.choices?.map((choice) => (
              <button
                key={choice}
                type="button"
                onClick={() => setPickedChoice(choice)}
                className={`btn-secondary px-3 py-2 text-left text-sm ${pickedChoice === choice ? "border-[#9eb7a4] bg-[#e3ebe4]" : ""}`}
              >
                {choice}
              </button>
            ))}
          </div>
          {pickedChoice ? (
            <button
              type="button"
              onClick={() => {
                setQuickChecksDone((prev) => [...prev, learningSession.currentIndex]);
                setPickedChoice(null);
              }}
              className="btn-primary mt-3 px-3 py-2 text-sm"
            >
              Continue
            </button>
          ) : null}
        </section>
      ) : null}

      <section key={currentItem.id} className="surface-card flow-shift p-5">
        <div className="flex items-start justify-between gap-3">
          <div>
            <p className="word-display">{currentItem.chinese}</p>
            <p className="pinyin-text mt-1">{currentItem.pinyin}</p>
            <p className="gloss-text mt-2">{currentItem.english}</p>
          </div>
          <AudioButton chinese={currentItem.chinese} audioUrl={currentItem.audioUrl} variant="icon" />
        </div>

        <section className="mt-4 rounded-xl bg-[var(--bg-soft)] p-3">
          <button
            type="button"
            onClick={() => setRevealedExample((value) => !value)}
            className="flex w-full items-center justify-between text-left"
          >
            <span>
              <span className="block text-sm font-semibold text-[var(--text-primary)]">{uiPrimary(copy.learn.example)}</span>
              <span className="copy-secondary">{uiSecondary(copy.learn.example)}</span>
            </span>
            <span className="copy-secondary">{revealedExample ? "Hide" : "Show"}</span>
          </button>
          {revealedExample ? (
            <div className="mt-3 space-y-1 border-t border-[#d8e3da] pt-3 text-sm text-[var(--text-secondary)]">
              <p>{currentItem.example ?? `${currentItem.chinese} 很常用。`}</p>
              <p>{currentItem.exampleEnglish ?? `${currentItem.english} is commonly used.`}</p>
            </div>
          ) : null}
        </section>

        <p className="copy-secondary mt-3">{uiPrimary(copy.learn.autosave)}</p>
      </section>

      <LearnDecisionBar
        leftLabel={uiPrimary(copy.learn.notYet)}
        leftSecondary={uiSecondary(copy.learn.notYet)}
        rightLabel={uiPrimary(copy.learn.iKnow)}
        rightSecondary={uiSecondary(copy.learn.iKnow)}
        onLeft={() => recordLearningResponse(currentItem.id, false)}
        onRight={() => recordLearningResponse(currentItem.id, true)}
      />
      <div className="h-24" />
    </AppShell>
  );
}
