import { CACHE_KEYS } from "@/lib/constants";
import { ReviewLocalState, TodayState, UserProgress } from "@/types/progress";

const nowISO = () => new Date().toISOString();

export function getTodayIsoDate(): string {
  return new Date().toISOString().slice(0, 10);
}

export function getDefaultProgress(): UserProgress {
  return {
    learnedItemIds: [],
    favoriteItemIds: [],
    wrongItemIds: [],
    reviewSchedule: {},
    weeklyCompletedDates: [],
    reminderEnabled: false,
    currentStreak: 0,
    totalLearnedCount: 0,
    updatedAt: nowISO(),
  };
}

export function getDefaultTodayState(date = getTodayIsoDate()): TodayState {
  return {
    date,
    dailyWordIds: [],
    completedIds: [],
  };
}

export function getDefaultReviewState(): ReviewLocalState {
  return {
    recentItemIds: [],
    lastMode: "flashcard",
    updatedAt: nowISO(),
  };
}

function safeParseJSON<T>(rawValue: string | null, fallback: T): T {
  if (!rawValue) {
    return fallback;
  }

  try {
    return JSON.parse(rawValue) as T;
  } catch {
    return fallback;
  }
}

function canUseStorage(): boolean {
  return typeof window !== "undefined" && typeof window.localStorage !== "undefined";
}

export function readProgressCache(): UserProgress {
  if (!canUseStorage()) {
    return getDefaultProgress();
  }
  const parsed = safeParseJSON<UserProgress>(localStorage.getItem(CACHE_KEYS.progress), getDefaultProgress());
  const learnedItemIds = Array.from(new Set(parsed.learnedItemIds ?? []));
  const favoriteItemIds = Array.from(new Set(parsed.favoriteItemIds ?? []));

  return {
    ...getDefaultProgress(),
    ...parsed,
    learnedItemIds,
    favoriteItemIds,
    wrongItemIds: Array.from(new Set(parsed.wrongItemIds ?? [])),
    reviewSchedule: parsed.reviewSchedule ?? {},
    weeklyCompletedDates: Array.from(new Set(parsed.weeklyCompletedDates ?? [])),
    totalLearnedCount: learnedItemIds.length,
  };
}

export function writeProgressCache(progress: UserProgress): void {
  if (!canUseStorage()) {
    return;
  }
  localStorage.setItem(CACHE_KEYS.progress, JSON.stringify(progress));
}

export function mergeProgressCache(partial: Partial<UserProgress>): UserProgress {
  const next = {
    ...readProgressCache(),
    ...partial,
    updatedAt: nowISO(),
  };

  next.learnedItemIds = Array.from(new Set(next.learnedItemIds));
  next.favoriteItemIds = Array.from(new Set(next.favoriteItemIds));
  next.wrongItemIds = Array.from(new Set(next.wrongItemIds));
  next.weeklyCompletedDates = Array.from(new Set(next.weeklyCompletedDates));
  next.totalLearnedCount = next.learnedItemIds.length;
  writeProgressCache(next);
  return next;
}

export function readTodayCache(): TodayState {
  if (!canUseStorage()) {
    return getDefaultTodayState();
  }
  const parsed = safeParseJSON<TodayState>(localStorage.getItem(CACHE_KEYS.today), getDefaultTodayState());
  return {
    ...getDefaultTodayState(),
    ...parsed,
    completedIds: Array.from(new Set(parsed.completedIds ?? [])),
  };
}

export function writeTodayCache(today: TodayState): void {
  if (!canUseStorage()) {
    return;
  }
  localStorage.setItem(CACHE_KEYS.today, JSON.stringify(today));
}

export function mergeTodayCache(partial: Partial<TodayState>): TodayState {
  const next = {
    ...readTodayCache(),
    ...partial,
    completedIds: Array.from(new Set(partial.completedIds ?? readTodayCache().completedIds)),
  };
  writeTodayCache(next);
  return next;
}

export function readReviewCache(): ReviewLocalState {
  if (!canUseStorage()) {
    return getDefaultReviewState();
  }
  const parsed = safeParseJSON<ReviewLocalState>(localStorage.getItem(CACHE_KEYS.reviewState), getDefaultReviewState());
  return {
    ...getDefaultReviewState(),
    ...parsed,
    recentItemIds: Array.from(new Set(parsed.recentItemIds ?? [])),
  };
}

export function writeReviewCache(reviewState: ReviewLocalState): void {
  if (!canUseStorage()) {
    return;
  }
  localStorage.setItem(CACHE_KEYS.reviewState, JSON.stringify(reviewState));
}

export function mergeReviewCache(partial: Partial<ReviewLocalState>): ReviewLocalState {
  const current = readReviewCache();
  const next = {
    ...current,
    ...partial,
    recentItemIds: Array.from(new Set(partial.recentItemIds ?? current.recentItemIds)),
    updatedAt: nowISO(),
  };
  writeReviewCache(next);
  return next;
}
