"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useMemo, useState } from "react";
import { AppShell } from "@/components/app-shell";
import { copy, uiPrimary, uiSecondary } from "@/lib/copy";
import { useAppStore } from "@/store/app-store";

export default function HomePage() {
  const router = useRouter();
  const todayMission = useAppStore((state) => state.todayMission);
  const progress = useAppStore((state) => state.progress);
  const startLearningSession = useAppStore((state) => state.startLearningSession);
  const startReviewSession = useAppStore((state) => state.startReviewSession);
  const hydrated = useAppStore((state) => state.hydrated);
  const [loadingStart, setLoadingStart] = useState(false);

  const doneDays = progress.weeklyCompletedDates.length;
  const progressPercent = useMemo(() => {
    if (!todayMission.newCount) {
      return 0;
    }
    return Math.min(100, Math.round((todayMission.completedNew / todayMission.newCount) * 100));
  }, [todayMission.completedNew, todayMission.newCount]);

  const isDone = todayMission.completedNew >= todayMission.newCount && todayMission.newCount > 0;

  useEffect(() => {
    if (hydrated) {
      setLoadingStart(false);
    }
  }, [hydrated]);

  const todayLabel = new Date().toLocaleDateString(undefined, { weekday: "short", month: "short", day: "numeric" });

  return (
    <AppShell
      title={uiPrimary(copy.home.title)}
      subtitle={uiPrimary(copy.home.subtitle)}
      subtitleSecondary={uiSecondary(copy.home.subtitle)}
      variant="light-header"
    >
      <section className="surface-card fade-slide-in p-4">
        <p className="copy-secondary">{todayLabel}</p>
        <p className="mt-1 text-base font-semibold">{uiPrimary(copy.home.mission)}</p>
        <p className="copy-secondary">{uiSecondary(copy.home.mission)}</p>

        <div className="mt-3 grid grid-cols-3 gap-2 text-center">
          <div className="rounded-lg bg-[var(--bg-soft)] p-2">
            <p className="text-xs text-[var(--text-tertiary)]">{uiPrimary(copy.home.newWords)}</p>
            <p className="text-lg font-semibold">{todayMission.newCount}</p>
          </div>
          <div className="rounded-lg bg-[var(--bg-soft)] p-2">
            <p className="text-xs text-[var(--text-tertiary)]">{uiPrimary(copy.home.dueReview)}</p>
            <p className="text-lg font-semibold">{todayMission.dueCount}</p>
          </div>
          <div className="rounded-lg bg-[var(--bg-soft)] p-2">
            <p className="text-xs text-[var(--text-tertiary)]">{uiPrimary(copy.home.streak)}</p>
            <p className="text-lg font-semibold">{progress.currentStreak}</p>
          </div>
        </div>

        <div className="mt-3">
          <div className="mb-1 flex items-center justify-between text-xs text-[var(--text-tertiary)]">
            <span>{`Today ${todayMission.completedNew}/${todayMission.newCount}`}</span>
            <span>{`${progressPercent}%`}</span>
          </div>
          <div className="h-1.5 rounded-full bg-[var(--bg-soft)]">
            <div className="h-1.5 rounded-full bg-[var(--action-primary)] transition-all duration-300" style={{ width: `${progressPercent}%` }} />
          </div>
        </div>

        <div className="mt-4 grid grid-cols-2 gap-2">
          <button
            type="button"
            onClick={() => {
              setLoadingStart(true);
              startLearningSession();
              router.push("/learn");
            }}
            className="btn-primary px-4 py-3 text-left"
          >
            <p className="text-sm font-semibold">{loadingStart ? "Loading..." : uiPrimary(copy.home.startLearning)}</p>
            <p className="text-[11px] text-[color:rgba(239,247,240,0.85)]">{uiSecondary(copy.home.startLearning)}</p>
          </button>
          <button
            type="button"
            onClick={() => {
              startReviewSession("flashcard");
              router.push("/review");
            }}
            className="btn-secondary px-4 py-3 text-left"
          >
            <p className="text-sm font-semibold">{uiPrimary(copy.home.reviewOnly)}</p>
            <p className="copy-secondary">{uiSecondary(copy.home.reviewOnly)}</p>
          </button>
        </div>
      </section>

      <section className="surface-card fade-slide-in p-4">
        <p className="text-sm font-semibold">{uiPrimary(copy.home.weeklyGoal)}</p>
        <p className="copy-secondary">{uiSecondary(copy.home.weeklyGoal)}</p>
        <p className="mt-2 text-sm text-[var(--text-secondary)]">{`${uiPrimary(copy.home.doneDays)} ${doneDays}/7`}</p>
        <div className="mt-2 h-2 rounded-full bg-[var(--bg-soft)]">
          <div className="h-2 rounded-full bg-[var(--action-primary)]" style={{ width: `${Math.min(100, (doneDays / 7) * 100)}%` }} />
        </div>
      </section>

      {isDone ? (
        <section className="surface-card fade-slide-in p-4">
          <p className="text-base font-semibold">{uiPrimary(copy.home.doneToday)}</p>
          <p className="copy-secondary">{uiSecondary(copy.home.doneToday)}</p>
          <Link href="/review" className="btn-secondary mt-3 inline-block px-4 py-2 text-sm">
            {uiPrimary(copy.home.practiceWrong)}
          </Link>
        </section>
      ) : null}
    </AppShell>
  );
}
