"use client";

import { ReviewQuestion } from "@/types/review";

interface QuizCardProps {
  question: ReviewQuestion;
  currentIndex: number;
  total: number;
  onAnswer: (correct: boolean) => void;
}

export function QuizCard({ question, currentIndex, total, onAnswer }: QuizCardProps) {
  if (question.mode === "flashcard") {
    return (
      <div className="surface-card fade-slide-in p-5">
        <p className="text-xs text-[var(--muted)]">
          Card {currentIndex + 1} of {total}
        </p>
        <p className="mt-2 text-3xl font-semibold text-[var(--ink)]">{question.prompt}</p>
        <p className="mt-2 text-base text-[#4f665a]">{question.correctAnswer}</p>
        <button
          type="button"
          onClick={() => onAnswer(true)}
          className="btn-primary mt-4 px-4 py-2 text-sm"
        >
          Next
        </button>
      </div>
    );
  }

  return (
    <div className="surface-card fade-slide-in p-5">
      <p className="text-xs text-[var(--muted)]">
        Question {currentIndex + 1} of {total}
      </p>
      <p className="mt-2 text-3xl font-semibold text-[var(--ink)]">{question.prompt}</p>
      <div className="mt-4 grid gap-2">
        {question.choices?.map((choice) => (
          <button
            key={choice}
            type="button"
            onClick={() => onAnswer(choice === question.correctAnswer)}
            className="btn-secondary px-4 py-3 text-left text-sm"
          >
            {choice}
          </button>
        ))}
      </div>
    </div>
  );
}

