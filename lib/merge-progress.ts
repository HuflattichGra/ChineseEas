import { UserProgress } from "@/types/progress";

const DAY_MS = 24 * 60 * 60 * 1000;

function parseDate(date?: string): Date | null {
  if (!date) {
    return null;
  }
  const parsed = new Date(`${date}T00:00:00`);
  if (Number.isNaN(parsed.getTime())) {
    return null;
  }
  return parsed;
}

function isoDate(date: Date): string {
  return date.toISOString().slice(0, 10);
}

function diffDays(a: Date, b: Date): number {
  const utcA = Date.UTC(a.getFullYear(), a.getMonth(), a.getDate());
  const utcB = Date.UTC(b.getFullYear(), b.getMonth(), b.getDate());
  return Math.floor((utcA - utcB) / DAY_MS);
}

export function computeNextStreak(prevLastStudyDate: string | undefined, prevStreak: number, studyDate: string): number {
  const prev = parseDate(prevLastStudyDate);
  const current = parseDate(studyDate);
  if (!current) {
    return prevStreak;
  }
  if (!prev) {
    return 1;
  }

  const difference = diffDays(current, prev);
  if (difference <= 0) {
    return prevStreak;
  }
  if (difference === 1) {
    return Math.max(1, prevStreak + 1);
  }
  return 1;
}

function pickMostRecentDate(a?: string, b?: string): string | undefined {
  const localDate = parseDate(a);
  const remoteDate = parseDate(b);
  if (localDate && remoteDate) {
    return localDate > remoteDate ? isoDate(localDate) : isoDate(remoteDate);
  }
  if (localDate) {
    return isoDate(localDate);
  }
  if (remoteDate) {
    return isoDate(remoteDate);
  }
  return undefined;
}

export function mergeProgress(localProgress: UserProgress, remoteProgress?: UserProgress | null): UserProgress {
  const learnedItemIds = Array.from(new Set([...(localProgress.learnedItemIds ?? []), ...(remoteProgress?.learnedItemIds ?? [])]));
  const favoriteItemIds = Array.from(new Set([...(localProgress.favoriteItemIds ?? []), ...(remoteProgress?.favoriteItemIds ?? [])]));
  const wrongItemIds = Array.from(new Set([...(localProgress.wrongItemIds ?? []), ...(remoteProgress?.wrongItemIds ?? [])]));
  const weeklyCompletedDates = Array.from(
    new Set([...(localProgress.weeklyCompletedDates ?? []), ...(remoteProgress?.weeklyCompletedDates ?? [])]),
  );

  const reviewSchedule: Record<string, string> = {
    ...(remoteProgress?.reviewSchedule ?? {}),
    ...(localProgress.reviewSchedule ?? {}),
  };

  const lastStudyDate = pickMostRecentDate(localProgress.lastStudyDate, remoteProgress?.lastStudyDate);

  const today = parseDate(isoDate(new Date()));
  const mergedDate = parseDate(lastStudyDate);
  const maxStreak = Math.max(localProgress.currentStreak ?? 0, remoteProgress?.currentStreak ?? 0);

  let currentStreak = 0;
  if (mergedDate && today) {
    const delta = diffDays(today, mergedDate);
    if (delta === 0) {
      currentStreak = maxStreak;
    } else if (delta === 1 && maxStreak > 0) {
      currentStreak = maxStreak;
    }
  }

  return {
    userId: remoteProgress?.userId ?? localProgress.userId,
    learnedItemIds,
    favoriteItemIds,
    wrongItemIds,
    reviewSchedule,
    weeklyCompletedDates,
    reminderEnabled: localProgress.reminderEnabled || remoteProgress?.reminderEnabled || false,
    lastStudyDate,
    currentStreak,
    totalLearnedCount: learnedItemIds.length,
    updatedAt: new Date().toISOString(),
  };
}
