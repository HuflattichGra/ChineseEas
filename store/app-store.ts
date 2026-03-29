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
import { AuthUser, ReviewLocalState, TodayState, UserProgress } from "@/types/progress";
import { ReviewMode } from "@/types/review";

interface AppState {
  items: ContentItem[];
  progress: UserProgress;
  today: TodayState;
  reviewState: ReviewLocalState;
  authUser: AuthUser | null;
  authLoading: boolean;
  authError: string | null;
  hydrated: boolean;
  initApp: () => void;
  toggleFavorite: (itemId: string) => void;
  markLearned: (itemId: string) => void;
  toggleTodayComplete: (itemId: string) => void;
  recordReviewItem: (itemId: string, mode: ReviewMode) => void;
  signInWithGoogle: () => Promise<void>;
  signOutUser: () => Promise<void>;
}

let authListenerInitialized = false;

function toAuthUser(user: FirebaseAuthUser): AuthUser {
  return {
    uid: user.uid,
    displayName: user.displayName,
    email: user.email,
    photoURL: user.photoURL,
  };
}

export const useAppStore = create<AppState>((set, get) => ({
  items: seedContent,
  progress: getDefaultProgress(),
  today: getDefaultTodayState(),
  reviewState: getDefaultReviewState(),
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
      localToday.dailyWordIds.length === 3 &&
      localToday.dailyWordIds.every((id) => itemIdSet.has(id)) &&
      (!localToday.dailyPhraseId || itemIdSet.has(localToday.dailyPhraseId));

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
          set({ progress: merged, authUser: toAuthUser(user), authLoading: false });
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
    set({ progress: updated });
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
      totalLearnedCount: learned.size,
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
    set({ progress: updated, today: nextToday, reviewState: nextReview });
  },

  toggleTodayComplete: (itemId) => {
    const current = get().today;
    const completed = new Set(current.completedIds);
    if (completed.has(itemId)) {
      completed.delete(itemId);
    } else {
      completed.add(itemId);
    }
    const next = {
      ...current,
      completedIds: Array.from(completed),
    };
    writeTodayCache(next);
    set({ today: next });
  },

  recordReviewItem: (itemId, mode) => {
    const current = get().reviewState;
    const next: ReviewLocalState = {
      ...current,
      recentItemIds: Array.from(new Set([itemId, ...current.recentItemIds])).slice(0, 20),
      lastMode: mode,
      updatedAt: new Date().toISOString(),
    };
    writeReviewCache(next);
    set({ reviewState: next });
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
      set({
        authUser: toAuthUser(user),
        progress: merged,
        authLoading: false,
        authError: null,
      });
    } catch {
      set({ authLoading: false, authError: "Google sign-in failed. Please try again." });
    }
  },

  signOutUser: async () => {
    await signOutCurrentUser();
    set({ authUser: null, authError: null });
  },
}));
