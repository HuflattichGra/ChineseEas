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

export function mergeProgress(localProgress: UserProgress, remoteProgress?: UserProgress | null): UserProgress {
  const localLearned = new Set(localProgress.learnedItemIds ?? []);
  const remoteLearned = new Set(remoteProgress?.learnedItemIds ?? []);
  const localFavorite = new Set(localProgress.favoriteItemIds ?? []);
  const remoteFavorite = new Set(remoteProgress?.favoriteItemIds ?? []);

  const learnedItemIds = Array.from(new Set([...localLearned, ...remoteLearned]));
  const favoriteItemIds = Array.from(new Set([...localFavorite, ...remoteFavorite]));

  const localDate = parseDate(localProgress.lastStudyDate);
  const remoteDate = parseDate(remoteProgress?.lastStudyDate);

  let lastStudyDate: string | undefined;
  if (localDate && remoteDate) {
    lastStudyDate = localDate > remoteDate ? isoDate(localDate) : isoDate(remoteDate);
  } else if (localDate) {
    lastStudyDate = isoDate(localDate);
  } else if (remoteDate) {
    lastStudyDate = isoDate(remoteDate);
  }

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
    lastStudyDate,
    currentStreak,
    totalLearnedCount: learnedItemIds.length,
    updatedAt: new Date().toISOString(),
  };
}

