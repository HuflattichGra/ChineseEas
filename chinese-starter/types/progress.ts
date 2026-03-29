export interface UserProgress {
  userId?: string;
  learnedItemIds: string[];
  favoriteItemIds: string[];
  lastStudyDate?: string;
  currentStreak: number;
  totalLearnedCount: number;
  updatedAt: string;
}

export interface TodayState {
  date: string;
  dailyWordIds: string[];
  dailyPhraseId: string;
  completedIds: string[];
}

export interface ReviewLocalState {
  recentItemIds: string[];
  lastMode?: "flashcard" | "mcq";
  updatedAt?: string;
}

export interface LocalCacheState {
  progress: UserProgress;
  today: TodayState;
  reviewState: ReviewLocalState;
}

export interface AuthUser {
  uid: string;
  displayName?: string | null;
  email?: string | null;
  photoURL?: string | null;
}

