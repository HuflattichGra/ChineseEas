export interface UserProgress {
  userId?: string;
  learnedItemIds: string[];
  favoriteItemIds: string[];
  wrongItemIds: string[];
  reviewSchedule: Record<string, string>;
  weeklyCompletedDates: string[];
  reminderEnabled: boolean;
  lastStudyDate?: string;
  currentStreak: number;
  totalLearnedCount: number;
  updatedAt: string;
}

export interface TodayState {
  date: string;
  dailyWordIds: string[];
  completedIds: string[];
}

export interface TodayMissionState {
  newCount: number;
  dueCount: number;
  wrongCount: number;
  completedNew: number;
  completedReview: number;
}

export interface LearningSessionState {
  queue: string[];
  currentIndex: number;
  knownIds: string[];
  unknownIds: string[];
  quickCheckEvery: number;
}

export interface ReviewSessionState {
  mode: "flashcard" | "mcq";
  queue: string[];
  index: number;
  ratingRecords: Record<string, "again" | "hard" | "good" | "easy">;
}

export interface ResultSnapshotState {
  learnedNew: number;
  reviewed: number;
  accuracy: number;
  streak: number;
  tomorrowDue: number;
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
