export type ReviewMode = "flashcard" | "mcq";

export interface ReviewQuestion {
  id: string;
  itemId: string;
  mode: ReviewMode;
  prompt: string;
  choices?: string[];
  correctAnswer: string;
}

