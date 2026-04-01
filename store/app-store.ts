"use client";

import { create } from "zustand";
import { seedContent } from "@/data/seed-content";
import { buildTodayState } from "@/lib/daily-selection";
import {
  fetchRemoteProgress,
  isFirebaseConfigured,
  listenForAuthChanges,
  saveRemoteProgress,
  signInWithGooglePopup,
  signOutCurrentUser,
  type FirebaseAuthUser,
} from "@/lib/firebase";
import {
  getDefaultProgress,
  getDefaultReviewState,
  getDefaultTodayState,
  getTodayIsoDate,
  readProgressCache,
  readReviewCache,
  readTodayCache,
  writeProgressCache,
  writeReviewCache,
  writeTodayCache,
} from "@/lib/local-cache";
import { computeNextStreak, mergeProgress } from "@/lib/merge-progress";
import { ContentItem } from "@/types/content";
import {
  AuthUser,
  LearningSessionState,
  ResultSnapshotState,
  ReviewLocalState,
  ReviewSessionState,
  TodayMissionState,
  TodayState,
  UserProgress,
} from "@/types/progress";
import { ReviewMode } from "@/types/review";

interface AppState {
  items: ContentItem[];
  progress: UserProgress;
  today: TodayState;
  reviewState: ReviewLocalState;
  todayMission: TodayMissionState;
  learningSession: LearningSessionState;
  reviewSession: ReviewSessionState;
  resultSnapshot: ResultSnapshotState;
  authUser: AuthUser | null;
  authLoading: boolean;
  authError: string | null;
  hydrated: boolean;
  initApp: () => void;
  toggleFavorite: (itemId: string) => void;
  markLearned: (itemId: string) => void;
  startLearningSession: () => void;
  recordLearningResponse: (itemId: string, known: boolean) => void;
  startReviewSession: (mode?: ReviewMode, onlyWrong?: boolean, limit?: number) => void;
  setReviewMode: (mode: ReviewMode) => void;
  recordReviewRating: (itemId: string, rating: "again" | "hard" | "good" | "easy") => void;
  buildResultSnapshot: () => void;
  toggleReminder: () => void;
  signInWithGoogle: () => Promise<void>;
  signOutUser: () => Promise<void>;
}

const DAY_MS = 24 * 60 * 60 * 1000;

const getDefaultTodayMission = (): TodayMissionState => ({
  newCount: 0,
  dueCount: 0,
  wrongCount: 0,
  completedNew: 0,
  completedReview: 0,
});

const getDefaultLearningSession = (): LearningSessionState => ({
  queue: [],
  currentIndex: 0,
  knownIds: [],
  unknownIds: [],
  quickCheckEvery: 3,
});

const getDefaultReviewSession = (): ReviewSessionState => ({
  mode: "flashcard",
  queue: [],
  index: 0,
  ratingRecords: {},
});

const getDefaultResultSnapshot = (): ResultSnapshotState => ({
  learnedNew: 0,
  reviewed: 0,
  accuracy: 0,
  streak: 0,
  tomorrowDue: 0,
});

let authListenerInitialized = false;

function toAuthUser(user: FirebaseAuthUser): AuthUser {
  return {
    uid: user.uid,
    displayName: user.displayName,
    email: user.email,
    photoURL: user.photoURL,
  };
}

function parseISODate(value: string): number {
  return new Date(`${value}T00:00:00`).getTime();
}

function addDays(isoDate: string, days: number): string {
  const base = new Date(`${isoDate}T00:00:00`);
  base.setDate(base.getDate() + days);
  return base.toISOString().slice(0, 10);
}

function getDueItemIds(progress: UserProgress, todayDate: string): string[] {
  const todayTime = parseISODate(todayDate);
  return Object.entries(progress.reviewSchedule)
    .filter(([, dueDate]) => Number.isFinite(parseISODate(dueDate)) && parseISODate(dueDate) <= todayTime)
    .map(([itemId]) => itemId);
}

function updateWeeklyDates(dates: string[], todayDate: string): string[] {
  const cutoff = addDays(todayDate, -6);
  const cutoffTime = parseISODate(cutoff);
  const next = Array.from(new Set([...dates, todayDate])).filter((date) => parseISODate(date) >= cutoffTime);
  return next.sort();
}

function computeTodayMission(progress: UserProgress, today: TodayState, completedReview: number): TodayMissionState {
  const todayDate = getTodayIsoDate();
  const dueCount = getDueItemIds(progress, todayDate).length;
  return {
    newCount: today.dailyWordIds.length,
    dueCount,
    wrongCount: progress.wrongItemIds.length,
    completedNew: today.completedIds.length,
    completedReview,
  };
}

function getTomorrowDueCount(progress: UserProgress): number {
  const tomorrow = addDays(getTodayIsoDate(), 1);
  const tomorrowTime = parseISODate(tomorrow);
  return Object.values(progress.reviewSchedule).filter((dueDate) => parseISODate(dueDate) <= tomorrowTime).length;
}

export const useAppStore = create<AppState>((set, get) => ({
  items: seedContent,
  progress: getDefaultProgress(),
  today: getDefaultTodayState(),
  reviewState: getDefaultReviewState(),
  todayMission: getDefaultTodayMission(),
  learningSession: getDefaultLearningSession(),
  reviewSession: getDefaultReviewSession(),
  resultSnapshot: getDefaultResultSnapshot(),
  authUser: null,
  authLoading: false,
  authError: null,
  hydrated: false,

  initApp: () => {
    const date = getTodayIsoDate();
    const localProgress = readProgressCache();
    const localToday = readTodayCache();
    const localReview = readReviewCache();
    const itemIdSet = new Set(seedContent.map((item) => item.id));
    const hasValidDailyIds =
      localToday.dailyWordIds.length > 0 && localToday.dailyWordIds.every((id) => itemIdSet.has(id));

    const hasValidToday = localToday.date === date && hasValidDailyIds;
    const rebuiltToday = buildTodayState(seedContent, date);
    const nextToday = hasValidToday
      ? {
          ...localToday,
          completedIds: localToday.completedIds.filter((id) => itemIdSet.has(id)),
        }
      : rebuiltToday;

    writeProgressCache(localProgress);
    writeTodayCache(nextToday);
    writeReviewCache(localReview);

    set({
      progress: localProgress,
      today: nextToday,
      reviewState: localReview,
      todayMission: computeTodayMission(localProgress, nextToday, 0),
      hydrated: true,
    });

    if (authListenerInitialized || !isFirebaseConfigured()) {
      return;
    }

    authListenerInitialized = true;

    void (async () => {
      const unsubscribe = await listenForAuthChanges(async (user) => {
        if (!user) {
          set({ authUser: null, authLoading: false, authError: null });
          return;
        }

        set({ authUser: toAuthUser(user), authLoading: true, authError: null });

        try {
          const local = get().progress;
          const remote = await fetchRemoteProgress(user.uid);
          const merged = mergeProgress({ ...local, userId: user.uid }, remote);
          await saveRemoteProgress(user.uid, merged);
          writeProgressCache(merged);
          set((state) => ({
            progress: merged,
            todayMission: computeTodayMission(merged, state.today, state.todayMission.completedReview),
            authUser: toAuthUser(user),
            authLoading: false,
          }));
        } catch {
          set({ authLoading: false, authError: "Could not sync your progress right now." });
        }
      });

      if (!unsubscribe) {
        authListenerInitialized = false;
      }
    })();
  },

  toggleFavorite: (itemId) => {
    const current = get().progress;
    const favoriteSet = new Set(current.favoriteItemIds);
    if (favoriteSet.has(itemId)) {
      favoriteSet.delete(itemId);
    } else {
      favoriteSet.add(itemId);
    }

    const updated: UserProgress = {
      ...current,
      favoriteItemIds: Array.from(favoriteSet),
      updatedAt: new Date().toISOString(),
    };

    writeProgressCache(updated);
    set((state) => ({ progress: updated, todayMission: computeTodayMission(updated, state.today, state.todayMission.completedReview) }));
  },

  markLearned: (itemId) => {
    const current = get().progress;
    const learned = new Set(current.learnedItemIds);
    if (learned.has(itemId)) {
      return;
    }

    learned.add(itemId);
    const todayDate = getTodayIsoDate();
    const currentStreak = computeNextStreak(current.lastStudyDate, current.currentStreak, todayDate);

    const updated: UserProgress = {
      ...current,
      learnedItemIds: Array.from(learned),
      wrongItemIds: current.wrongItemIds.filter((id) => id !== itemId),
      totalLearnedCount: learned.size,
      weeklyCompletedDates: updateWeeklyDates(current.weeklyCompletedDates, todayDate),
      lastStudyDate: todayDate,
      currentStreak,
      updatedAt: new Date().toISOString(),
    };

    const todayState = get().today;
    const nextToday: TodayState = {
      ...todayState,
      completedIds: Array.from(new Set([...todayState.completedIds, itemId])),
    };

    const reviewState = get().reviewState;
    const nextReview: ReviewLocalState = {
      ...reviewState,
      recentItemIds: Array.from(new Set([itemId, ...reviewState.recentItemIds])).slice(0, 20),
      updatedAt: new Date().toISOString(),
    };

    writeProgressCache(updated);
    writeTodayCache(nextToday);
    writeReviewCache(nextReview);
    set((state) => ({
      progress: updated,
      today: nextToday,
      reviewState: nextReview,
      todayMission: computeTodayMission(updated, nextToday, state.todayMission.completedReview),
    }));
  },

  startLearningSession: () => {
    const today = get().today;
    const queue = today.dailyWordIds;
    const nextLearning = {
      queue,
      currentIndex: 0,
      knownIds: [],
      unknownIds: [],
      quickCheckEvery: 3,
    };

    set({ learningSession: nextLearning });
  },

  recordLearningResponse: (itemId, known) => {
    const state = get();
    const learning = state.learningSession;
    if (!learning.queue.length || learning.currentIndex >= learning.queue.length) {
      return;
    }

    const todayDate = getTodayIsoDate();
    const knownIds = known ? Array.from(new Set([...learning.knownIds, itemId])) : learning.knownIds;
    const unknownIds = !known ? Array.from(new Set([...learning.unknownIds, itemId])) : learning.unknownIds;

    const nextToday: TodayState = {
      ...state.today,
      completedIds: Array.from(new Set([...state.today.completedIds, itemId])),
    };

    const learnedSet = new Set(state.progress.learnedItemIds);
    if (known) {
      learnedSet.add(itemId);
    }

    const wrongSet = new Set(state.progress.wrongItemIds);
    if (known) {
      wrongSet.delete(itemId);
    } else {
      wrongSet.add(itemId);
    }

    const nextStreak = known
      ? computeNextStreak(state.progress.lastStudyDate, state.progress.currentStreak, todayDate)
      : state.progress.currentStreak;

    const nextProgress: UserProgress = {
      ...state.progress,
      learnedItemIds: Array.from(learnedSet),
      wrongItemIds: Array.from(wrongSet),
      weeklyCompletedDates: known ? updateWeeklyDates(state.progress.weeklyCompletedDates, todayDate) : state.progress.weeklyCompletedDates,
      totalLearnedCount: learnedSet.size,
      lastStudyDate: known ? todayDate : state.progress.lastStudyDate,
      currentStreak: known ? nextStreak : state.progress.currentStreak,
      updatedAt: new Date().toISOString(),
    };

    const nextLearning: LearningSessionState = {
      ...learning,
      currentIndex: learning.currentIndex + 1,
      knownIds,
      unknownIds,
    };

    writeProgressCache(nextProgress);
    writeTodayCache(nextToday);

    set((currentState) => ({
      progress: nextProgress,
      today: nextToday,
      learningSession: nextLearning,
      todayMission: computeTodayMission(nextProgress, nextToday, currentState.todayMission.completedReview),
    }));
  },

  startReviewSession: (mode = "flashcard", onlyWrong = false, limit) => {
    const state = get();
    const todayDate = getTodayIsoDate();
    const dueIds = getDueItemIds(state.progress, todayDate);
    const source = onlyWrong ? state.progress.wrongItemIds : Array.from(new Set([...dueIds, ...state.progress.wrongItemIds]));
    const queue = typeof limit === "number" ? source.slice(0, limit) : source;

    set({
      reviewSession: {
        mode,
        queue,
        index: 0,
        ratingRecords: {},
      },
    });
  },

  setReviewMode: (mode) => {
    set((state) => ({
      reviewSession: {
        ...state.reviewSession,
        mode,
      },
    }));
  },

  recordReviewRating: (itemId, rating) => {
    const state = get();
    const todayDate = getTodayIsoDate();
    const reviewSession = state.reviewSession;
    if (!reviewSession.queue.length || reviewSession.index >= reviewSession.queue.length) {
      return;
    }

    const intervalMap: Record<typeof rating, number> = {
      again: 1,
      hard: 3,
      good: 7,
      easy: 14,
    };

    const nextDue = addDays(todayDate, intervalMap[rating]);
    const nextSchedule = {
      ...state.progress.reviewSchedule,
      [itemId]: nextDue,
    };

    const wrongSet = new Set(state.progress.wrongItemIds);
    if (rating === "again" || rating === "hard") {
      wrongSet.add(itemId);
    } else {
      wrongSet.delete(itemId);
    }

    const nextProgress: UserProgress = {
      ...state.progress,
      wrongItemIds: Array.from(wrongSet),
      reviewSchedule: nextSchedule,
      updatedAt: new Date().toISOString(),
    };

    const nextReviewLocal: ReviewLocalState = {
      ...state.reviewState,
      lastMode: state.reviewSession.mode,
      recentItemIds: Array.from(new Set([itemId, ...state.reviewState.recentItemIds])).slice(0, 20),
      updatedAt: new Date().toISOString(),
    };

    const nextReviewSession: ReviewSessionState = {
      ...state.reviewSession,
      index: state.reviewSession.index + 1,
      ratingRecords: {
        ...state.reviewSession.ratingRecords,
        [itemId]: rating,
      },
    };

    writeProgressCache(nextProgress);
    writeReviewCache(nextReviewLocal);

    set((currentState) => ({
      progress: nextProgress,
      reviewState: nextReviewLocal,
      reviewSession: nextReviewSession,
      todayMission: computeTodayMission(nextProgress, currentState.today, nextReviewSession.index),
    }));
  },

  buildResultSnapshot: () => {
    const state = get();
    const ratings = Object.values(state.reviewSession.ratingRecords);
    const correctCount = ratings.filter((rating) => rating === "good" || rating === "easy").length;
    const reviewed = state.reviewSession.queue.length;
    const accuracy = reviewed > 0 ? Math.round((correctCount / reviewed) * 100) : 100;

    const nextSnapshot: ResultSnapshotState = {
      learnedNew: state.today.completedIds.length,
      reviewed,
      accuracy,
      streak: state.progress.currentStreak,
      tomorrowDue: getTomorrowDueCount(state.progress),
    };

    set({ resultSnapshot: nextSnapshot });
  },

  toggleReminder: () => {
    const progress = get().progress;
    const next = {
      ...progress,
      reminderEnabled: !progress.reminderEnabled,
      updatedAt: new Date().toISOString(),
    };

    writeProgressCache(next);
    set({ progress: next });
  },

  signInWithGoogle: async () => {
    set({ authLoading: true, authError: null });

    if (!isFirebaseConfigured()) {
      set({ authLoading: false, authError: "Firebase env vars are missing." });
      return;
    }

    try {
      const user = await signInWithGooglePopup();
      if (!user) {
        set({ authLoading: false, authError: "Firebase is not available." });
        return;
      }

      const local = get().progress;
      const remote = await fetchRemoteProgress(user.uid);
      const merged = mergeProgress({ ...local, userId: user.uid }, remote);

      await saveRemoteProgress(user.uid, merged);

      writeProgressCache(merged);
      set((state) => ({
        authUser: toAuthUser(user),
        progress: merged,
        todayMission: computeTodayMission(merged, state.today, state.todayMission.completedReview),
        authLoading: false,
        authError: null,
      }));
    } catch {
      set({ authLoading: false, authError: "Google sign-in failed. Please try again." });
    }
  },

  signOutUser: async () => {
    await signOutCurrentUser();
    set({ authUser: null, authError: null });
  },
}));
